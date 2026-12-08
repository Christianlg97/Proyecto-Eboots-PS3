'use strict';

// Bloque relay de la 2.3: la comprobacion de nombres actua aunque "Anti-cong. paquete" este apagado,
// y un mensaje "relay" (o cualquier nombre que empiece por "relay") se descarta: nunca llega al juego.
// Arranca en 0x2c5dc, despues de copiar el nombre. Solo escribe en TEMP.
// No sustituye la prueba en una PS3. MK_PATCH_20 permite probar otro .patch (por defecto, 2.3).
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { Emu } = require('./ppc-emulator.js');

const root = path.resolve(__dirname, '..');
const repo = path.resolve(root, '..', '..');
const X = require(path.join(root, 'engine/patch-sources/mw3-eternal/prx.js'));
const sha256 = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const ORIGINAL_SHA = 'b75555aa4743d639107b87b671a43dd85e809bfc1a73131ba99c4020251f9ac3';
const OUTPUT_SHA = 'd0c2a1da8acfbe9b970cb42e600d8af8d3662281732d9f386f3803a4a6a1d308';
const PATCH = process.env.MK_PATCH_20 || path.join(root, 'patches/estabilidad-2.3.patch');

const SP = 0x300000, HEAP = 0x310000, STRUCT = 0x380000, DUMMY_OPD = 0x320000, DUMMY_STRUCT = 0x330000, FUNC = 0x7f0000;
const SETTINGS = 0x8d748, START = 0x2c5dc, PROTECT_BYTE = 663;   // 663: "Anti-cong. paquete"
const STATE_IDX = 0x11708a0, STATE_PTR_TBL = 0x1170904;          // globales del EBOOT que lee la alerta
// Destinos observados: reenvio al juego, descarte, registro (0x1f980) y aviso en pantalla (0x2a1a0).
const FWD = 0x2d1cc, DROP = 0x2d220, LOG = 0x1f980, SHOW = 0x2a1a0, CLASSIFY = 0x4973c, GETOPD = 0x49b54, NOOP = 0x5c5f8;

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_relay_'));
after(() => fs.rmSync(temporary, { recursive: true, force: true }));

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
}

// Genera el PRX 2.3 desde el SPRX original, igual que [9] (fuentes en TEMP, diff y generador).
let built = null;
function prx() {
  if (built) return built;
  const original = path.join(temporary, 'original.prx');
  command(path.join(root, 'engine/scetool.exe'), ['-d', path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx'), original], { cwd: path.join(root, 'engine') });
  assert.equal(sha256(original), ORIGINAL_SHA);
  const source = path.join(temporary, 'source');
  fs.cpSync(path.join(root, 'engine/patch-sources/mw3-eternal'), source, { recursive: true });
  for (const filename of fs.readdirSync(source).filter(name => name.endsWith('.js'))) {
    const file = path.join(source, filename);
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  }
  const patchFile = path.join(temporary, 'recipe.patch');
  fs.writeFileSync(patchFile, fs.readFileSync(PATCH, 'utf8').replace(/\r\n/g, '\n'));
  command('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source });
  const output = path.join(temporary, 'MW3Eternal-2.3.prx');
  command(process.execPath, [path.join(source, 'patch_mw3_v6.js'), original, output], { cwd: source });
  assert.equal(sha256(output), OUTPUT_SHA, 'salida 2.3 inesperada');
  built = output;
  return built;
}

function emuFor() {
  return new Emu(X.load(prx()).mem, 0x1200000);
}

// Coloca el nombre (en la pila si cap < 16, en heap si no) y arranca el bloque. Devuelve lo que ocurrio.
function run(emu, { name, cap = 15, protect = 1, classify = 5 }) {
  emu.w32(SETTINGS, STRUCT);
  emu.mem.fill(0, STRUCT, STRUCT + 1004);
  emu.mem[STRUCT + PROTECT_BYTE] = protect;
  emu.mem.fill(0, SP + 144, SP + 176);
  if (cap < 16) {
    emu.mem.write(name + '\0', SP + 144, 'latin1');
  } else {
    emu.mem.fill(0, HEAP, HEAP + 64);
    emu.mem.write(name + '\0', HEAP, 'latin1');
    emu.w32(SP + 144, HEAP);
  }
  emu.w32(SP + 160, name.length);
  emu.w32(SP + 164, cap);
  emu.w32(DUMMY_OPD, FUNC); emu.w32(DUMMY_OPD + 4, 0);
  emu.w32(STATE_IDX, 0); emu.w32(STATE_PTR_TBL, DUMMY_STRUCT);
  const seen = { log: 0, show: 0, forward: 0, drop: 0 };
  const end = e => { e.lr = e.sentinel + 16; };
  emu.handlers.set(CLASSIFY, e => { e.r[3] = BigInt.asUintN(64, BigInt(classify)); });
  emu.handlers.set(GETOPD, e => { e.r[3] = BigInt(DUMMY_OPD); });
  emu.handlers.set(LOG, e => { seen.log++; e.r[3] = BigInt(HEAP + 0x1000); });
  emu.handlers.set(SHOW, () => { seen.show++; });
  emu.handlers.set(NOOP, () => {});
  emu.handlers.set(FUNC, () => {});
  emu.handlers.set(FWD, e => { seen.forward++; end(e); });
  emu.handlers.set(DROP, e => { seen.drop++; end(e); });
  try {
    emu.call(START, { 1: SP, 24: 0 });
  } finally {
    for (const a of [CLASSIFY, GETOPD, LOG, SHOW, NOOP, FUNC, FWD, DROP]) emu.handlers.delete(a);
  }
  return seen;
}

test('relay exacto: se descarta con la proteccion activa o apagada y con cualquier clasificacion', () => {
  const emu = emuFor();
  for (const protect of [1, 0]) {
    for (const classify of [5, 17, 18, -1]) {
      const r = run(emu, { name: 'relay', protect, classify });
      const where = 'proteccion ' + protect + ', clasificacion ' + classify;
      assert.equal(r.forward, 0, 'el relay no debe llegar al juego (' + where + ')');
      assert.equal(r.drop, 1, 'el relay debe descartarse (' + where + ')');
    }
  }
});

test('variantes de relay (texto extra, NUL o buffer en heap) tambien se descartan', () => {
  const emu = emuFor();
  for (const name of ['relayX', 'relays', 'relay\0abc', 'relay']) {
    for (const cap of [15, 32]) {
      const r = run(emu, { name: name, cap, protect: 0, classify: 5 });
      assert.equal(r.forward, 0, 'variante "' + name.replace(/\0/g, '\\0') + '" cap ' + cap + ' no debe reenviarse');
      assert.equal(r.drop, 1, 'variante "' + name.replace(/\0/g, '\\0') + '" cap ' + cap + ' debe descartarse');
    }
  }
});

test('con clasificacion de aviso, el relay registra y muestra antes de descartar', () => {
  const emu = emuFor();
  const r = run(emu, { name: 'relay', protect: 1, classify: -1 });
  assert.deepEqual(r, { log: 1, show: 1, forward: 0, drop: 1 });
});

test('los nombres de grupo y sala normales siguen reenviandose al juego', () => {
  const emu = emuFor();
  for (const protect of [1, 0]) {
    const quiet = run(emu, { name: 'keepalive', protect, classify: 5 });
    assert.deepEqual(quiet, { log: 0, show: 0, forward: 1, drop: 0 }, 'sin aviso, proteccion ' + protect);
    const alert = run(emu, { name: 'keepalive', protect, classify: -1 });
    assert.deepEqual(alert, { log: 1, show: 1, forward: 1, drop: 0 }, 'con aviso, proteccion ' + protect);
  }
});

test('la marca de descarte no pasa al mensaje siguiente', () => {
  const emu = emuFor();
  assert.equal(run(emu, { name: 'relay', protect: 1, classify: 5 }).drop, 1);
  const next = run(emu, { name: 'keepalive', protect: 1, classify: 5 });
  assert.deepEqual(next, { log: 0, show: 0, forward: 1, drop: 0 });
});
