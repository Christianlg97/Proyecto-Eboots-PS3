'use strict';

// Ajustes de diseno por defecto (2.0): ejecuta el callback de fotograma real del PRX generado
// sobre una estructura de ajustes vacia y comprueba los valores escritos, que solo se aplican una vez.
// Solo escribe en TEMP. No sustituye la prueba en una PS3.
// MK_PATCH_20 permite probar otro .patch de 2.0 (por defecto, patches/estabilidad-2.3.patch).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { Emu } = require('./ppc-emulator.js');

const root = path.resolve(__dirname, '..');
const repo = path.resolve(root, '..', '..');
const X = require(path.join(root, 'engine/patch-sources/mw3-eternal/prx.js'));
const PATCH = process.env.MK_PATCH_20 || path.join(root, 'patches/estabilidad-2.3.patch');

const SETTINGS = 0x8d748;                 // puntero a la estructura de ajustes (1004 bytes)
const BSS = 0x8dcf8;
const DEFDONE = BSS + 0x2e8;              // marca de "ya aplicado"
const FRAMEFN = 0x2802c;                  // "bl w_frame" del callback de fotograma
const GETOPD = 0x49b54, ORIGINAL_FRAME = 0x22af8;
const STRUCT = 0x380000, SP = 0x300000, SCROLLER = 0x65134;

const fbits = v => { const b = Buffer.alloc(4); b.writeFloatBE(v); return b.readUInt32BE(0); };
const DESIGN_F = [
  [0, 675], [4, 170], [8, 0], [12, 430], [16, 4], [20, 27], [24, 3], [28, 24], [32, 22],
  [40, 0], [44, 20], [48, 2], [52, 17], [56, 13.5], [60, 100], [76, 1], [116, 0.1],
  [188, 254 / 255], [192, 127 / 255], [196, 1 / 255], [200, 1],
  [692, 80],
];
const SCROLLER_EXPECT = [254 / 255, 139 / 255, 1 / 255, 1].map(fbits);
const BLACKLIST = 0x85f68;                 // "Lista negra" (global)
const DESIGN_BYTE = [
  [156, 0], [169, 1], [656, 1], [658, 1], [657, 0], [681, 0], [704, 1],
  [652, 0], [653, 1], [654, 0], [655, 1],
  [121, 1], [120, 0], [122, 1], [123, 1], [124, 1], [127, 1], [126, 0], [125, 0],
  [604, 1], [608, 1], [609, 1],
  [660, 1], [661, 1], [662, 1], [663, 1], [664, 1], [665, 1], [666, 1], [667, 1], [668, 1], [670, 1], [671, 1],
];

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
}

function buildPrx(temporary) {
  const sha = file => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  const original = path.join(temporary, 'original.prx');
  command(path.join(root, 'engine/scetool.exe'), ['-d', path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx'), original], { cwd: path.join(root, 'engine') });
  assert.equal(sha(original), 'b75555aa4743d639107b87b671a43dd85e809bfc1a73131ba99c4020251f9ac3');
  const source = path.join(temporary, 'source');
  fs.cpSync(path.join(root, 'engine/patch-sources/mw3-eternal'), source, { recursive: true });
  for (const filename of fs.readdirSync(source).filter(name => name.endsWith('.js'))) {
    const file = path.join(source, filename);
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  }
  const patchFile = path.join(temporary, 'recipe.patch');
  fs.writeFileSync(patchFile, fs.readFileSync(PATCH, 'utf8').replace(/\r\n/g, '\n'));
  command('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source });
  const output = path.join(temporary, 'MW3Eternal-2.0.prx');
  command(process.execPath, [path.join(source, 'patch_mw3_v6.js'), original, output], { cwd: source });
  return output;
}

// Destino del "bl w_frame" que hay en el sitio del callback de fotograma.
function frameTarget(image) {
  const w = image.readUInt32BE(FRAMEFN);
  let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000;
  return FRAMEFN + li;
}

// Callback de cada interruptor: el r5 de su llamada BIND (0x6200) es el descriptor (igual que en el generador).
function toggleCallbacks(Q) {
  const M = Q.mem, sx = v => (v << 16) >> 16;
  const ct = (a, w) => { let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; return a + li; };
  const op = w => w >>> 26, rD = w => (w >>> 21) & 31, rA = w => (w >>> 16) & 31;
  const map = new Map();
  for (let a = Q.text.vaddr + 4; a + 4 <= Q.text.vaddr + Q.text.filesz; a += 4) {
    const w = M.readUInt32BE(a);
    if (!(op(w) === 18 && (w & 1) && ct(a, w) === 0x6200)) continue;
    let off = null;
    for (let b = a - 4; b >= a - 40 && off === null; b -= 4) {
      const p = M.readUInt32BE(b);
      if (op(p) === 32 && (p & 0xffff) === 0xd748) { off = 0; break; }
      if (op(p) === 12 && rD(p) === 4 && rA(p) === 4) { const q = M.readUInt32BE(b - 4); if (op(q) === 32 && (q & 0xffff) === 0xd748) off = sx(p & 0xffff); }
    }
    if (off === null || off < 0) continue;
    let opd = null;
    for (let b = a - 4; b >= a - 60; b -= 4) {
      const p = M.readUInt32BE(b);
      if (op(p) === 14 && rD(p) === 5) break;
      if ((op(p) === 12 || op(p) === 15) && rD(p) === 5) {
        if (op(p) === 15) { opd = (p & 0xffff) << 16 >>> 0; break; }
        for (let c = b - 4; c >= b - 8; c -= 4) { const q = M.readUInt32BE(c); if (op(q) === 15 && rD(q) === 5) { opd = (((q & 0xffff) << 16) + sx(p & 0xffff)) >>> 0; break; } }
        break;
      }
    }
    if (opd !== null && !map.has(off)) map.set(off, M.readUInt32BE(opd));
  }
  return map;
}

// Callbacks de los interruptores: se cuentan las llamadas (no se ejecutan).
function runFrame(emu, wframe, calls = new Map()) {
  emu.handlers.set(GETOPD, e => { e.r[3] = 0n; });          // sin dvars: w_frame sale tras aplicar los defaults
  emu.handlers.set(ORIGINAL_FRAME, () => {});
  for (const fn of calls.keys()) emu.handlers.set(fn, () => { calls.set(fn, calls.get(fn) + 1); });
  try {
    emu.call(wframe, { 1: SP, 2: 0 });
  } finally {
    emu.handlers.delete(GETOPD); emu.handlers.delete(ORIGINAL_FRAME);
    for (const fn of calls.keys()) emu.handlers.delete(fn);
  }
}

test('ajustes de diseno por defecto: valores escritos una sola vez y selector de color', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_diseno_'));
  try {
    const B = X.load(buildPrx(temporary));
    const emu = new Emu(B.mem);
    const wframe = frameTarget(B.mem);
    emu.w32(SETTINGS, STRUCT);
    emu.mem.fill(0, STRUCT, STRUCT + 1004);
    // 2.2: los interruptores con callback se apagan, se llama al callback, se encienden y se vuelve a llamar
    const cbs = toggleCallbacks(X.load(path.join(temporary, 'original.prx')));
    const calls = new Map();
    for (const [off, v] of DESIGN_BYTE) if (cbs.has(off)) calls.set(cbs.get(off), 0);

    runFrame(emu, wframe, calls);
    for (const [off, v] of DESIGN_BYTE) if (cbs.has(off)) assert.ok(calls.get(cbs.get(off)) >= 2, 'callback del interruptor ' + off + ' llamado dos veces');

    for (const [off, value] of DESIGN_F) {
      assert.equal(emu.r32(STRUCT + off), fbits(value), 'campo ' + off + ' = ' + value);
    }
    assert.equal(emu.r32(STRUCT + 36), 30, 'Opciones a ver = 30');
    for (const [off, value] of DESIGN_BYTE) assert.equal(emu.mem[STRUCT + off], value, 'interruptor ' + off);
    assert.equal(emu.mem[BLACKLIST], 1, 'Lista negra activada');
    assert.equal(emu.r32(DEFDONE), 1, 'marca de aplicado');
    for (let k = 0; k < 4; k++) assert.equal(emu.r32(SCROLLER + 4 * k), SCROLLER_EXPECT[k], 'selector de color ' + k);

    // Segunda pasada: el valor cambiado a mano no se vuelve a sobrescribir.
    emu.w32(STRUCT + 0, fbits(1));
    runFrame(emu, wframe);
    assert.equal(emu.r32(STRUCT + 0), fbits(1), 'no se reaplica tras la primera vez');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('sin estructura de ajustes no se aplica nada y no se marca como hecho', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_diseno_'));
  try {
    const B = X.load(buildPrx(temporary));
    const emu = new Emu(B.mem);
    const wframe = frameTarget(B.mem);
    emu.w32(SETTINGS, 0);
    runFrame(emu, wframe);
    assert.equal(emu.r32(DEFDONE), 0);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
