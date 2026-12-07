'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { makeMaster, buildPatch, validatePatch, applyPatch, sha256 } = require('../engine/master-format.js');
const root = path.resolve(__dirname, '..'), repo = path.resolve(root, '../..');

function fixture() {
  const bytes = Buffer.alloc(1024);
  bytes.write('\x7fELF', 'ascii'); bytes[4] = 2; bytes[5] = 2;
  bytes.writeUInt16BE(21, 18); bytes.writeBigUInt64BE(64n, 32);
  bytes.writeUInt16BE(56, 54); bytes.writeUInt16BE(2, 56);
  bytes.writeUInt32BE(1, 64); bytes.writeUInt32BE(5, 68);
  bytes.writeBigUInt64BE(0x100n, 72); bytes.writeBigUInt64BE(0x10000n, 80);
  bytes.writeBigUInt64BE(0x200n, 96); bytes.writeBigUInt64BE(0x200n, 104);
  bytes.writeUInt32BE(0x700000a4, 120); bytes.writeBigUInt64BE(0x300n, 128);
  bytes.writeBigUInt64BE(120n, 152); bytes.writeBigUInt64BE(120n, 160);
  bytes.writeUInt32BE(0x60000000, 0x100); bytes.writeUInt32BE(0x4e800020, 0x104);
  bytes.write('Option %s\0', 0x180); bytes.write('\x11 Open menu\0', 0x1a0, 'latin1');
  bytes.write('/dev_hdd0/tmp/test\0', 0x1c0); bytes.write('Shared tail\0', 0x1e0);
  [0x80, 0xa0, 0xc0, 0xe0, 0xe7].forEach((target, index) => {
    const at = 0x300 + index * 24;
    bytes.writeBigUInt64BE(BigInt(0x20 + index * 4), at);
    bytes.writeUInt32BE(1, at + 12); bytes.writeBigUInt64BE(BigInt(target), at + 16);
  });
  return bytes;
}

test('master JSON is lossless and compiles labels, instruction words and byte edits', () => {
  const bytes = fixture(), master = makeMaster(bytes, 'SPRX', 'demo.sprx');
  assert.deepEqual(Buffer.from(master.image.data, 'base64'), bytes);
  assert.equal(master.disassembly.complete, true);
  assert.equal(buildPatch(master).edits.length, 0);
  const label = master.labels.find(item => item.original === 'Option %s');
  assert.ok(label.editable); label.text = 'Aim %s';
  master.instructions[0].hex = '60000001';
  master.byteEdits.push({ offset: '0x2fe', expectedHex: '0000', replacementHex: '1234' });
  const patch = buildPatch(master); validatePatch(patch);
  const result = applyPatch(bytes, patch);
  assert.equal(result.readUInt32BE(0x100), 0x60000001);
  assert.equal(result.toString('utf8', 0x180, 0x186), 'Aim %s');
  assert.equal(result.readUInt16BE(0x2fe), 0x1234);
  assert.equal(result.length, bytes.length);
  assert.equal(sha256(result), patch.outputSha256);
  assert.deepEqual(bytes, fixture());
});

test('master guards text capacity, placeholders, button icons, shared strings and immutable structure', () => {
  function reject(change, pattern) { const master = makeMaster(fixture(), 'SPRX', 'demo.sprx'); change(master); assert.throws(() => buildPatch(master), pattern); }
  reject(master => { master.labels.find(item => item.original === 'Option %s').text = 'X'.repeat(500) + '%s'; }, /demasiado largo/);
  reject(master => { master.labels.find(item => item.original === 'Option %s').text = 'Option %i'; }, /marcadores/);
  reject(master => { master.labels.find(item => item.original === 'Option %s').text = 'Aim %s %q'; }, /marcadores/);
  reject(master => { master.labels.find(item => item.original === '\x11 Open menu').text = 'Open menu'; }, /iconos/);
  reject(master => { master.labels.find(item => item.original.startsWith('/dev_')).text = 'changed'; }, /ruta/);
  reject(master => { master.labels.find(item => item.original === 'Shared tail').text = 'Other'; }, /compartidas/);
  reject(master => { master.image.data = Buffer.from('broken').toString('base64'); }, /imagen/);
  reject(master => { master.layout.status = 'moved'; }, /estructura/);
  reject(master => { master.instructions[0].assembly = 'not-an-instruction'; }, /Metadatos/);
  reject(master => { master.labels.pop(); }, /catalogo/);
  reject(master => { master.byteEdits = [{ offset: '0x100', expectedHex: '00000000', replacementHex: '60000001' }]; }, /originales/);
  const master = makeMaster(fixture(), 'SPRX', 'demo.sprx');
  master.labels.reverse(); master.instructions.reverse();
  master.labels.forEach(label => { label.catalogGroup = 'mi-grupo'; });
  assert.equal(buildPatch(master).edits.length, 0);
});

test('JSON patches reject corruption, mismatches and overlapping edits', () => {
  const bytes = fixture(), master = makeMaster(bytes, 'SPRX', 'demo.sprx');
  master.instructions[0].hex = '60000001';
  const patch = buildPatch(master);
  assert.throws(() => applyPatch(Buffer.from('wrong'), patch), /revision/);
  assert.throws(() => applyPatch(bytes, { ...patch, outputSha256: '0'.repeat(64) }), /resultado/);
  assert.throws(() => applyPatch(bytes, { ...patch, edits: [{ ...patch.edits[0], expectedHex: 'ff' }] }), /originales/);
  assert.throws(() => validatePatch({ ...patch, edits: [...patch.edits, ...patch.edits] }), /solapados/);
});

test('CLI export, compile, sign, repeat and source-patch chaining preserve input', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_master_test_'));
  function put(source, target) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(source, target); }
  function invoke(mode, selected = '', additions = {}, expectedStatus = 0) {
    const env = { ...process.env, MK_SCRIPT: path.join(root, 'MagicKey.cmd'), MK_OPERATION: mode, MK_SELECTED: selected,
      MK_INPUT: path.join(temp, 'input'), MK_OUTPUT: path.join(temp, 'output'), MK_CONFIG: path.join(temp, 'config'),
      MK_PATCHES: path.join(temp, 'patches'), TEMP: temp, TMP: temp, ...additions };
    delete env.MK_APPVER; delete env.MK_CAPFLAGS;
    const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-Command', '& $env:MK_SCRIPT $env:MK_OPERATION $env:MK_SELECTED; exit $LASTEXITCODE'], { encoding: 'utf8', env });
    assert.ifError(result.error); assert.equal(result.status, expectedStatus, result.stdout + result.stderr); return result.stdout + result.stderr;
  }
  function editCatalog(config) {
    const filename = path.join(config, fs.readdirSync(config).find(name => name.endsWith('.master.json')));
    const master = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const label = master.labels.find(item => item.editable && item.original === 'Aimbot');
    assert.ok(label, 'Aimbot label must have a checked reference');
    label.text = 'Apunta'; master.name = 'Etiquetas de prueba';
    fs.writeFileSync(filename, JSON.stringify(master));
    return { filename, patch: buildPatch(master) };
  }
  function verifySigned(file, expected) {
    const decoded = path.join(temp, 'check.prx');
    const result = spawnSync(path.join(root, 'engine/scetool.exe'), ['-d', file, decoded], { cwd: path.join(root, 'engine'), encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.equal(sha256(fs.readFileSync(decoded)), expected);
  }
  try {
    const original = path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx');
    const input = path.join(temp, 'input/MW3Eternal.sprx');
    put(original, input); const before = sha256(fs.readFileSync(input));
    invoke('export-json', original);
    const edited = editCatalog(path.join(temp, 'config'));
    const saved = sha256(fs.readFileSync(edited.filename));
    assert.match(invoke('export-json', input), /CONSERVADO/);
    assert.equal(sha256(fs.readFileSync(edited.filename)), saved);
    invoke('crear-json', edited.filename);
    invoke('aplicar-json');
    for (const platform of ['DEX', 'CEX', 'HEN']) verifySigned(path.join(temp, 'output', platform, 'MW3Eternal.sprx'), edited.patch.outputSha256);
    assert.equal(sha256(fs.readFileSync(input)), before);
    assert.ok(!fs.existsSync(input.replace('.sprx', '.prx')));
    put(path.join(temp, 'output/CEX/MW3Eternal.sprx'), input);
    assert.match(invoke('aplicar-json'), /YA PARCHEADO/);

    // Keep alternative revisions, using only our own temporary files.
    const bytePatch = path.join(temp, 'patches', fs.readdirSync(path.join(temp, 'patches')).find(name => name.endsWith('.json')));
    const savedPatch = path.join(temp, 'saved-patch.json');
    assert.ok(bytePatch.startsWith(temp + path.sep)); fs.renameSync(bytePatch, savedPatch);
    put(path.join(root, 'patches/estabilidad-2.0.patch'), path.join(temp, 'patches/estabilidad-2.0.patch'));
    put(path.join(root, 'patches/estabilidad-2.0.json'), path.join(temp, 'patches/estabilidad-2.0.json'));
    put(original, input); invoke('9');
    const configSource = path.join(temp, 'config-source');
    invoke('export-json', path.join(temp, 'output/CEX/MW3Eternal.sprx'), { MK_CONFIG: configSource });
    const editedSource = editCatalog(configSource);
    invoke('crear-json', editedSource.filename, { MK_CONFIG: configSource });
    put(savedPatch, bytePatch);
    invoke('9');
    verifySigned(path.join(temp, 'output/CEX/MW3Eternal.sprx'), editedSource.patch.outputSha256);
    put(path.join(temp, 'output/CEX/MW3Eternal.sprx'), input);
    assert.match(invoke('9'), /YA PARCHEADO/);
    put(savedPatch, path.join(temp, 'patches/duplicate.json'));
    assert.match(invoke('aplicar-json', '', {}, 1), /misma revision/);
  } finally {
    if (path.dirname(path.resolve(temp)) === path.resolve(os.tmpdir()) && path.basename(temp).startsWith('MagicKey_master_test_')) fs.rmSync(temp, { recursive: true, force: true });
  }
});
