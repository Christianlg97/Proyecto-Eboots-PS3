'use strict';

// [9] stages input in TEMP, patches the ELF/PRX and signs with core.js before publishing.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const core = require('./core.js');
const { PLATFORMS, KINDS, files } = core;

const sha256 = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const hashPattern = /^[a-f0-9]{64}$/i;
const kindNames = KINDS.map(kind => kind.name);
let work;

function inside(root, file) {
  const relative = path.relative(root, file);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

function run(program, args, options = {}) {
  const result = spawnSync(program, args, { stdio: 'inherit', ...options });
  if (result.error) throw new Error('No se pudo ejecutar ' + program + ': ' + result.error.message);
  if (result.status !== 0) throw new Error(program + ' termino con error (' + result.status + '). No se publica esta pasada en output.');
}

function decryptStaged(input) {
  if (core.decrypt(input).errors) throw new Error('No se pudo descifrar una entrada. No se publica esta pasada en output.');
}

function signStaged(input, output) {
  if (core.sign(input, output).errors) throw new Error('Fallo una firma o su verificacion. No se publica esta pasada en output.');
}

function loadPatches(root) {
  // patches/ is flat: every recipe and JSON patch declares its kind (EBOOT or SPRX).
  const directory = process.env.MK_PATCHES || path.join(root, 'patches');
  const names = files(directory);
  const patches = [];
  for (const filename of names.filter(name => path.extname(name).toLowerCase() === '.patch')) {
    const patchFile = path.join(directory, filename);
    const metadata = patchFile.slice(0, -6) + '.json';
    if (!fs.existsSync(metadata)) {
      throw new Error(filename + ': falta ' + path.basename(metadata) + '. Un diff de fuentes no se aplica directamente al ELF/PRX. Consulta patches/README.md.');
    }
    const recipe = JSON.parse(fs.readFileSync(metadata, 'utf8').replace(/^\uFEFF/, ''));
    if (recipe.format !== 'MagicKey-source-v1' || !kindNames.includes(recipe.kind) ||
        typeof recipe.name !== 'string' || !recipe.name ||
        !Array.isArray(recipe.inputSha256) || !recipe.inputSha256.length ||
        !recipe.inputSha256.every(hash => typeof hash === 'string' && hashPattern.test(hash)) ||
        typeof recipe.outputSha256 !== 'string' || !hashPattern.test(recipe.outputSha256) ||
        typeof recipe.source !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(recipe.source) ||
        typeof recipe.entry !== 'string' || !/^[a-zA-Z0-9_.-]+\.js$/.test(recipe.entry) ||
        !Array.isArray(recipe.targetNames) || !recipe.targetNames.every(name => typeof name === 'string')) {
      throw new Error(filename + ': receta invalida en ' + path.basename(metadata));
    }
    const source = path.join(root, 'engine', 'patch-sources', recipe.source);
    if (!fs.existsSync(path.join(source, recipe.entry))) throw new Error(filename + ': faltan las fuentes ' + recipe.source);
    if (recipe.baseFile && (typeof recipe.baseFile !== 'string' ||
        typeof recipe.baseSha256 !== 'string' || !hashPattern.test(recipe.baseSha256))) {
      throw new Error(filename + ': la reconstruccion necesita baseFile y baseSha256.');
    }
    patches.push({ ...recipe, patchFile, source,
      inputSha256: recipe.inputSha256.map(hash => hash.toLowerCase()),
      outputSha256: recipe.outputSha256.toLowerCase(),
      baseSha256: recipe.baseSha256?.toLowerCase(),
      targetNames: recipe.targetNames.map(name => name.toLowerCase()),
    });
  }
  for (const filename of names.filter(name => path.extname(name).toLowerCase() === '.json')) {
    const patchFile = path.join(directory, filename);
    if (fs.existsSync(patchFile.slice(0, -5) + '.patch')) continue;
    const recipe = JSON.parse(fs.readFileSync(patchFile, 'utf8').replace(/^\uFEFF/, ''));
    require('./master-format.js').validatePatch(recipe);
    patches.push({ ...recipe, patchFile, inputSha256: [recipe.sourceSha256], targetNames: recipe.targetNames.map(name => name.toLowerCase()) });
  }
  const jsonSources = new Set();
  for (const recipe of patches.filter(item => item.format === 'MagicKey-bytepatch-v1')) {
    const key = recipe.kind + '/' + recipe.inputSha256[0];
    if (jsonSources.has(key)) throw new Error('Dos parches JSON parten de la misma revision. Combina sus cambios en un solo maestro.');
    jsonSources.add(key);
  }
  if (!patches.length) throw new Error('No hay parches en patches/.');
  return patches;
}

function collectInputs(input) {
  // One folder: a name can only exist once per kind, so outputs never collide.
  const pairs = new Map();
  for (const filename of files(input)) {
    const kind = core.kindOf(filename);
    if (!kind) continue;
    const stem = path.basename(filename, path.extname(filename));
    const key = kind.name + '/' + stem.toLowerCase();
    const pair = pairs.get(key) || { kind, stem };
    const signed = path.extname(filename).toLowerCase() === kind.signed.toLowerCase();
    pair[signed ? 'original' : 'editable'] = path.join(input, filename);
    pairs.set(key, pair);
  }
  if (!pairs.size) throw new Error('No hay .BIN, .ELF, .sprx ni .prx en input.');
  return [...pairs.values()];
}

function prepareInput(records, directory) {
  fs.mkdirSync(directory, { recursive: true });
  for (const record of records) {
    if (record.original) fs.copyFileSync(record.original, path.join(directory, record.stem + record.kind.signed));
    record.file = path.join(directory, record.stem + record.kind.editable);
    if (record.editable) fs.copyFileSync(record.editable, record.file);
  }
}

function baseFor(root, recipe, currentFile, index) {
  if (!recipe.baseFile || sha256(currentFile) === recipe.baseSha256) return currentFile;
  // Only exact, declared input revisions can reach here (for example 1.7).
  const base = path.resolve(root, recipe.baseFile);
  if (!inside(path.resolve(root, '..', '..'), base) || !fs.existsSync(base)) {
    throw new Error(recipe.name + ': falta el binario original para reconstruir esta revision: ' + recipe.baseFile);
  }
  const kind = KINDS.find(item => item.name === recipe.kind);
  const input = path.join(work, 'base-' + index);
  fs.mkdirSync(input, { recursive: true });
  fs.copyFileSync(base, path.join(input, 'base' + kind.signed));
  decryptStaged(input);
  const editable = path.join(input, 'base' + kind.editable);
  if (sha256(editable) !== recipe.baseSha256) throw new Error(recipe.name + ': la base no coincide con el SHA-256 esperado.');
  console.log('  [BASE] ' + recipe.name + ': reconstruccion desde el original verificado.');
  return editable;
}

function applySourcePatch(root, recipe, inputFile, index) {
  const source = path.join(work, 'source-' + index);
  fs.cpSync(recipe.source, source, { recursive: true });
  // core.autocrlf may have converted both the source and the diff on checkout.
  // Normalize only the temporary text copies; never rewrite the installed files.
  function normalize(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) normalize(file);
      else if (entry.isFile() && /\.(js|json)$/i.test(entry.name)) {
        fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
      }
    }
  }
  normalize(source);
  const patchFile = path.join(work, 'source-' + index + '.patch');
  fs.writeFileSync(patchFile, fs.readFileSync(recipe.patchFile, 'utf8').replace(/\r\n/g, '\n'));
  // Never use the shared repository index, including inherited Git overrides.
  const env = { ...process.env };
  for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES']) delete env[key];
  run('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--check', '--', patchFile], { cwd: source, env });
  run('git.exe', ['-c', 'core.autocrlf=false', 'apply', '--', patchFile], { cwd: source, env });
  const base = baseFor(root, recipe, inputFile, index);
  const output = path.join(work, 'patched-' + index + '.elf');
  run(process.execPath, [path.join(source, recipe.entry), base, output], { cwd: source });
  if (!fs.existsSync(output) || sha256(output) !== recipe.outputSha256) {
    throw new Error(recipe.name + ': el resultado no coincide con el SHA-256 esperado.');
  }
  fs.copyFileSync(output, inputFile);
}

function main() {
  const [, , rootArgument, inputArgument, outputArgument, mode] = process.argv;
  if (!rootArgument || !inputArgument || !outputArgument) throw new Error('Usa MagicKey.cmd 9.');
  const root = path.resolve(rootArgument), input = path.resolve(inputArgument), output = path.resolve(outputArgument);
  if (inside(input, output) || inside(output, input)) throw new Error('input y output deben ser carpetas separadas.');
  const patches = loadPatches(root).filter(recipe => mode !== 'json-only' || recipe.format === 'MagicKey-bytepatch-v1');
  if (!patches.length) throw new Error('No hay parches JSON en patches/.');
  const records = collectInputs(input);
  if (patches.some(recipe => recipe.format === 'MagicKey-source-v1')) {
    const git = spawnSync('git.exe', ['--version'], { stdio: 'ignore' });
    if (git.error || git.status !== 0) throw new Error('Los parches de fuentes necesitan Git instalado y disponible en PATH.');
  }
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_patch_'));
  const stagedInput = path.join(work, 'input'), stagedOutput = path.join(work, 'output');
  prepareInput(records, stagedInput);
  console.log('  Trabajo temporal: input se conserva. Los editables existentes tienen prioridad.');
  decryptStaged(stagedInput);
  let patched = 0, already = 0, unchanged = 0, operation = 0;
  for (const record of records) {
    const display = record.kind.name + ' ' + path.basename(record.editable || record.original);
    let matched = false;
    for (const recipe of patches.filter(item => item.kind === record.kind.name)) {
      const hash = sha256(record.file);
      if (hash === recipe.outputSha256) {
        console.log('  [YA PARCHEADO] ' + display + ': ' + recipe.name);
        already++; matched = true;
      } else if (recipe.inputSha256.includes(hash)) {
        if (recipe.format === 'MagicKey-bytepatch-v1') {
          const result = require('./master-format.js').applyPatch(fs.readFileSync(record.file), recipe);
          fs.writeFileSync(record.file, result);
        } else applySourcePatch(root, recipe, record.file, operation++);
        console.log('  [PARCHE OK] ' + display + ': ' + recipe.name);
        patched++; matched = true;
      } else if (recipe.targetNames.includes(record.stem.toLowerCase())) {
        const knownJsonResult = recipe.format !== 'MagicKey-bytepatch-v1' && patches.some(item =>
          item.kind === record.kind.name && item.format === 'MagicKey-bytepatch-v1' && item.outputSha256 === hash);
        const otherJsonRevision = recipe.format === 'MagicKey-bytepatch-v1' && patches.some(item =>
          item !== recipe && item.kind === record.kind.name && item.format === 'MagicKey-bytepatch-v1' &&
          (item.inputSha256.includes(hash) || item.outputSha256 === hash));
        if (!knownJsonResult && !otherJsonRevision) throw new Error(display + ': revision incompatible con ' + recipe.name + '. SHA-256: ' + hash);
      }
    }
    if (!matched) {
      console.log('  [SIN PARCHE] ' + display + ': se conserva el ELF/PRX; solo se convierte la firma.');
      unchanged++;
    }
  }
  console.log('');
  signStaged(stagedInput, stagedOutput);
  // Publish only after every patch and all three signatures passed verification.
  for (const record of records) for (const platform of PLATFORMS) {
    const filename = record.stem + record.kind.signed;
    if (!fs.existsSync(path.join(stagedOutput, platform, filename))) throw new Error('Falta una salida verificada: ' + platform + '/' + filename);
  }
  for (const record of records) for (const platform of PLATFORMS) {
    const directory = path.join(output, platform);
    const filename = record.stem + record.kind.signed;
    fs.mkdirSync(directory, { recursive: true });
    fs.copyFileSync(path.join(stagedOutput, platform, filename), path.join(directory, filename));
  }
  console.log('  [OK] ' + patched + ' parcheados, ' + already + ' ya parcheados, ' + unchanged + ' sin parche.');
  console.log('  BIN/SPRX verificados en output/DEX, output/CEX y output/HEN.');
}

function cleanup() {
  // Only remove the unique directory created by this invocation, outside Drive.
  if (work && path.dirname(path.resolve(work)) === path.resolve(os.tmpdir()) && path.basename(work).startsWith('MagicKey_patch_')) {
    fs.rmSync(work, { recursive: true, force: true });
  }
  work = undefined;
}

function withWorkspace(callback) {
  if (work) throw new Error('Ya hay una operacion temporal en curso.');
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'MagicKey_patch_'));
  try { return callback(work); } finally { cleanup(); }
}

module.exports = { collectInputs, prepareInput, decryptStaged, withWorkspace };

if (require.main === module) {
  try { main(); }
  catch (error) { console.error('\n  [ERROR] ' + error.message); process.exitCode = 1; }
  finally { cleanup(); }
}
