'use strict';

// Core operations through MagicKey.cmd: [1] to [4] and [8]. Writes only in a unique TEMP folder.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { signature, formatVersion, appVersionFor, kindOf } = require('../engine/core.js');

const root = path.resolve(__dirname, '..'), repo = path.resolve(root, '../..');
const ebootBase = path.join(repo, 'COD_Mw3/Base 1 (Eternal)/EBOOT/EBOOT.BIN');
const sprxBase = path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx');

test('signature reads key revision and app version from the SELF header; kinds come from extensions', () => {
  assert.deepEqual(signature(ebootBase), { type: 'DEX', krev: '8000', authId: '1010000001000003', appVersion: '0001000000000000' });
  assert.deepEqual(signature(sprxBase), { type: 'RETAIL', krev: '0004', authId: '1010000001000003', appVersion: '0100000000000000' });
  assert.equal(signature(path.join(root, 'MagicKey.cmd')).type, 'UNKNOWN');
  assert.equal(signature(path.join(root, 'missing.bin')).type, 'UNKNOWN');
  assert.equal(formatVersion('0001000000000000'), '01.00');
  assert.equal(formatVersion('0100000000000000'), '100.00');
  assert.equal(appVersionFor(sprxBase), '0100000000000000');
  assert.equal(appVersionFor(undefined), '0001000000000000');
  assert.equal(appVersionFor(sprxBase, '0002000000000000'), '0002000000000000');
  assert.equal(kindOf('eboot.bin').name, 'EBOOT');
  assert.equal(kindOf('eboot.elf', 'editable').name, 'EBOOT');
  assert.equal(kindOf('x.ELF', 'signed'), undefined);
  assert.equal(kindOf('menu.SPRX', 'signed').name, 'SPRX');
  assert.equal(kindOf('notas.txt'), undefined);
});

test('convert, status, invert, output warning and invalid settings through MagicKey.cmd', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_core_test_'));
  const input = path.join(temp, 'input'), output = path.join(temp, 'output');
  function invoke(mode, additions = {}, expected = 0) {
    const env = { ...process.env, MK_SCRIPT: path.join(root, 'MagicKey.cmd'), MK_OPERATION: mode,
      MK_INPUT: input, MK_OUTPUT: output, MK_CONFIG: path.join(temp, 'config'), MK_PATCHES: path.join(temp, 'patches'),
      TEMP: temp, TMP: temp, ...additions };
    if (!Object.hasOwn(additions, 'MK_APPVER')) delete env.MK_APPVER;
    delete env.MK_CAPFLAGS;
    const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-Command', '& $env:MK_SCRIPT $env:MK_OPERATION; exit $LASTEXITCODE'], { encoding: 'utf8', env });
    assert.ifError(result.error);
    assert.equal(result.status, expected, result.stdout + result.stderr);
    return result.stdout + result.stderr;
  }
  const at = (platform, name) => path.join(output, platform, name);
  try {
    // Lowercase and uppercase extensions in a single flat input folder.
    fs.mkdirSync(input, { recursive: true });
    fs.copyFileSync(ebootBase, path.join(input, 'eboot.bin'));
    fs.copyFileSync(sprxBase, path.join(input, 'MW3Eternal.SPRX'));
    fs.writeFileSync(path.join(input, 'notas.txt'), 'no se procesa');

    const converted = invoke('3');
    assert.match(converted, /eboot\.bin\s+->\s+eboot\.ELF\s+\[DEX\]/);
    assert.match(converted, /MW3Eternal\.SPRX\s+->\s+MW3Eternal\.prx\s+\[RETAIL\]/);
    assert.doesNotMatch(converted, /FALLO|notas/);
    assert.equal(signature(at('DEX', 'eboot.BIN')).type, 'DEX');
    for (const platform of ['CEX', 'HEN']) {
      const signed = signature(at(platform, 'eboot.BIN'));
      assert.deepEqual([signed.type, signed.appVersion], ['RETAIL', '0001000000000000']);
    }
    for (const platform of ['DEX', 'CEX', 'HEN']) assert.equal(signature(at(platform, 'MW3Eternal.sprx')).appVersion, '0100000000000000');
    assert.ok(fs.readFileSync(at('CEX', 'eboot.BIN')).equals(fs.readFileSync(at('HEN', 'eboot.BIN'))));

    // A second pass keeps the editables and warns about the outputs already there.
    const again = invoke('3');
    assert.match(again, /output ya tiene archivos de pasadas anteriores: 6/);
    assert.match(again, /\[OMITIDO\] eboot\.bin/);

    const state = invoke('4');
    assert.match(state, /notas\.txt.*extension no reconocida/);
    assert.match(state, /MW3Eternal\.SPRX\s+retail 0004 v100\.00/);
    assert.match(state, /DEX\\eboot\.BIN\s+FSELF debug 8000/);

    // [8] without editables: retail SPRX -> debug only; debug EBOOT -> retail keeping 01.00.
    fs.rmSync(output, { recursive: true, force: true });
    for (const name of ['eboot.ELF', 'MW3Eternal.prx']) fs.rmSync(path.join(input, name));
    const inverted = invoke('8');
    assert.match(inverted, /origen: descifrado del original/);
    assert.equal(signature(at('DEX', 'MW3Eternal.sprx')).type, 'DEX');
    assert.equal(signature(at('CEX', 'eboot.BIN')).appVersion, '0001000000000000');
    assert.ok(!fs.existsSync(at('DEX', 'eboot.BIN')));
    assert.ok(!fs.existsSync(at('CEX', 'MW3Eternal.sprx')));
    assert.ok(!fs.existsSync(path.join(input, 'eboot.ELF')));

    // Invalid signing settings fail; old subfolders of patches/ are reported.
    invoke('1');
    assert.match(invoke('2', { MK_APPVER: 'xyz' }, 1), /MK_APPVER debe tener 16 digitos hex/);
    fs.mkdirSync(path.join(temp, 'patches', 'SPRX'), { recursive: true });
    assert.match(invoke('4'), /patches\\SPRX\\ es de la estructura anterior/);
  } finally {
    if (path.dirname(path.resolve(temp)) === path.resolve(os.tmpdir()) && path.basename(temp).startsWith('MagicKey_core_test_')) {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  }
});
