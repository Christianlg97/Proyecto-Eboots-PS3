'use strict';

// Autoload (2.0 = 1.9 + anticongelacion por nombre): ejecuta el codigo PowerPC real del PRX generado por la receta,
// con cellFs, Dvar_FindVar, cl_ingame y LOADCFG simulados. Solo escribe en TEMP.
// No sustituye la prueba en una PS3.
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
const recipe = JSON.parse(fs.readFileSync(path.join(root, 'patches/estabilidad-2.2.json'), 'utf8'));
const sha256 = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

const DIR = '/dev_hdd0/tmp/Eternal_Engine/MW3', AUTO = DIR + '/autoload.txt', ALOG = DIR + '/autoload_log.txt';
const STUB = { open: 0x5f274, read: 0x5f234, write: 0x5f354, close: 0x5f1f4, mkdir: 0x5f314 };
const GETOPD = 0x49b54, LOADCFG = 0x434c4, FRAMEFN = 0x22af8, FINDVAR = 0x2904c4, INGAME_FN = 0x2b0000;
const SETTINGS = 0x8d748, NAMEPTR = 0x85e78, P_INGAME = 0x64f04;
const BSS = 0x64c80 + 0x29078, FLAG = BSS + 48, AUTOBUSY = BSS + 60, LASTREAD = BSS + 64, GUARD = BSS + 68;
const DEFDONE = BSS + 0x2e8;   // ajustes de diseno por defecto (2.0): esta prueba cubre solo el autoload
const FIXACC = 0x34830;        // Reparar cuenta (2.2)
const DVARS = ['cg_fov', 'r_fog', 'fx_enable', 'bg_weaponBobAmplitudeBase', 'cg_overheadNamesSize', 'cg_hudMapBorderWidth', 'compassMaxRange'];
const BOOT = 300;   // fotogramas de margen tras tener los dvars
const ERR = code => BigInt.asUintN(64, BigInt(code | 0));
const profile = (fill = 7) => Buffer.alloc(1004, fill);

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
}

// Genera el PRX 2.0 desde el SPRX original de la base, como hace [9].
function buildPrx(temporary) {
  const original = path.join(temporary, 'original.prx');
  command(path.join(root, 'engine/scetool.exe'), ['-d', path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx'), original], { cwd: path.join(root, 'engine') });
  assert.equal(sha256(original), recipe.baseSha256);
  const source = path.join(temporary, 'source');
  fs.cpSync(path.join(root, 'engine/patch-sources/mw3-eternal'), source, { recursive: true });
  for (const filename of fs.readdirSync(source).filter(name => name.endsWith('.js'))) {
    const file = path.join(source, filename);
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  }
  const patchFile = path.join(temporary, 'recipe.patch');
  fs.writeFileSync(patchFile, fs.readFileSync(path.join(root, 'patches/estabilidad-2.2.patch'), 'utf8').replace(/\r\n/g, '\n'));
  command('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source });
  const output = path.join(temporary, 'MW3Eternal-2.0.prx');
  command(process.execPath, [path.join(source, recipe.entry), original, output], { cwd: source });
  assert.equal(sha256(output), recipe.outputSha256);
  return output;
}

function stdString(emu, at, text) {
  emu.mem.fill(0, at, at + 32);
  if (text.length < 16) { emu.mem.write(text + '\0', at + 4, 'latin1'); emu.w32(at + 24, 15); }
  else { const heap = at + 0x100; emu.mem.write(text + '\0', heap, 'latin1'); emu.w32(at + 4, heap); emu.w32(at + 24, text.length + 1); }
}

test('autoload 1.9 y salvaguarda sobre el codigo real del PRX', async t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_autoload_test_'));
  try {
    const B = X.load(buildPrx(temporary));
    const blTarget = at => { const word = B.r32(at); let li = word & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; return (at + li) >>> 0; };
    const W_FRAME = blTarget(0x2802c), W_LOAD = blTarget(0x43548), W_SAVE = blTarget(0x433e0);
    const calls = []; for (let at = W_LOAD; calls.length < 2; at += 4) { const word = B.r32(at); if ((word >>> 26) === 18 && (word & 3) === 1) calls.push(blTarget(at)); }
    const REMEMBER = calls[1];
    // "Direccion IP": el menu Varios salta su bloque
    assert.equal(B.r32(0x2fd78), 0x48000020);

    function env(options = {}) {
      const emu = new Emu(B.mem);
      emu.w32(DEFDONE, 1);   // los defaults de diseno no forman parte de estas pruebas
      const files = new Map(Object.entries(options.files || {}).map(([name, data]) => [name, Buffer.from(data)]));
      const dirs = new Set(['/dev_hdd0', '/dev_hdd0/tmp', '/dev_hdd0/tmp/Eternal_Engine', DIR, ...(options.dirs || [])]);
      if (options.noDir) { dirs.delete(DIR); dirs.delete('/dev_hdd0/tmp/Eternal_Engine'); }
      const handles = new Map(); let nextFd = 3;
      const state = { files, dirs, ingame: false, dvars: new Set(options.dvars || DVARS), loads: [], frames: 0, writes: [] };
      emu.r[2] = BigInt(B.toc); emu.r[1] = 0x3e0000n;
      emu.w32(SETTINGS, 0x380000); emu.w32(P_INGAME, INGAME_FN);
      emu.mem.write('previo.bin\0', 0x370000, 'latin1'); emu.w32(NAMEPTR, 0x370000);
      emu.mem.fill(0xee, 0x380000, 0x380000 + 1004);
      const address = value => Number(value & 0xffffffffn), fd = value => Number(BigInt.asIntN(32, value & 0xffffffffn));
      const parent = name => name.slice(0, name.lastIndexOf('/'));
      emu.handlers.set(STUB.open, e => {
        const name = e.cstr(address(e.r[3])), flags = Number(e.r[4]);
        if (!files.has(name)) {
          if (!(flags & 0x40) || !dirs.has(parent(name))) { e.r[3] = ERR(0x80010006); return; }
          files.set(name, Buffer.alloc(0));
        }
        if (flags & 0x200) files.set(name, Buffer.alloc(0));
        const handle = nextFd++; handles.set(handle, { name, pos: 0, append: !!(flags & 0x400) });
        e.w32(address(e.r[5]), handle); e.r[3] = 0n;
      });
      emu.handlers.set(STUB.read, e => {
        const handle = handles.get(fd(e.r[3])); if (!handle) { e.r[3] = ERR(0x80010009); return; }
        const data = files.get(handle.name).subarray(handle.pos, handle.pos + Number(e.r[5]));
        data.copy(e.mem, address(e.r[4])); handle.pos += data.length; e.w64(address(e.r[6]), data.length); e.r[3] = 0n;
      });
      emu.handlers.set(STUB.write, e => {
        const handle = handles.get(fd(e.r[3])); if (!handle) { e.r[3] = ERR(0x80010009); return; }
        if (options.failWrite && options.failWrite(handle.name)) { e.r[3] = ERR(0x80010002); return; }
        const size = Number(e.r[5]), data = Buffer.from(e.mem.subarray(address(e.r[4]), address(e.r[4]) + size));
        const current = files.get(handle.name); if (handle.append) handle.pos = current.length;
        const next = Buffer.alloc(Math.max(current.length, handle.pos + size)); current.copy(next); data.copy(next, handle.pos);
        files.set(handle.name, next); handle.pos += size; state.writes.push(handle.name);
        e.w64(address(e.r[6]), size); e.r[3] = 0n;
      });
      emu.handlers.set(STUB.close, e => { e.r[3] = handles.delete(fd(e.r[3])) ? 0n : ERR(0x80010009); });
      emu.handlers.set(STUB.mkdir, e => { const name = e.cstr(address(e.r[3])); if (dirs.has(name)) { e.r[3] = ERR(0x80010014); return; } dirs.add(name); e.r[3] = 0n; });
      const opds = new Map([[FINDVAR, 0x3b0000], [INGAME_FN, 0x3b0010]]);
      emu.handlers.set(GETOPD, e => {
        const magic = opds.get(address(e.r[3])); assert.ok(magic, 'GETOPD inesperado');
        const opd = 0x3a0000 + (magic & 0xff); e.w32(opd, magic); e.w32(opd + 4, 0x12340000); e.r[3] = BigInt(opd);
      });
      emu.handlers.set(0x3b0000, e => { e.r[3] = state.dvars.has(e.cstr(address(e.r[3]))) ? 0x390000n : 0n; });
      emu.handlers.set(0x3b0010, e => { assert.equal(e.cstr(address(e.r[3])), 'cl_ingame'); e.r[3] = state.ingame ? 1n : 0n; });
      emu.handlers.set(FRAMEFN, () => { state.frames++; });
      // LOADCFG: va("%s") -> std::string -> lectura validada en 0x43548, como el original.
      emu.handlers.set(LOADCFG, e => {
        const name = e.cstr(e.r32(NAMEPTR));
        state.loads.push({ name, auto: files.has(AUTO) ? files.get(AUTO).toString('latin1') : null, busy: e.r32(AUTOBUSY) });
        stdString(e, 0x360000, DIR + '/' + name);
        const saved = e.r.slice(14);
        e.call(W_LOAD, { 3: 0x360000, 4: e.r32(SETTINGS), 5: 1004 });
        saved.forEach((value, i) => assert.equal(e.r[14 + i], value, 'la lectura conserva r' + (14 + i)));
      });
      state.fixCalls = 0; emu.handlers.set(FIXACC, () => { state.fixCalls++; });   // Reparar cuenta: se cuenta, no se ejecuta
      state.frame = (count = 1) => {
        for (let i = 0; i < count; i++) {
          for (let k = 14; k < 32; k++) emu.r[k] = BigInt(0x1000 + k);
          const before = state.frames;
          emu.call(W_FRAME);
          assert.equal(emu.r[1], 0x3e0000n, 'pila equilibrada');
          for (let k = 14; k < 32; k++) assert.equal(emu.r[k], BigInt(0x1000 + k), 'r' + k + ' conservado');
          assert.equal(emu.r[2], BigInt(B.toc), 'TOC conservado');
          assert.equal(state.frames, before + 1, 'la funcion de fotograma original se ejecuta siempre');
        }
      };
      state.file = name => files.has(name) ? files.get(name).toString('latin1') : null;
      state.log = () => state.file(ALOG) || '';
      state.settings = () => emu.mem.subarray(0x380000, 0x380000 + 1004);
      return { emu, state };
    }

    await t.test('Reparar cuenta se ejecuta una sola vez, al terminar la espera de arranque', () => {
      const { state } = env();
      state.frame(BOOT - 1); assert.equal(state.fixCalls, 0);
      state.frame(1); assert.equal(state.fixCalls, 1);
      state.frame(500); assert.equal(state.fixCalls, 1);
    });

    await t.test('sin autoload.txt: un solo intento, registro y sin carga', () => {
      const { emu, state } = env();
      state.frame(BOOT - 1); assert.equal(emu.r32(FLAG), 0); assert.equal(state.log(), '');
      state.frame(1); assert.equal(emu.r32(FLAG), 1);
      assert.match(state.log(), /^no existe autoload\.txt/); assert.equal(state.loads.length, 0);
      state.frame(500); assert.equal(state.loads.length, 0); assert.equal(state.log().split('\n').length, 2);
    });

    await t.test('BOM, comillas, CRLF y sin .bin: marca antes de aplicar, vigila y confirma en partida', () => {
      const { emu, state } = env({ files: { [AUTO]: Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(' "Mi Perfil" \r\n')]), [DIR + '/Mi Perfil.bin']: profile(7) } });
      state.frame(BOOT);
      assert.deepEqual(state.loads, [{ name: 'Mi Perfil.bin', auto: '#Mi Perfil.bin', busy: 1 }]);
      assert.equal(emu.cstr(emu.r32(NAMEPTR)), 'previo.bin', 'NAMEPTR restaurado');
      assert.equal(emu.r32(AUTOBUSY), 0); assert.equal(emu.r32(LASTREAD), 1);
      assert.ok(state.settings().equals(profile(7)));
      assert.equal(state.file(AUTO), '#Mi Perfil.bin', 'remember no actua durante el autoload');
      assert.equal(emu.r32(GUARD), 1);
      assert.match(state.log(), /cargando perfil: Mi Perfil\.bin\nOK perfil cargado.*Mi Perfil\.bin\n$/);
      state.frame(10000); assert.equal(state.file(AUTO), '#Mi Perfil.bin', 'el tiempo en menus no cuenta');
      state.ingame = true;
      state.frame(7200 - 64); assert.equal(state.file(AUTO), '#Mi Perfil.bin');
      state.frame(128);
      assert.equal(state.file(AUTO), 'Mi Perfil.bin'); assert.equal(emu.r32(GUARD), 2);
      assert.match(state.log(), /perfil confirmado, autoload activo: Mi Perfil\.bin\n$/);
      const writes = state.writes.length; state.frame(20000); assert.equal(state.writes.length, writes);
    });

    await t.test('sesion anterior cortada: no autocarga y lo registra', () => {
      const { state } = env({ files: { [AUTO]: '#Mi Perfil.bin', [DIR + '/Mi Perfil.bin']: profile() } });
      state.frame(BOOT + 100);
      assert.equal(state.loads.length, 0); assert.equal(state.file(AUTO), '#Mi Perfil.bin');
      assert.match(state.log(), /^AUTOLOAD OMITIDO: .*Mi Perfil\.bin\n$/);
      assert.ok(state.settings().equals(Buffer.alloc(1004, 0xee)));
    });

    await t.test('perfil incompleto sin copia: no aplica nada y quita la marca', () => {
      const { emu, state } = env({ files: { [AUTO]: 'Roto.bin', [DIR + '/Roto.bin']: Buffer.alloc(500, 1) } });
      state.frame(BOOT);
      assert.equal(state.loads.length, 1); assert.equal(emu.r32(LASTREAD), 0);
      assert.ok(state.settings().equals(Buffer.alloc(1004, 0xee)));
      assert.equal(state.file(AUTO), 'Roto.bin'); assert.equal(emu.r32(GUARD), 0);
      assert.match(state.log(), /perfil incompleto o ilegible; no se aplica: Roto\.bin\n$/);
    });

    await t.test('perfil incompleto con copia anterior valida: la recupera', () => {
      const { emu, state } = env({ files: { [AUTO]: 'Roto.bin', [DIR + '/Roto.bin']: Buffer.alloc(500, 1), [DIR + '/.profiles_backup/Roto.bin']: profile(9) }, dirs: [DIR + '/.profiles_backup'] });
      state.frame(BOOT);
      assert.equal(emu.r32(LASTREAD), 1); assert.ok(state.settings().equals(profile(9)));
      assert.equal(state.file(AUTO), '#Roto.bin'); assert.equal(emu.r32(GUARD), 1);
    });

    await t.test('perfil de mas de 1004 bytes: se rechaza', () => {
      const { emu, state } = env({ files: { [AUTO]: 'Largo.bin', [DIR + '/Largo.bin']: Buffer.alloc(1005, 2) } });
      state.frame(BOOT); assert.equal(emu.r32(LASTREAD), 0); assert.equal(state.file(AUTO), 'Largo.bin');
    });

    await t.test('nombres no validos, archivo vacio y perfil inexistente', () => {
      for (const [content, expected] of [['../x.bin', /nombre de perfil no valido.*\.\.\/x\.bin/], ['a\\b.bin', /no valido/],
        ['   \r\n', /^autoload\.txt vacio/], ['Falta.bin', /^no existe el perfil: Falta\.bin/], ['x'.repeat(130), /no valido/]]) {
        const { state } = env({ files: { [AUTO]: content } });
        state.frame(BOOT); assert.equal(state.loads.length, 0, content); assert.match(state.log(), expected, content);
      }
    });

    await t.test('dvars ausentes: espera y desiste; dvars tardios: carga con margen', () => {
      const missing = env({ files: { [AUTO]: 'Mi.bin', [DIR + '/Mi.bin']: profile() }, dvars: DVARS.filter(name => name !== 'r_fog') });
      missing.state.frame(1800); assert.equal(missing.emu.r32(FLAG), 0); assert.equal(missing.state.log(), '');
      missing.state.frame(1); assert.equal(missing.emu.r32(FLAG), 1); assert.match(missing.state.log(), /^el juego no tenia listos los dvars\n$/);
      missing.state.frame(400); assert.equal(missing.state.loads.length, 0);
      const late = env({ files: { [AUTO]: 'Mi.bin', [DIR + '/Mi.bin']: profile() }, dvars: [] });
      late.state.frame(600); assert.equal(late.state.loads.length, 0);
      DVARS.forEach(name => late.state.dvars.add(name));
      late.state.frame(BOOT - 1); assert.equal(late.state.loads.length, 0);
      late.state.frame(1); assert.equal(late.state.loads.length, 1);
    });

    await t.test('si no se puede marcar autoload.txt, no se carga', () => {
      const { state } = env({ files: { [AUTO]: 'Mi.bin', [DIR + '/Mi.bin']: profile() }, failWrite: name => name === AUTO });
      state.frame(BOOT); assert.equal(state.loads.length, 0);
      assert.match(state.log(), /no se pudo marcar autoload\.txt; no se carga: Mi\.bin/);
    });

    await t.test('carga y guardado manuales apuntan el perfil; los fallos y rutas ajenas no', () => {
      const { emu, state } = env({ files: { [DIR + '/Otro.bin']: profile(3), [DIR + '/PerfilConNombreLargo.bin']: profile(4) } });
      stdString(emu, 0x360000, DIR + '/Otro.bin');
      assert.equal(emu.call(W_LOAD, { 3: 0x360000, 4: 0x380000, 5: 1004 }), 1n); assert.equal(state.file(AUTO), 'Otro.bin');
      stdString(emu, 0x360000, DIR + '/PerfilConNombreLargo.bin');
      assert.equal(emu.call(W_LOAD, { 3: 0x360000, 4: 0x380000, 5: 1004 }), 1n); assert.equal(state.file(AUTO), 'PerfilConNombreLargo.bin');
      emu.mem.fill(5, 0x380000, 0x380000 + 1004);
      stdString(emu, 0x360000, DIR + '/Otro.bin');
      assert.equal(emu.call(W_SAVE, { 3: 0x360000, 4: 0x380000, 5: 1004 }), 1n);
      assert.ok(Buffer.from(state.file(DIR + '/Otro.bin'), 'latin1').equals(profile(5)));
      assert.ok(Buffer.from(state.file(DIR + '/.profiles_backup/Otro.bin'), 'latin1').equals(profile(3)));
      assert.equal(state.file(AUTO), 'Otro.bin');
      stdString(emu, 0x360000, DIR + '/NoExiste.bin');
      assert.equal(emu.call(W_LOAD, { 3: 0x360000, 4: 0x380000, 5: 1004 }), 0n); assert.equal(state.file(AUTO), 'Otro.bin');
      stdString(emu, 0x360000, '/dev_hdd0/tmp/Otro.bin');
      emu.call(REMEMBER, { 3: 0x360000 }); assert.equal(state.file(AUTO), 'Otro.bin');
    });

    await t.test('una carga manual durante la vigilancia la cancela y no se pisa', () => {
      const { emu, state } = env({ files: { [AUTO]: 'Mi.bin', [DIR + '/Mi.bin']: profile(), [DIR + '/Nuevo.bin']: profile(6) } });
      state.frame(BOOT); assert.equal(emu.r32(GUARD), 1); assert.equal(state.file(AUTO), '#Mi.bin');
      stdString(emu, 0x360000, DIR + '/Nuevo.bin'); emu.call(W_LOAD, { 3: 0x360000, 4: 0x380000, 5: 1004 });
      assert.equal(emu.r32(GUARD), 0); assert.equal(state.file(AUTO), 'Nuevo.bin');
      state.ingame = true; state.frame(9000); assert.equal(state.file(AUTO), 'Nuevo.bin');
    });

    await t.test('registro: crea la carpeta, se trunca en cada arranque y anade dentro del mismo', () => {
      const fresh = env({ noDir: true });
      fresh.state.frame(BOOT); assert.ok(fresh.state.dirs.has(DIR)); assert.match(fresh.state.log(), /^no existe autoload\.txt/);
      const { state } = env({ files: { [ALOG]: 'linea vieja\n', [AUTO]: 'Mi.bin', [DIR + '/Mi.bin']: profile() } });
      state.frame(BOOT);
      assert.ok(!state.log().includes('linea vieja')); assert.equal(state.log().split('\n').length, 3);
    });
  } finally {
    if (path.dirname(path.resolve(temporary)) === path.resolve(os.tmpdir()) && path.basename(temporary).startsWith('MagicKey_autoload_test_')) {
      fs.rmSync(temporary, { recursive: true, force: true });
    }
  }
});
