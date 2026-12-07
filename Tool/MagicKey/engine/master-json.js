'use strict';

const fs = require('node:fs');
const path = require('node:path');
const runtime = require('./apply-patches.js');
const core = require('./core.js');
const { makeMaster, buildPatch, validatePatch } = require('./master-format.js');
// config/ and patches/ are flat: each master and patch declares its kind (EBOOT or SPRX).

function parse(file) { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
function stem(filename) { return filename.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9._-]/g, '_'); }

function recordsFor(input, selected) {
  if (!selected) return runtime.collectInputs(input);
  const file = path.resolve(process.env.MK_CALLER || process.cwd(), selected), extension = path.extname(file).toLowerCase();
  const kind = core.kindOf(file);
  if (!kind || !fs.statSync(file).isFile()) throw new Error('Selecciona un .BIN, .sprx, .ELF o .prx.');
  return [{ kind, stem: path.basename(file, path.extname(file)),
    [extension === kind.signed.toLowerCase() ? 'original' : 'editable']: file }];
}

function exportMasters(input, config, selected) {
  return runtime.withWorkspace(work => {
    const records = recordsFor(input, selected), staged = path.join(work, 'input');
    runtime.prepareInput(records, staged);
    runtime.decryptStaged(staged);
    fs.mkdirSync(config, { recursive: true });
    for (const record of records) {
      const master = makeMaster(fs.readFileSync(record.file), record.kind.name, record.stem + record.kind.signed);
      const destination = path.join(config, stem(master.source.filename) + '-' + master.source.sha256.slice(0, 12) + '.master.json');
      if (fs.existsSync(destination)) {
        console.log('  [CONSERVADO] Ya existe el maestro; no se sobrescriben tus ediciones: ' + destination);
        continue;
      }
      fs.writeFileSync(destination, JSON.stringify(master, null, 2) + '\n', { flag: 'wx' });
      console.log('  [JSON OK] ' + destination);
      console.log('    Imagen completa: ' + master.source.bytes + ' bytes; ' + master.instructions.length + ' palabras PowerPC; ' + master.labels.length + ' cadenas (' + master.labels.filter(label => label.editable).length + ' editables).');
      if (!master.disassembly.complete) console.log('    Vista de instrucciones limitada por tamano; todos los bytes estan en image.data y admiten byteEdits.');
    }
  });
}

function compileMasters(config, patches, selected) {
  const masters = selected ? [path.resolve(process.env.MK_CALLER || process.cwd(), selected)] :
    core.files(config).filter(name => name.endsWith('.master.json')).map(name => path.join(config, name));
  if (!masters.length) throw new Error('No hay maestros en config/. Exporta primero.');
  const planned = [], destinations = new Set();
  for (const filename of masters) {
    const master = parse(filename), patch = buildPatch(master);
    const destination = path.join(patches, stem(master.source.filename) + '-' + patch.sourceSha256.slice(0, 12) + '.json');
    if (!patch.edits.length) {
      if (fs.existsSync(destination)) throw new Error('El maestro ya no tiene cambios, pero existe un parche anterior: ' + destination + '. Revisalo antes de continuar.');
      console.log('  [SIN CAMBIOS] ' + filename); continue;
    }
    validatePatch(patch);
    if (destinations.has(destination.toLowerCase())) throw new Error('Dos maestros generan el mismo parche: ' + destination);
    destinations.add(destination.toLowerCase());
    if (fs.existsSync(destination)) {
      const previous = parse(destination);
      if (previous.format !== patch.format || previous.sourceSha256 !== patch.sourceSha256) throw new Error('No se sobrescribe un archivo ajeno: ' + destination);
    }
    planned.push({ patch, destination });
  }
  for (const { patch, destination } of planned) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, JSON.stringify(patch, null, 2) + '\n');
    console.log('  [PARCHE JSON OK] ' + destination + ' (' + patch.edits.length + ' bloques)');
  }
  console.log('  ' + planned.length + ' parches generados. Usa aplicar-json o [J] / [3] para firmar los resultados.');
}

function main() {
  const [, , mode, root, input, config, patches, selected] = process.argv;
  if (!root || !input || !config || !patches) throw new Error('Usa MagicKey.cmd export-json o crear-json.');
  if (mode === 'export') exportMasters(path.resolve(input), path.resolve(config), selected);
  else if (mode === 'build') compileMasters(path.resolve(config), path.resolve(patches), selected);
  else throw new Error('Operacion JSON desconocida.');
}

module.exports = { exportMasters, compileMasters };
if (require.main === module) {
  try { main(); }
  catch (error) { console.error('\n  [ERROR] ' + error.message); process.exitCode = 1; }
}
