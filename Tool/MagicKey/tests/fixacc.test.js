'use strict';

// Reparar cuenta (2.2): "Perfil Aleatorio" ejecuta Reparar cuenta y muestra un aviso en autoload_log.txt
// antes de su trabajo. "Cambiar nombre" y "Nombre al azar" no se tocan.
// Solo escribe en TEMP. No sustituye la prueba en una PS3.
// MK_PATCH_20 permite probar otro .patch de 2.0 (por defecto, patches/estabilidad-2.0.patch).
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
const PATCH = process.env.MK_PATCH_20 || path.join(root, 'patches/estabilidad-2.0.patch');
const FIXACC = 0x34830, RANDNAME = 0x32a3c, RANDPREST = 0x32c94, WRITEMEM = 0x4a1f4;
const SP = 0x300000;
const NOTICE = 'Perfil aleatorio pulsado: Reparar cuenta ejecutado';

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
  const output = path.join(temporary, 'MW3Eternal-2.0.prx');
  command(process.execPath, [path.join(source, 'patch_mw3_v6.js'), original, output], { cwd: source });
  return output;
}

// cb_rand: la funcion del codigo nuevo que llama a RANDNAME. Se localiza por esa llamada y su prologo.
function findRandomProfile(image) {
  const bl = (at, target) => { const w = image.readUInt32BE(at); if ((w >>> 26) !== 18 || (w & 3) !== 1) return null; let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; return at + li === target; };
  let site = null;
  for (let at = 0x1b000; at < 0x1d000 && site === null; at += 4) if (bl(at, RANDNAME)) site = at;
  assert.ok(site !== null, 'cb_rand no encontrado');
  let start = site;
  while (start > 0x1b000 && ((image.readUInt32BE(start) & 0xffff0000) >>> 0) !== 0xf8210000) start -= 4;
  const calls = [];
  for (let at = start; at < site; at += 4) {
    const w = image.readUInt32BE(at);
    if ((w >>> 26) === 18 && (w & 1)) { let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; calls.push({ at, target: at + li }); }
  }
  // logline: la llamada que sigue a Reparar cuenta y no es el "bl +4" de laBase
  const after = calls.filter(c => c.at > calls.find(x => x.target === FIXACC).at && c.target !== FIXACC && c.target !== c.at + 4);
  assert.ok(after.length > 0, 'aviso no encontrado');
  return { start, logline: after[0].target };
}

test('Perfil Aleatorio: Reparar cuenta, aviso y nombre al azar, en ese orden', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    const { start, logline } = findRandomProfile(B.mem);
    const emu = new Emu(B.mem);
    const order = []; let notice = null;
    emu.handlers.set(FIXACC, () => { order.push('fix'); });
    emu.handlers.set(logline, e => { order.push('aviso'); notice = e.cstr(Number(e.r[3])); });
    emu.handlers.set(RANDNAME, () => { order.push('nombre'); });
    emu.handlers.set(RANDPREST, () => { order.push('prestigio'); });
    emu.handlers.set(WRITEMEM, () => {});
    emu.call(start, { 1: SP, 2: 0 });
    assert.deepEqual(order, ['fix', 'aviso', 'nombre', 'prestigio']);
    assert.equal(notice, NOTICE);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Cambiar nombre y Nombre al azar siguen como antes (sin Reparar cuenta)', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_fixacc_'));
  try {
    const B = X.load(buildPrx(temporary));
    // La llamada a Reparar cuenta solo aparece dentro del codigo nuevo de Perfil Aleatorio.
    const callers = [];
    for (let at = 0x2000; at < B.mem.length - 4; at += 4) {
      const w = B.mem.readUInt32BE(at);
      if ((w >>> 26) === 18 && (w & 1)) { let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; if (at + li === FIXACC) callers.push(at); }
    }
    assert.equal(callers.length, 2, 'Reparar cuenta solo se llama desde el arranque y desde Perfil Aleatorio');
    assert.equal(B.mem.readUInt32BE(0x329fc) >>> 0, 0xf821ff91, 'Cambiar nombre sin tocar');
    assert.equal(B.mem.readUInt32BE(RANDNAME) >>> 0, 0xf821ff91, 'Nombre al azar sin tocar');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
