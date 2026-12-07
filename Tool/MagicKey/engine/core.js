'use strict';

// MagicKey core: decrypt, sign, verify, invert and status for PS3 EBOOT/SPRX.
// MagicKey.cmd keeps the menu; apply-patches.js and master-json.js reuse this module.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const ENGINE = __dirname;
const PLATFORMS = ['DEX', 'CEX', 'HEN'];
// input/ is flat: the extension decides the kind; the signature decides the origin.
const KINDS = [
  { name: 'EBOOT', signed: '.BIN', editable: '.ELF' },
  { name: 'SPRX', signed: '.sprx', editable: '.prx' },
];
const IGNORED = new Set(['.gitkeep', 'desktop.ini']);
const APPVER_DEFAULT = '0001000000000000';
const RETAIL = ['--sce-type=SELF', '--compress-data=TRUE', '--key-revision=04',
  '--self-auth-id=1010000001000003', '--self-vendor-id=01000002', '--self-type=APP', '--self-add-shdrs=TRUE',
  '--self-ctrl-flags=4000000000000000000000000000000000000000000000000000000000000002'];

const paint = code => text => process.stdout.isTTY ? '\x1b[' + code + 'm' + text + '\x1b[0m' : String(text);
const c = { B: paint('1'), T: paint('96'), G: paint('92'), Y: paint('93'), E: paint('91'), D: paint('90'), O: paint('38;5;208') };
const platformColor = { DEX: c.O, CEX: c.G, HEN: c.Y };

const extensionOf = name => path.extname(name).toLowerCase();
const stemOf = name => path.basename(name, path.extname(name));

/** Kind of a file by extension; role limits it to 'signed' (.BIN/.sprx) or 'editable' (.ELF/.prx). */
function kindOf(name, role) {
  const extension = extensionOf(name);
  return KINDS.find(kind => (role !== 'editable' && kind.signed.toLowerCase() === extension) ||
    (role !== 'signed' && kind.editable.toLowerCase() === extension));
}

function files(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && !IGNORED.has(entry.name.toLowerCase())).map(entry => entry.name).sort();
}

/**
 * Reads the header. type: ELF | DEX (FSELF 8000) | RETAIL | UNKNOWN.
 * SELF app info is plain text: offset at 0x28, auth id at +0, app version at +0x10.
 */
function signature(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(0x30);
    const size = fs.readSync(fd, head, 0, head.length, 0);
    if (size >= 4 && head.readUInt32BE(0) === 0x7f454c46) return { type: 'ELF' };
    if (size < 0x30 || head.readUInt32BE(0) !== 0x53434500) return { type: 'UNKNOWN' };
    const revision = head.readUInt16BE(8);
    const result = { type: revision === 0x8000 ? 'DEX' : 'RETAIL', krev: revision.toString(16).padStart(4, '0') };
    const offset = head.readBigUInt64BE(0x28);
    const info = Buffer.alloc(0x18);
    if (offset >= 0x30n && offset < 0x10000n && fs.readSync(fd, info, 0, info.length, Number(offset)) === info.length) {
      result.authId = info.toString('hex', 0, 8);
      result.appVersion = info.toString('hex', 0x10, 0x18);
    }
    return result;
  } catch {
    return { type: 'UNKNOWN' };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** 0001000000000000 -> 01.00 ; 0100000000000000 -> 100.00 (same format as scetool). */
function formatVersion(hex) {
  const part = (start, end) => parseInt(hex.slice(start, end), 16).toString(16).toUpperCase().padStart(2, '0');
  return part(0, 4) + '.' + part(4, 8);
}

function settings() {
  const appver = process.env.MK_APPVER, capflags = process.env.MK_CAPFLAGS;
  if (appver && !/^[0-9a-f]{16}$/i.test(appver)) throw new Error('MK_APPVER debe tener 16 digitos hex, por ejemplo 0100000000000000.');
  if (capflags && !/^[0-9a-f]{64}$/i.test(capflags)) throw new Error('MK_CAPFLAGS debe tener 64 digitos hex.');
  return { appver: appver && appver.toLowerCase(), capflags };
}

/** App version of the signed original, if any; MK_APPVER wins; otherwise 01.00. */
function appVersionFor(reference, forced) {
  if (forced) return forced;
  const version = reference && fs.existsSync(reference) ? signature(reference).appVersion : undefined;
  return version && /^[0-9a-f]{16}$/.test(version) && !/^0+$/.test(version) ? version : APPVER_DEFAULT;
}

function tool(program, args) {
  // scetool reads data\keys from the current folder. Results are checked by file, not exit code.
  spawnSync(path.join(ENGINE, program), args, { cwd: ENGINE, stdio: 'ignore', windowsHide: true });
}

function decryptTo(source, sig, destination) {
  fs.rmSync(destination, { force: true });
  if (sig.type === 'ELF') fs.copyFileSync(source, destination);
  if (sig.type === 'DEX') tool('unfself.exe', [source, destination]);
  if (sig.type === 'RETAIL') tool('scetool.exe', ['-d', source, destination]);
  if (fs.existsSync(destination) && signature(destination).type === 'ELF') return true;
  fs.rmSync(destination, { force: true });
  return false;
}

/** Checks the signature type and that the output decrypts byte for byte to the source ELF/PRX. */
function verify(signed, elf, expected, temp) {
  const sig = signature(signed);
  if (sig.type !== expected) return false;
  const decoded = path.join(temp, 'verify.elf');
  return decryptTo(signed, sig, decoded) && fs.readFileSync(decoded).equals(fs.readFileSync(elf));
}

function signRetail(elf, target, appver, capflags) {
  fs.rmSync(target, { force: true });
  const args = [...RETAIL, '--self-app-version=' + appver];
  if (capflags) args.push('--self-cap-flags=' + capflags);
  tool('scetool.exe', [...args, '--encrypt', elf, target]);
}

function signDebug(elf, target) {
  fs.rmSync(target, { force: true });
  tool('make_fself.exe', ['-u', elf, target]);
}

function copyChecked(from, to) {
  fs.rmSync(to, { force: true });
  if (fs.existsSync(from)) fs.copyFileSync(from, to);
  return fs.existsSync(to) && fs.readFileSync(to).equals(fs.readFileSync(from));
}

/** CEX is signed and verified; HEN is the same file. */
function retailPair(elf, name, output, appver, options, temp) {
  const cex = path.join(output, 'CEX', name), hen = path.join(output, 'HEN', name);
  signRetail(elf, cex, appver, options.capflags);
  const okCex = verify(cex, elf, 'RETAIL', temp);
  const okHen = copyChecked(cex, hen) && okCex;
  const label = 'retail 0004 v' + formatVersion(appver);
  return { CEX: { file: cex, label, ok: okCex }, HEN: { file: hen, label, ok: okHen } };
}

function withTemp(callback) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_verify_'));
  try { return callback(directory); } finally { fs.rmSync(directory, { recursive: true, force: true }); }
}

function ensureOutput(output) {
  for (const platform of PLATFORMS) fs.mkdirSync(path.join(output, platform), { recursive: true });
}

function fail(stats, name, message) {
  stats.errors++;
  console.log('  ' + c.E('[ERROR]') + '  ' + name + '   ' + c.D(message));
}

function report(stats, results) {
  for (const platform of PLATFORMS.filter(item => results[item])) {
    const { file, label, ok } = results[platform];
    console.log('      ' + platformColor[platform](platform) + '   output\\' + platform + '\\' + path.basename(file) +
      '   ' + c.D('[' + label + ']') + '   ' + (ok ? c.G('verificado') : c.E('FALLO')));
  }
  console.log('');
  if (Object.values(results).every(item => item.ok)) stats.ok++; else stats.errors++;
}

/** [1] Every .BIN/.sprx of input -> .ELF/.prx next to it. Existing editables are kept unless overwrite. */
function decrypt(input, { overwrite = false } = {}) {
  const stats = { ok: 0, errors: 0, skipped: 0 };
  for (const name of files(input)) {
    const kind = kindOf(name, 'signed');
    if (!kind) continue;
    const source = path.join(input, name), editableName = stemOf(name) + kind.editable;
    const destination = path.join(input, editableName), sig = signature(source);
    if (sig.type === 'UNKNOWN') { fail(stats, name, 'no es un SELF ni un ELF valido'); continue; }
    if (fs.existsSync(destination) && !overwrite) {
      stats.skipped++;
      console.log('  ' + c.Y('[OMITIDO]') + ' ' + name + '   ' + c.D('se conserva tu ' + editableName));
      continue;
    }
    if (!decryptTo(source, sig, destination)) { fail(stats, name, 'no se pudo descifrar. Si es de PSN (NPDRM) usa TrueAncestor.'); continue; }
    stats.ok++;
    console.log('  ' + c.G('[OK]') + '     ' + name + '   ' + c.D('->') + '   ' + editableName + '   ' + c.D('[' + sig.type + ']'));
  }
  return stats;
}

/** [2] Every .ELF/.prx of input -> output/DEX, CEX and HEN, each one verified. */
function sign(input, output) {
  const options = settings();
  const stats = { ok: 0, errors: 0, skipped: 0 };
  ensureOutput(output);
  withTemp(temp => {
    for (const name of files(input)) {
      const kind = kindOf(name, 'editable');
      if (!kind) continue;
      const elf = path.join(input, name), signedName = stemOf(name) + kind.signed;
      if (signature(elf).type !== 'ELF') { fail(stats, name, 'no es un ELF/PRX descifrado. Usa antes la opcion [1].'); continue; }
      console.log('  ' + c.B(name));
      const appver = appVersionFor(path.join(input, signedName), options.appver);
      const results = retailPair(elf, signedName, output, appver, options, temp);
      const dex = path.join(output, 'DEX', signedName);
      if (kind.name === 'EBOOT') {
        signDebug(elf, dex);
        results.DEX = { file: dex, label: 'FSELF 8000', ok: verify(dex, elf, 'DEX', temp) };
      } else {
        // SPRX stay retail in DEX too: a debug SPRX only loads on DEX ([8] makes one on request).
        copyChecked(results.CEX.file, dex);
        results.DEX = { file: dex, label: results.CEX.label, ok: verify(dex, elf, 'RETAIL', temp) };
      }
      report(stats, results);
    }
  });
  return stats;
}

/** [8] Every signed .BIN/.sprx -> opposite signature. Uses the [1] editable when it exists. */
function invert(input, output) {
  const options = settings();
  const stats = { ok: 0, errors: 0, skipped: 0 };
  ensureOutput(output);
  withTemp(temp => {
    for (const name of files(input)) {
      const kind = kindOf(name, 'signed');
      if (!kind) continue;
      const source = path.join(input, name), sig = signature(source);
      if (sig.type === 'ELF') { fail(stats, name, 'no esta firmado (es un ELF). Para firmar editables usa la opcion [2].'); continue; }
      if (sig.type === 'UNKNOWN') { fail(stats, name, 'no es un SELF ni un ELF valido'); continue; }
      const editableName = stemOf(name) + kind.editable, signedName = stemOf(name) + kind.signed;
      let elf = path.join(input, editableName), origin = 'tu ' + editableName + ' (de la opcion 1)';
      if (fs.existsSync(elf)) {
        if (signature(elf).type !== 'ELF') { fail(stats, name, editableName + ' no es un ELF/PRX valido. Borralo o repite la opcion [1].'); continue; }
      } else {
        elf = path.join(temp, 'invert.elf');
        origin = 'descifrado del original';
        if (!decryptTo(source, sig, elf)) { fail(stats, name, 'no se pudo descifrar. Si es de PSN (NPDRM) usa TrueAncestor.'); continue; }
      }
      if (sig.type === 'RETAIL') {
        console.log('  ' + c.B(name) + '   ' + c.D('retail ' + sig.krev + ' -> debug 8000   origen: ' + origin));
        const dex = path.join(output, 'DEX', signedName);
        signDebug(elf, dex);
        report(stats, { DEX: { file: dex, label: 'FSELF 8000', ok: verify(dex, elf, 'DEX', temp) } });
      } else {
        console.log('  ' + c.B(name) + '   ' + c.D('debug 8000 -> retail 0004   origen: ' + origin));
        report(stats, retailPair(elf, signedName, output, appVersionFor(source, options.appver), options, temp));
      }
    }
  });
  return stats;
}

function describe(file, name) {
  const sig = signature(file);
  const version = sig.appVersion ? ' ' + c.D('v' + formatVersion(sig.appVersion)) : '';
  let text = c.E('desconocido');
  if (sig.type === 'DEX') text = c.O('FSELF debug 8000') + version;
  if (sig.type === 'RETAIL') text = c.G('retail ' + sig.krev) + version;
  if (sig.type === 'ELF') text = c.T('ELF editable');
  if (name !== undefined && !kindOf(name)) text += '   ' + c.Y('(extension no reconocida: no se procesa)');
  return text;
}

/** [4] Lists input and output with signature, app version and size. */
function status(input, output) {
  const show = (file, label, name) => console.log('    ' + label + '   ' + describe(file, name) + '   ' + c.D(fs.statSync(file).size + ' bytes'));
  console.log('  ' + c.B('input'));
  const inputs = files(input);
  for (const name of inputs) show(path.join(input, name), name, name);
  if (!inputs.length) console.log('    ' + c.D('(vacio)'));
  console.log('\n  ' + c.B('output'));
  let count = 0;
  for (const platform of PLATFORMS) for (const name of files(path.join(output, platform))) {
    show(path.join(output, platform, name), platform + '\\' + name);
    count++;
  }
  if (!count) console.log('    ' + c.D('(vacio)'));
}

function summary(stats, published) {
  if (stats.ok + stats.errors + stats.skipped === 0) {
    console.log('  ' + c.Y('Nada que procesar.') + ' Pon los .BIN / .ELF / .sprx / .prx directamente en input\\');
    return;
  }
  console.log('  Resultado:  ' + c.G(stats.ok + ' OK') + '   ' + c.E(stats.errors + ' con error') + '   ' + c.Y(stats.skipped + ' omitido(s)'));
  if (published && stats.ok) console.log('  ' + c.D('Siguiente paso: copia output\\<RAMA>\\ a Release\\<entrega>\\ con su LEEME.md'));
}

function main() {
  const [, , operation, input, output, ...flags] = process.argv;
  if (!operation || !input || !output) throw new Error('Usa MagicKey.cmd.');
  const inputDirectory = path.resolve(input), outputDirectory = path.resolve(output);
  if (operation === 'status') { status(inputDirectory, outputDirectory); return 0; }
  let stats;
  if (operation === 'decrypt') stats = decrypt(inputDirectory, { overwrite: flags.includes('--overwrite') });
  else if (operation === 'sign') stats = sign(inputDirectory, outputDirectory);
  else if (operation === 'invert') stats = invert(inputDirectory, outputDirectory);
  else throw new Error('Operacion desconocida: ' + operation);
  summary(stats, operation !== 'decrypt');
  return stats.errors ? 1 : 0;
}

module.exports = { PLATFORMS, KINDS, kindOf, files, signature, formatVersion, appVersionFor, decrypt, sign, invert, status };

if (require.main === module) {
  try { process.exitCode = main(); }
  catch (error) { console.error('\n  ' + c.E('[ERROR]') + ' ' + error.message); process.exitCode = 1; }
}
