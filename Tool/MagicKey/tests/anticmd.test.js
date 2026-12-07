'use strict';

// Anticongelacion 2.0: ejecuta el codigo PowerPC real del PRX generado por la receta 2.0.
// Recorre la ruta real: sitio 0x2c618 -> gancho en la cueva -> comprobacion de nombres ->
// vuelta al bloque "relay" (0x2c61c) o salto al cuerpo de coincidencia (0x2c68c).
// Solo escribe en TEMP. No sustituye la prueba en una PS3.
// MK_PATCH_20 permite probar otro .patch de 2.0 (por defecto, patches/estabilidad-2.0.patch).
const { test } = require('node:test');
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
const OUTPUT_SHA = '120ec5c5799320d629b2381ccbd4adddfa2f68a65bcb8af06f47cd17d7fa23c5';
const PATCH = process.env.MK_PATCH_20 || path.join(root, 'patches/estabilidad-2.0.patch');

// Sitios del bloque "relay" en el PRX original (direcciones virtuales).
const AH_SITE = 0x2c618, AH_NOMATCH = 0x2c628, AH_BODY = 0x2c68c, AT_SITE = 0x2c7f8, AT_RET = 0x2c7fc;
const TOFF = 0xf0;                 // fichero = direccion virtual + TOFF
const TXT = 0x8dcf8 + 0x2e0;       // BSS + 0x2e0: variable del texto del log
const SP = 0x300000, HEAP = 0x310000, STRBUF = SP + 144;

// Los 36 nombres que acepta el EBOOT en grupo y sala (tablas 0x5277e0, 0x527b60, 0x529fcc, 0x52a710)
// y "relay". nominee, migrateto y sessinfo conservan su bloque original y no pasan por esta tabla.
const EBOOT_NAMES = [
  'ph', 'endparty', 'kickedFromParty', 'partystate', 'go', 'notpresent', 'keepalive', 'doqos', 'stopqos',
  'pa_presence', 'pa_accept', 'pa_joined', 'pa_joinlobbyrequest', 'pa_actionresponse',
  'voicefail', 'pa_joinfailed',
  'pha', 'psack', 'clientinfo', 'ihear', 'canthear', 'pa_clientpres', 'qosres', 'pa_joinrequest',
  'pa_memberjoin', 'pa_membercommit', 'pa_memberjoinresponse', 'pa_dis',
  'findbest', 'nomigrate', 'sessack', 'mpng', 'mpck', 'makehost', 'makehosttest', 'makehosterror',
];
const RELAY_TEXT = 'Intento de crash: ^3%s ^7con relay';
const GENERIC_TEXT = 'Intento de crash: ^3%s ^7comando de grupo/sala';

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
}

// Genera el PRX 2.0 desde el SPRX original, igual que [9] (fuentes en TEMP, diff y generador).
function buildPrx(temporary) {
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
  const output = path.join(temporary, 'MW3Eternal-2.0.prx');
  command(process.execPath, [path.join(source, 'patch_mw3_v6.js'), original, output], { cwd: source });
  assert.equal(sha256(output), OUTPUT_SHA, 'salida 2.0 inesperada');
  return output;
}

// Ejecuta el gancho desde su sitio (0x2c618) y devuelve por donde sale y los registros al salir.
function runHook(emu, regs) {
  const out = { exit: null, r: null };
  const stop = kind => e => { out.exit = kind; out.r = e.r.slice(); e.lr = e.sentinel + 16; };
  emu.handlers.set(AH_NOMATCH, stop('no-match'));
  emu.handlers.set(AH_BODY, stop('match'));
  try {
    emu.call(AH_SITE, { 1: SP, 3: 0, 6: 4, 9: 9, 10: 10, 11: HEAP, ...regs });
  } finally {
    emu.handlers.delete(AH_NOMATCH); emu.handlers.delete(AH_BODY);
  }
  return out;
}

// Coloca el nombre en el buffer de pila (cap < 16) y lo ejecuta por el gancho.
function check(emu, name, extra = {}) {
  emu.mem.fill(0, STRBUF, STRBUF + 32);
  emu.mem.write(name + '\0', STRBUF, 'latin1');
  return runHook(emu, { 31: name.length, 6: 4, 3: 0, ...extra });
}

function loadEmu(temporary) {
  const B = X.load(buildPrx(temporary));
  return new Emu(B.mem);
}

test('sitios: el bloque relay salta a la cueva y el texto del log se carga de una variable', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const B = X.load(buildPrx(temporary));
    const w = a => B.mem.readUInt32BE(a);
    assert.equal(w(AH_SITE) >>> 26, 18, 'AH_SITE debe ser un salto');
    assert.equal(w(AH_SITE) & 1, 0, 'AH_SITE no es una llamada');
    assert.equal(w(AT_SITE) >>> 26, 18, 'AT_SITE debe ser un salto');
    const relocs = B.relocs.filter(r => (r.raddr & ~3) === AT_SITE && r.type === 4);
    assert.equal(relocs.length, 0, 'la relocalizacion de la mitad baja de 0x2c7f8 debe estar anulada');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('los 36 nombres del EBOOT y "relay" pasan al cuerpo de coincidencia con su texto', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const emu = loadEmu(temporary);
    for (const name of [...EBOOT_NAMES, 'relay']) {
      const r = check(emu, name);
      assert.equal(r.exit, 'match', 'debe coincidir: ' + name);
      const expect = name === 'relay' ? RELAY_TEXT : GENERIC_TEXT;
      assert.equal(emu.cstr(Number(emu.r64(TXT))), expect, 'texto de ' + name);
    }
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('coincidencia exacta: prefijos, sufijos, mayusculas y otros nombres no coinciden', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const emu = loadEmu(temporary);
    const misses = ['pa_join', 'pa_joinedx', 'keepaliv', 'keepalivee', 'PH', 'Partystate', 'relayy', 'rela',
      'migrateto', 'sessinfo', 'nominee', 'mstart', 'print', 'x', 'endpart', 'pa_dis '];
    for (const name of misses) {
      assert.equal(check(emu, name).exit, 'no-match', 'no debe coincidir: "' + name + '"');
    }
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('sin coincidencia el bloque relay sigue con sus registros intactos', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const emu = loadEmu(temporary);
    const r = check(emu, 'keepaliv', { 31: 8, 6: 77, 9: 99, 10: 1010, 11: HEAP });
    assert.equal(r.exit, 'no-match');
    assert.equal(r.r[31], 8n); assert.equal(r.r[6], 77n); assert.equal(r.r[9], 99n);
    assert.equal(r.r[10], 1010n); assert.equal(r.r[11], BigInt(HEAP));
    assert.equal(r.r[1], BigInt(SP));
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('sin coincidencia: vuelve al bloque relay (0x2c628) con r3 = pila+144 (cap < 16) o r11 (cap >= 16)', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const emu = loadEmu(temporary);
    const short = check(emu, 'migrateto');
    assert.equal(short.exit, 'no-match');
    assert.equal(short.r[3], BigInt(STRBUF), 'cap < 16: r3 debe ser el buffer de pila');
    const long = runHook(emu, { 31: 9, 6: 32, 3: 0, 11: HEAP });
    assert.equal(long.exit, 'no-match');
    assert.equal(long.r[3], BigInt(HEAP), 'cap >= 16: r3 debe ser el puntero de r11');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('sitio 0x2c7f8: r30 recibe el texto guardado y continua en 0x2c7fc', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_anticmd_'));
  try {
    const emu = loadEmu(temporary);
    emu.w64(TXT, 0x61cf4n);
    let exit = null, r30 = null;
    emu.handlers.set(AT_RET, e => { exit = 'ret'; r30 = e.r[30]; e.lr = e.sentinel + 16; });
    emu.call(AT_SITE, { 5: 0x60000, 30: 0 });
    emu.handlers.delete(AT_RET);
    assert.equal(exit, 'ret');
    assert.equal(r30, 0x61cf4n);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
