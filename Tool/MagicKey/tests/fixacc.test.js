'use strict';

// Version 2.2: "Perfil Aleatorio" y "Nombre al azar" programan Reparar cuenta un segundo despues;
// al ejecutarse muestra el aviso de Activision y, dos segundos despues, el aviso de Retrocede.
// "Clan al azar" genera una etiqueta de clan de 4 letras.
// Solo escribe en TEMP. No sustituye la prueba en una PS3.
// MK_PATCH_20 permite probar otro .patch de 2.x (por defecto, patches/estabilidad-2.3.patch).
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
const FIXACC = 0x34830, RANDNAME = 0x32a3c, RANDPREST = 0x32c94, WRITEMEM = 0x4a1f4, MSGFN = 0x2a1a0;
const CLANSET = 0x32938, STUB_TIME = 0x5f574, GETOPD = 0x49b54, FRAMEFN = 0x2802c, ORIGINAL_FRAME = 0x22af8;
const CAVE_FROM = 0xd980, CAVE_TO = 0x1d980;
const BSS = 0x8dcf8, FIXPEND = BSS + 0x2f0, FIXTIME = BSS + 0x2f8, RETPEND = BSS + 0x320, RETTIME = BSS + 0x328, SEED = BSS;
const SP = 0x300000;
const NOTICE = 'Perfil aleatorio pulsado: Reparar cuenta en 1 segundo';
const FIX_MESSAGE = 'Bug de conexion con activision corregido automaticamente';
const RETRO_MESSAGE = 'Retrocede a la pantalla principal del modo multijugador para aplicar cambios';

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
}

function buildPrx(temporary) {
  const original = path.join(temporary, 'original.prx');
  command(path.join(root, 'engine/scetool.exe'), ['-d', path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx'), original], { cwd: path.join(root, 'engine') });
  const source = path.join(temporary, 'source');
  fs.cpSync(path.join(root, 'engine/patch-sources/mw3-eternal'), source, { recursive: true });
  for (const filename of fs.readdirSync(source).filter(name => name.endsWith('.js'))) {
    const file = path.join(source, filename);
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  }
  const patchFile = path.join(temporary, 'recipe.patch');
  fs.writeFileSync(patchFile, fs.readFileSync(PATCH, 'utf8').replace(/\r\n/g, '\n'));
  command('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source });
  const output = path.join(temporary, 'MW3Eternal-2.2.prx');
  command(process.execPath, [path.join(source, 'patch_mw3_v6.js'), original, output], { cwd: source });
  return output;
}

// Destino de la instruccion "bl" situada en "at".
const blTarget = (image, at) => { const w = image.readUInt32BE(at); let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; return at + li; };
const isBl = (image, at) => { const w = image.readUInt32BE(at); return (w >>> 26) === 18 && (w & 1) === 1; };

// Inicio de la funcion del codigo nuevo que contiene la llamada a "target" (prologo stdu r1).
function functionCalling(image, target) {
  let site = null;
  for (let at = CAVE_FROM; at < CAVE_TO && site === null; at += 4) if (isBl(image, at) && blTarget(image, at) === target) site = at;
  assert.ok(site !== null, 'llamada a ' + target.toString(16) + ' no encontrada');
  let start = site;
  while (start > CAVE_FROM && ((image.readUInt32BE(start) & 0xffff0000) >>> 0) !== 0xf8210000) start -= 4;
  return { start, site };
}

// cb_rand: la funcion de Perfil Aleatorio (llama a RANDNAME). El aviso es la primera llamada que no es el "bl +4" de laBase.
function randomProfile(image) {
  const { start, site } = functionCalling(image, RANDNAME);
  const calls = [];
  for (let at = start; at < site; at += 4) if (isBl(image, at)) calls.push({ at, target: blTarget(image, at) });
  const after = calls.filter(c => c.target !== c.at + 4);
  assert.ok(after.length > 0, 'aviso de Perfil Aleatorio no encontrado');
  return { start, logline: after[0].target };
}

function frameTarget(image) { return blTarget(image, FRAMEFN); }

test('Perfil Aleatorio: aviso, Nombre al azar y prestigio, en ese orden', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    const { start, logline } = randomProfile(B.mem);
    const emu = new Emu(B.mem);
    const order = []; let notice = null;
    emu.handlers.set(logline, e => { order.push('aviso'); notice = e.cstr(Number(e.r[3])); });
    emu.handlers.set(RANDNAME, () => { order.push('nombre'); });
    emu.handlers.set(RANDPREST, () => { order.push('prestigio'); });
    emu.handlers.set(WRITEMEM, () => {});
    emu.call(start, { 1: SP, 2: 0 });
    assert.deepEqual(order, ['aviso', 'nombre', 'prestigio']);
    assert.equal(notice, NOTICE);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Nombre al azar programa Reparar cuenta para dentro de 1 s, conservando argumentos y pila', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    assert.equal(B.mem.readUInt32BE(RANDNAME) >>> 26, 18, 'la entrada de Nombre al azar salta al envoltorio');
    const emu = new Emu(B.mem);
    emu.w32(FIXPEND, 0);
    emu.w64(FIXTIME, 0n);
    emu.handlers.set(STUB_TIME, e => { e.r[3] = 7000000n; });
    let body = null;
    emu.handlers.set(RANDNAME + 4, e => { body = { r: e.r.slice(), lr: e.lr, sentinel: e.sentinel }; e.lr = e.sentinel + 16; });
    const args = { 1: SP, 3: 11, 4: 22, 5: 33, 6: 44, 7: 55, 8: 66, 9: 77, 10: 88 };
    emu.call(RANDNAME, args);
    assert.equal(emu.r32(FIXPEND), 1, 'espera pendiente');
    assert.equal(emu.r64(FIXTIME), 7000000n, 'instante de la pulsacion');
    assert.ok(body, 'la funcion original continua');
    for (const k of [3, 4, 5, 6, 7, 8, 9, 10]) assert.equal(body.r[k], BigInt(args[k]), 'r' + k + ' conservado');
    assert.equal(body.r[1], BigInt(SP - 112), 'la instruccion original (stdu r1,-112) se ejecuto');
    assert.equal(body.lr, body.sentinel + 16, 'LR del llamador restaurado');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Reparar cuenta se ejecuta a 1 s; el aviso de Retrocede aparece 2 s despues, una sola vez', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    const emu = new Emu(B.mem);
    emu.w32(FIXPEND, 1); emu.w64(FIXTIME, 5000000n); emu.w32(RETPEND, 0);
    let now = 5999999n, fixCalls = 0; const messages = [];
    emu.handlers.set(STUB_TIME, e => { e.r[3] = now; });
    emu.handlers.set(GETOPD, e => { e.r[3] = 0n; });
    emu.handlers.set(ORIGINAL_FRAME, () => {});
    emu.handlers.set(FIXACC, () => { fixCalls++; });
    emu.handlers.set(MSGFN, e => { messages.push(e.cstr(Number(e.r[4]))); });
    const frame = () => emu.call(frameTarget(B.mem), { 1: SP, 2: 0 });
    frame();
    assert.equal(fixCalls, 0, 'aun no ha pasado 1 s');
    now = 6000000n; frame();
    assert.equal(fixCalls, 1, 'a 1 s se ejecuta Reparar cuenta');
    assert.equal(emu.r32(FIXPEND), 0, 'espera cancelada');
    assert.equal(emu.r32(RETPEND), 1, 'el aviso de Retrocede queda programado');
    assert.equal(emu.r64(RETTIME), 6000000n, 'instante del aviso');
    now = 7900000n; frame();
    assert.equal(messages.length, 0, 'antes de 2 s no se muestra');
    now = 8000000n; frame();
    assert.deepEqual(messages, [RETRO_MESSAGE], 'a 2 s se muestra Retrocede');
    assert.equal(emu.r32(RETPEND), 0);
    frame(); frame();
    assert.equal(fixCalls, 1, 'Reparar cuenta no se repite');
    assert.equal(messages.length, 1, 'el aviso no se repite');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Reparar cuenta muestra el mensaje de Activision en el boton', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    // el "lis r4" del mensaje original se sustituye por un salto al codigo nuevo
    assert.equal(B.mem.readUInt32BE(0x348b0) >>> 26, 18, 'el sitio del mensaje salta al codigo nuevo');
    const jump = blTarget(B.mem, 0x348b0);
    assert.ok(jump >= CAVE_FROM && jump < CAVE_TO, 'el salto cae en el codigo nuevo');
    const emu = new Emu(B.mem);
    let text = null;
    // el primer parametro de la llamada al menu (0x2a1a0) es el texto del boton; con eso basta
    emu.handlers.set(MSGFN, e => { text = e.cstr(Number(e.r[4])); e.lr = e.sentinel + 16; });
    emu.call(0x348b0, { 1: SP, 2: 0, 3: 0x80000n });
    assert.equal(text, FIX_MESSAGE);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Nombre al azar guarda el nombre y, tras Reparar cuenta, lo vuelve a aplicar', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    const SETNAME = 0x20a08, NAMESAVE = BSS + 0x338, NAMEFLAG = BSS + 0x348, NAME_AT = 0x380000;
    // la llamada de RANDNAME a w_setname (0x32a7c) es el punto donde se guarda el nombre
    assert.ok(isBl(B.mem, 0x32a7c), 'RANDNAME llama a w_setname');
    const wsetname = blTarget(B.mem, 0x32a7c);
    const names = [];
    const emu = new Emu(B.mem);
    emu.handlers.set(SETNAME, e => { names.push(e.cstr(Number(e.r[3]))); });
    emu.mem.write('Shadow_Hunter\0', NAME_AT, 'latin1');
    emu.call(wsetname, { 1: SP, 2: 0, 3: NAME_AT });
    assert.equal(emu.cstr(NAMESAVE), 'Shadow_Hunter', 'el nombre queda guardado');
    assert.equal(emu.r32(NAMEFLAG), 1, 'marcado para volver a aplicarlo');
    assert.deepEqual(names, ['Shadow_Hunter'], 'se aplica al momento');
    // Reparar cuenta (1 s despues) y el nombre vuelve a aplicarse
    emu.w32(FIXPEND, 1); emu.w64(FIXTIME, 5000000n);
    let now = 6000000n;
    emu.handlers.set(STUB_TIME, e => { e.r[3] = now; });
    emu.handlers.set(GETOPD, e => { e.r[3] = 0n; });
    emu.handlers.set(ORIGINAL_FRAME, () => {});
    emu.handlers.set(FIXACC, () => {});
    emu.call(frameTarget(B.mem), { 1: SP, 2: 0 });
    assert.deepEqual(names, ['Shadow_Hunter', 'Shadow_Hunter'], 'el nombre se vuelve a aplicar tras Reparar cuenta');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Clan al azar: 4 letras A-Z que se guardan con el mismo metodo que el teclado', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    const { start } = functionCalling(B.mem, CLANSET);
    const seen = [];
    for (const seed of [12345n, 987654321n]) {
      const emu = new Emu(B.mem);
      emu.w64(SEED, seed);
      let tag = null;
      emu.handlers.set(CLANSET, e => { tag = e.cstr(Number(e.r[3])); });
      emu.call(start, { 1: SP, 2: 0 });
      assert.match(tag, /^[A-Z]{4}$/, 'etiqueta de 4 letras mayusculas: ' + JSON.stringify(tag));
      seen.push(tag);
    }
    assert.notEqual(seen[0], seen[1], 'dos semillas distintas dan etiquetas distintas');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Clan al azar aparece en el submenu de clan, tras "Reset Clan Tag"', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    assert.equal(B.mem.readUInt32BE(0x32c34) >>> 26, 18, 'el nop del submenu de clan es ahora un salto');
    const stub = blTarget(B.mem, 0x32c34);
    assert.ok(stub >= CAVE_FROM && stub < CAVE_TO, 'el salto cae en el codigo nuevo');
    const calls = [];
    for (let at = stub; at < stub + 0x100; at += 4) if (isBl(B.mem, at)) calls.push(blTarget(B.mem, at));
    assert.ok(calls.includes(0x5e7c), 'anade la opcion');
    assert.ok(calls.includes(0x5eac), 'le asigna su callback');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
