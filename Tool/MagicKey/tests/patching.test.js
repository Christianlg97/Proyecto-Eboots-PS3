'use strict';

// Real decrypt/patch/sign/verify tests. All writes stay in a unique TEMP folder.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const repo = path.resolve(root, '..', '..');
const recipe = JSON.parse(fs.readFileSync(path.join(root, 'patches/estabilidad-2.3.json'), 'utf8'));
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function command(program, args, options = {}) {
  const result = spawnSync(program, args, { encoding: 'utf8', ...options });
  assert.ifError(result.error);
  return result;
}

function put(source, directory, relative) {
  const target = path.join(directory, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  return target;
}

test('patching pipeline and failure isolation', async t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_test_'));
  function invoke(directory, additions = {}) {
    const env = { ...process.env, MK_SCRIPT: path.join(root, 'MagicKey.cmd'),
      MK_INPUT: path.join(directory, 'input'), MK_OUTPUT: path.join(directory, 'output'),
      TEMP: temporary, TMP: temporary, ...additions };
    if (!Object.hasOwn(additions, 'MK_APPVER')) delete env.MK_APPVER;
    if (!Object.hasOwn(additions, 'MK_CAPFLAGS')) delete env.MK_CAPFLAGS;
    return command('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-Command', '& $env:MK_SCRIPT 9; exit $LASTEXITCODE'], { env });
  }
  function decode(signed, filename) {
    const editable = path.join(temporary, filename);
    const result = command(path.join(root, 'engine/scetool.exe'), ['-d', signed, editable], { cwd: path.join(root, 'engine') });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.ok(fs.existsSync(editable));
    return editable;
  }
  const signedBase = path.join(repo, 'COD_Mw3/Base 1 (Eternal)/SPRX/MW3Eternal.sprx');
  let patched, original;
  try {
    await t.test('all names, tags and decorated variants respect game limits', () => {
      const source = path.join(temporary, 'check-names');
      fs.cpSync(path.join(root, 'engine/patch-sources/mw3-eternal'), source, { recursive: true });
      for (const filename of fs.readdirSync(source).filter(name => name.endsWith('.js'))) {
        const file = path.join(source, filename);
        fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
      }
      const patchFile = path.join(temporary, 'check-names.patch');
      fs.writeFileSync(patchFile, fs.readFileSync(path.join(root, 'patches/estabilidad-2.3.patch'), 'utf8').replace(/\r\n/g, '\n'));
      const apply = command('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source });
      assert.equal(apply.status, 0, apply.stdout + apply.stderr);
      const texts = require(path.join(source, 'texts.js'));
      const allNames = [...texts.HARD.map(([, name]) => name), ...texts.NAMES];
      assert.equal(texts.HARD.length, 52);
      assert.equal(texts.NAMES.length, 201);
      assert.equal(new Set(allNames.map(name => name.toLowerCase())).size, allNames.length);
      assert.deepEqual(texts.AUTHORS, ['XxKnario97xX', 'xXFreshZx', 'Xx.-Gio-.xX']);
      for (const name of allNames) assert.match(name, /^[A-Za-z0-9_.-]{1,15}$/);
      for (const [tag] of texts.HARD) assert.match(tag, /^[A-Za-z0-9]{0,4}$/);
      assert.ok(allNames.some(name => /\d/.test(name)));
      assert.ok(allNames.some(name => name.includes('-')));
      assert.equal(texts.TPL.length, texts.TPLTAG.length);
      let variants = texts.HARD.length;
      for (const [index, template] of texts.TPL.entries()) {
        assert.match(texts.TPLTAG[index], /^[A-Za-z0-9]{0,4}$/);
        assert.equal(template.split('\x01').length, 2);
        for (const name of texts.NAMES) {
          const decorated = template.replace('\x01', name);
          const actual = decorated.length <= texts.MAX_NAME ? decorated : name;
          assert.match(actual, /^[A-Za-z0-9_.-]{1,15}$/);
          variants++;
        }
      }
      assert.equal(variants, 2464);
    });

    await t.test('signed EBOOT and SPRX: only SPRX changes payload; all branches verify', () => {
      const directory = path.join(temporary, 'signed');
      const eboot = put(path.join(repo, 'COD_Mw3/Base 1 (Eternal)/EBOOT/EBOOT.BIN'), directory, 'input/EBOOT.BIN');
      const sprx = put(signedBase, directory, 'input/MW3Eternal.sprx');
      const before = [digest(eboot), digest(sprx)];
      const result = invoke(directory);
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.match(result.stdout, /\[SIN PARCHE\] EBOOT/);
      assert.match(result.stdout, /\[PARCHE OK\] SPRX/);
      assert.deepEqual([digest(eboot), digest(sprx)], before);
      assert.ok(!fs.existsSync(eboot.replace(/\.BIN$/, '.ELF')));
      assert.ok(!fs.existsSync(sprx.replace(/\.sprx$/, '.prx')));
      original = decode(signedBase, 'original.prx');
      for (const platform of ['DEX', 'CEX', 'HEN']) {
        const signed = path.join(directory, 'output', platform, 'MW3Eternal.sprx');
        const bytes = fs.readFileSync(signed);
        assert.equal(bytes.subarray(8, 10).toString('hex'), '0004');
        patched = decode(signed, platform + '.prx');
        assert.equal(digest(patched), recipe.outputSha256);
        const info = command(path.join(root, 'engine/scetool.exe'), ['-i', signed], { cwd: path.join(root, 'engine') });
        assert.match(info.stdout, /Version\s+100\.00/);
        const ebootBytes = fs.readFileSync(path.join(directory, 'output', platform, 'EBOOT.BIN'));
        assert.equal(ebootBytes.subarray(8, 10).toString('hex'), platform === 'DEX' ? '8000' : '0004');
      }
      assert.equal(digest(path.join(directory, 'output/CEX/EBOOT.BIN')), digest(path.join(directory, 'output/HEN/EBOOT.BIN')));
      assert.equal(digest(path.join(directory, 'output/CEX/MW3Eternal.sprx')), digest(path.join(directory, 'output/HEN/MW3Eternal.sprx')));
    });

    await t.test('recipe accepts every earlier release and rebuilds from the base', () => {
      assert.deepEqual(recipe.inputSha256, [
        'b75555aa4743d639107b87b671a43dd85e809bfc1a73131ba99c4020251f9ac3',   // original Eternal
        'a5b3259f36339adc82c407de7bb328d0f23ffc6b2a5958ae356d46f420a1f602',   // 1.7
        '70c4f26ea51ac02912c4c83fbe63e9df7741518bd46b6e647b37f3f6cb3a8ac4',   // primera instantanea 1.8
        'c7e62628732bc2755e501e93e2fec0f68e5281af1910f899a8691d1f2b9d335e',   // 1.8
        '5d232064ea4c8cb91ffe7df12a33ebc8b05dd26998a298d261109ca1e11548a5',   // 1.8 sin Direccion IP
        'aebf66fdee3870c0c0bd556ee92030191c7abad51058dc206b5c8532f90ca5da',   // 1.9
        '5edeca0fad6f94237319e47da553cec9048f52395e107f9b1e779220c3062966',   // 2.2 (release anterior)
      ]);
      assert.equal(recipe.baseSha256, recipe.inputSha256[0]);
      assert.ok(fs.existsSync(path.resolve(root, recipe.baseFile)));
    });

    await t.test('exact release 1.7 upgrades through the verified original base', () => {
      const directory = path.join(temporary, 'upgrade');
      const legacy = path.join(temporary, 'legacy-1.7.prx');
      const generate = command(process.execPath, [path.join(root, 'engine/patch-sources/mw3-eternal/patch_mw3_v6.js'), original, legacy]);
      assert.equal(generate.status, 0, generate.stdout + generate.stderr);
      put(legacy, directory, 'input/MW3Eternal.prx');
      const result = invoke(directory);
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.match(result.stdout, /\[BASE\]/);
      assert.equal(digest(decode(path.join(directory, 'output/CEX/MW3Eternal.sprx'), 'upgrade.prx')), recipe.outputSha256);
    });

    await t.test('existing editable wins; repeated patch is detected; standalone ELF is signed', () => {
      const directory = path.join(temporary, 'editable');
      put(signedBase, directory, 'input/MW3Eternal.sprx');
      const editable = put(patched, directory, 'input/MW3Eternal.prx');
      const decodedEboot = path.join(temporary, 'standalone.ELF');
      const decodeResult = command(path.join(root, 'engine/unfself.exe'), [path.join(repo, 'COD_Mw3/Base 1 (Eternal)/EBOOT/EBOOT.BIN'), decodedEboot]);
      assert.equal(decodeResult.status, 0);
      put(decodedEboot, directory, 'input/standalone.elf');
      const result = invoke(directory);
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.match(result.stdout, /\[YA PARCHEADO\]/);
      assert.equal(digest(editable), recipe.outputSha256);
      assert.ok(fs.existsSync(path.join(directory, 'output/DEX/standalone.BIN')));
    });

    await t.test('standalone original PRX is patched without a signed counterpart', () => {
      const directory = path.join(temporary, 'prx');
      put(original, directory, 'input/renamed.prx');
      const result = invoke(directory);
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(digest(decode(path.join(directory, 'output/HEN/renamed.sprx'), 'raw-result.prx')), recipe.outputSha256);
    });

    await t.test('CRLF checkout of source and diff still applies without rewriting installed files', () => {
      const clone = path.join(temporary, 'crlf-clone');
      fs.mkdirSync(clone);
      fs.copyFileSync(path.join(root, 'MagicKey.cmd'), path.join(clone, 'MagicKey.cmd'));
      fs.cpSync(path.join(root, 'engine'), path.join(clone, 'engine'), { recursive: true });
      fs.cpSync(path.join(root, 'patches'), path.join(clone, 'patches'), { recursive: true });
      const textFiles = fs.readdirSync(path.join(clone, 'engine/patch-sources/mw3-eternal'))
        .filter(name => name.endsWith('.js')).map(name => path.join(clone, 'engine/patch-sources/mw3-eternal', name));
      textFiles.push(path.join(clone, 'patches/estabilidad-2.3.patch'));
      for (const file of textFiles) fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r?\n/g, '\r\n'));
      const before = textFiles.map(digest);
      const directory = path.join(temporary, 'crlf-input');
      put(original, directory, 'input/MW3Eternal.prx');
      const result = invoke(directory, { MK_SCRIPT: path.join(clone, 'MagicKey.cmd') });
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.deepEqual(textFiles.map(digest), before);
      assert.equal(digest(decode(path.join(directory, 'output/HEN/MW3Eternal.sprx'), 'crlf-result.prx')), recipe.outputSha256);
    });

    await t.test('incompatible revision preserves input and previous output', () => {
      const directory = path.join(temporary, 'incompatible');
      const editable = put(original, directory, 'input/MW3Eternal.prx');
      const bytes = fs.readFileSync(editable); bytes[bytes.length - 1] ^= 1; fs.writeFileSync(editable, bytes);
      const sentinel = put(signedBase, directory, 'output/CEX/MW3Eternal.sprx');
      const before = [digest(editable), digest(sentinel)];
      const result = invoke(directory);
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stderr, /revision incompatible/);
      assert.deepEqual([digest(editable), digest(sentinel)], before);
      assert.ok(!fs.existsSync(path.join(directory, 'output/HEN/MW3Eternal.sprx')));
    });

    await t.test('decryption and signing failures return errors without publishing', () => {
      const invalid = path.join(temporary, 'bad-self');
      const bad = path.join(invalid, 'input/broken.sprx');
      fs.mkdirSync(path.dirname(bad), { recursive: true }); fs.writeFileSync(bad, 'not a SELF');
      assert.equal(invoke(invalid).status, 1);
      assert.equal(fs.readdirSync(path.join(invalid, 'output/CEX')).length, 0);
      const directory = path.join(temporary, 'sign-failure');
      put(patched, directory, 'input/MW3Eternal.prx');
      // An invalid signing setting stops the signing step after patching; nothing is published.
      const result = invoke(directory, { MK_APPVER: '0001000000000000 --magickey-test-invalid-option' });
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stderr, /MK_APPVER debe tener 16 digitos hex/);
      assert.match(result.stdout, /\[PARCHE OK\]|\[YA PARCHEADO\]/);
      assert.equal(fs.readdirSync(path.join(directory, 'output/CEX')).length, 0);
    });

    await t.test('old input subfolders are ignored with a warning; a source diff without a recipe fails early', () => {
      const directory = path.join(temporary, 'legacy-layout');
      put(original, directory, 'input/SPRX/DEX/MW3Eternal.prx');
      const legacy = invoke(directory);
      assert.equal(legacy.status, 1);
      assert.match(legacy.stdout, /input\\SPRX\\ es de la estructura anterior/);
      assert.match(legacy.stderr, /No hay \.BIN, \.ELF, \.sprx ni \.prx en input/);
      const badRoot = path.join(temporary, 'bad-recipe');
      put(path.join(root, 'patches/estabilidad-2.3.patch'), badRoot, 'patches/missing.patch');
      const result = command(process.execPath, [path.join(root, 'engine/apply-patches.js'), badRoot, path.join(directory, 'input'), path.join(directory, 'output')]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /falta missing\.json/);
    });
  } finally {
    if (path.dirname(path.resolve(temporary)) === path.resolve(os.tmpdir()) && path.basename(temporary).startsWith('MagicKey_test_')) {
      fs.rmSync(temporary, { recursive: true, force: true });
    }
  }
});
