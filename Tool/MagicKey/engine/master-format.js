'use strict';

const { createHash } = require('node:crypto');
const { dis } = require('./patch-sources/mw3-eternal/prx.js');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const hex = number => '0x' + number.toString(16);
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const hashPattern = /^[a-f0-9]{64}$/;
const MAX_INSTRUCTIONS = 262144;

function number(value, description) {
  if (typeof value !== 'string' || !/^0x[0-9a-f]+$/i.test(value)) throw new Error(description + ': se esperaba un offset hexadecimal.');
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error(description + ': offset fuera de rango.');
  return parsed;
}

function elfInfo(bytes) {
  if (bytes.length < 64 || bytes.subarray(0, 4).toString('hex') !== '7f454c46' || bytes[4] !== 2 || bytes[5] !== 2 || bytes.readUInt16BE(18) !== 21) {
    throw new Error('Se necesita un ELF/PRX PowerPC64 big-endian descifrado de PS3.');
  }
  const u64 = offset => {
    const value = Number(bytes.readBigUInt64BE(offset));
    if (!Number.isSafeInteger(value)) throw new Error('Campo ELF fuera del rango admitido.');
    return value;
  };
  const table = u64(32), count = bytes.readUInt16BE(56), stride = bytes.readUInt16BE(54);
  if (count > 1024 || stride < 56 || table + count * stride > bytes.length) throw new Error('Tabla de segmentos ELF invalida.');
  const segments = [];
  for (let index = 0; index < count; index++) {
    const at = table + index * stride;
    const segment = { index, type: bytes.readUInt32BE(at), flags: bytes.readUInt32BE(at + 4),
      offset: u64(at + 8), address: u64(at + 16), fileBytes: u64(at + 32), memoryBytes: u64(at + 40) };
    if (segment.offset + segment.fileBytes > bytes.length) throw new Error('Segmento fuera del archivo ELF.');
    segments.push(segment);
  }
  const loads = segments.filter(segment => segment.type === 1);
  if (!loads.length) throw new Error('ELF sin segmentos de carga.');
  const fileAt = address => {
    const segment = loads.find(item => address >= item.address && address < item.address + item.fileBytes);
    return segment ? segment.offset + address - segment.address : null;
  };
  const addressAt = offset => {
    const segment = loads.find(item => offset >= item.offset && offset < item.offset + item.fileBytes);
    return segment ? segment.address + offset - segment.offset : null;
  };
  const relocations = [];
  for (const segment of segments.filter(item => item.type === 0x700000a4)) {
    if (segment.fileBytes % 24) throw new Error('Tabla PRX de relocalizaciones incompleta.');
    for (let at = segment.offset; at < segment.offset + segment.fileBytes; at += 24) {
      const locationSegment = loads[bytes[at + 11]], valueIndex = bytes[at + 10];
      const valueSegment = loads[valueIndex];
      if (!locationSegment || (valueIndex !== 255 && !valueSegment)) throw new Error('Relocalizacion PRX con segmento invalido.');
      const address = locationSegment.address + u64(at);
      const target = (valueIndex === 255 ? 0 : valueSegment.address) + u64(at + 16);
      relocations.push({ offset: hex(at), site: hex(address), target: hex(target), type: bytes.readUInt32BE(at + 12) });
    }
  }
  return { segments, loads, fileAt, addressAt, relocations, entry: hex(u64(24)) };
}

function readString(bytes, at, end) {
  const zero = bytes.indexOf(0, at);
  if (zero < at + 2 || zero >= end || zero - at > 4096) return null;
  const raw = bytes.subarray(at, zero);
  const printable = [...raw].filter(byte => byte >= 32 && byte !== 127).length;
  if (printable / raw.length < 0.8 || !/[A-Za-z]/.test(raw.toString('latin1'))) return null;
  let encoding = 'utf8', text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(raw); }
  catch { encoding = 'latin1'; text = raw.toString('latin1'); }
  return { raw, zero, text, encoding };
}

function makeMaster(bytes, kind, filename) {
  if (!['EBOOT', 'SPRX'].includes(kind)) throw new Error('Destino JSON invalido.');
  const elf = elfInfo(bytes);
  const words = [], functions = new Set(), wordOffsets = new Set();
  let availableInstructions = 0;
  for (const segment of elf.loads.filter(item => item.flags & 1)) {
    availableInstructions += Math.floor(segment.fileBytes / 4);
    for (let displacement = 0; displacement + 4 <= segment.fileBytes; displacement += 4) {
      const offset = segment.offset + displacement, address = segment.address + displacement;
      if (wordOffsets.has(offset)) continue;
      wordOffsets.add(offset);
      const word = bytes.readUInt32BE(offset);
      if ((word >>> 26) === 18 && (word & 3) === 1) {
        let delta = word & 0x3fffffc; if (delta & 0x2000000) delta -= 0x4000000;
        const target = address + delta;
        if (elf.fileAt(target) !== null) functions.add(target);
      }
      if (words.length < MAX_INSTRUCTIONS) words.push({ offset: hex(offset), address: hex(address),
        originalHex: word.toString(16).padStart(8, '0'), hex: word.toString(16).padStart(8, '0'), assembly: dis(word, address) });
    }
  }
  const starts = [...functions].sort((a, b) => a - b);
  function containingFunction(address) {
    let low = 0, high = starts.length;
    while (low < high) { const mid = (low + high) >>> 1; if (starts[mid] <= address) low = mid + 1; else high = mid; }
    return low ? hex(starts[low - 1]) : null;
  }
  const candidates = new Map(), references = new Map(), protectedTargets = new Set();
  for (const relocation of elf.relocations) {
    const target = number(relocation.target, 'target'), offset = elf.fileAt(target);
    if (offset === null) continue;
    protectedTargets.add(offset);
    if (![1, 4, 6, 38].includes(relocation.type)) continue;
    if (!references.has(offset)) references.set(offset, []);
    references.get(offset).push({ site: relocation.site, type: relocation.type,
      function: containingFunction(number(relocation.site, 'site')), inference: 'nearest-call-target' });
    const segment = elf.loads.find(item => offset >= item.offset && offset < item.offset + item.fileBytes);
    const string = readString(bytes, offset, segment.offset + segment.fileBytes);
    if (string) candidates.set(offset, string);
  }
  // An inventory of possible strings supplements exact relocation targets.
  // Unreferenced runs remain read-only because they may be code or internal data.
  for (const segment of elf.loads) {
    const end = segment.offset + segment.fileBytes;
    for (let at = segment.offset; at < end;) {
      if (!bytes[at]) { at++; continue; }
      const zero = bytes.indexOf(0, at);
      if (zero < 0 || zero >= end) break;
      const string = readString(bytes, at, end);
      if (string && !candidates.has(at)) candidates.set(at, string);
      at = zero + 1;
    }
  }
  const boundaries = [...new Set([...candidates.keys(), ...protectedTargets])].sort((a, b) => a - b);
  const labels = [];
  for (const [offset, string] of [...candidates].sort((a, b) => a[0] - b[0])) {
    let low = 0, high = boundaries.length;
    while (low < high) { const mid = (low + high) >>> 1; if (boundaries[mid] <= offset) low = mid + 1; else high = mid; }
    const interior = low < boundaries.length && boundaries[low] <= string.zero;
    const segment = elf.loads.find(item => offset >= item.offset && offset < item.offset + item.fileBytes);
    let limit = string.zero + 1;
    while (limit < segment.offset + segment.fileBytes && limit - offset <= 4096 && bytes[limit] === 0 && !protectedTargets.has(limit) && !candidates.has(limit)) limit++;
    const refs = references.get(offset) || [];
    const internal = /^(?:\/dev_|https?:|%s\/|[A-Za-z]:[\\/])/.test(string.text);
    const editable = refs.length > 0 && !interior && !internal;
    labels.push({ id: 'string-' + offset.toString(16), offset: hex(offset), address: hex(elf.addressAt(offset)),
      encoding: string.encoding, capacityBytes: interior ? string.raw.length : limit - offset - 1,
      originalHex: string.raw.toString('hex'), original: string.text, text: string.text, editable,
      reason: interior ? 'referencias interiores compartidas' : internal ? 'ruta o dato interno' : refs.length ? 'cadena referenciada; revisar su uso' : 'cadena posible sin referencia comprobada',
      catalogGroup: refs[0]?.function || 'sin-clasificar', references: refs });
  }
  return { format: 'MagicKey-master-v1', kind, name: 'Edicion de ' + filename,
    help: { editable: ['labels[].text', 'labels[].catalogGroup (solo organiza el JSON)', 'instructions[].hex (avanzado)', 'byteEdits'],
      source: 'Imagen completa del ELF/PRX, no codigo fuente C/C++. assembly y metadatos son de consulta.',
      layout: 'El orden y los submenus se implementan en codigo. Reordenar este JSON no los cambia en PS3.',
      strings: 'Las referencias son aproximaciones; rutas, cadenas sin referencias y cadenas compartidas se conservan.' },
    source: { filename, sha256: sha256(bytes), bytes: bytes.length },
    image: { encoding: 'base64', data: bytes.toString('base64') },
    elf: { architecture: 'PowerPC64', endian: 'big', entry: elf.entry, segments: elf.segments, relocations: elf.relocations },
    disassembly: { wordsExported: words.length, wordsAvailable: availableInstructions, complete: words.length === availableInstructions,
      note: 'Vista lineal no reubicada; los segmentos ejecutables pueden contener datos. La imagen base64 siempre esta completa.' },
    layout: { status: 'compiled-unknown', editable: false },
    labels, instructions: words, byteEdits: [] };
}

function placeholders(text) {
  return text.match(/%(?:\d+\$)?[-+ #0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|ll|[hljztL])?[diuoxXfFeEgGaAcspn%]/g) || [];
}

function buttons(bytes) { return [...bytes].filter(byte => byte > 0 && byte < 32 && ![9, 10, 13].includes(byte)); }

function buildPatch(master) {
  if (!master || master.format !== 'MagicKey-master-v1' || !['EBOOT', 'SPRX'].includes(master.kind) ||
      master.image?.encoding !== 'base64' || typeof master.image.data !== 'string' || !hashPattern.test(master.source?.sha256 || '') ||
      typeof master.source.filename !== 'string' || /[\\/]/.test(master.source.filename) || typeof master.name !== 'string' || !master.name) {
    throw new Error('JSON maestro invalido.');
  }
  const base = Buffer.from(master.image.data, 'base64');
  if (sha256(base) !== master.source.sha256 || base.length !== master.source.bytes) throw new Error('La imagen o el hash de origen se han modificado.');
  const canonical = makeMaster(base, master.kind, master.source.filename);
  if (!same(master.elf, canonical.elf) || !same(master.layout, canonical.layout) || !same(master.disassembly, canonical.disassembly)) {
    throw new Error('Los metadatos ELF, layout y disassembly son de consulta. Los cambios de estructura requieren codigo.');
  }
  const output = Buffer.from(base), touched = new Map();
  function edit(offset, expected, replacement) {
    if (!expected.length || expected.length !== replacement.length || offset + expected.length > base.length || !base.subarray(offset, offset + expected.length).equals(expected)) {
      throw new Error('Bytes originales o longitud incompatibles en ' + hex(offset));
    }
    for (let index = 0; index < replacement.length; index++) {
      const at = offset + index;
      if (touched.has(at) && touched.get(at) !== replacement[index]) throw new Error('Ediciones solapadas en ' + hex(at));
      touched.set(at, replacement[index]); output[at] = replacement[index];
    }
  }
  if (!Array.isArray(master.labels) || master.labels.length !== canonical.labels.length) throw new Error('No se pueden agregar ni borrar entradas del catalogo.');
  const labels = new Map();
  for (const label of master.labels) {
    if (!label || labels.has(label.id)) throw new Error('Identificador de etiqueta duplicado o invalido.');
    labels.set(label.id, label);
  }
  for (const original of canonical.labels) {
    const label = labels.get(original.id);
    if (!label || ['offset', 'address', 'encoding', 'capacityBytes', 'originalHex', 'original', 'editable'].some(key => label[key] !== original[key])) throw new Error('Metadatos de etiqueta alterados: ' + original.id);
    if (label.text === original.text) continue;
    if (!original.editable) throw new Error(original.id + ': ' + original.reason);
    if (typeof label.text !== 'string' || label.text.includes('\0')) throw new Error('Texto invalido: ' + original.id);
    if (original.encoding === 'latin1' && [...label.text].some(char => char.codePointAt(0) > 255)) throw new Error('Caracter no representable en latin1: ' + original.id);
    const replacement = Buffer.from(label.text, original.encoding);
    if (replacement.length > original.capacityBytes) throw new Error(original.id + ': texto demasiado largo (' + replacement.length + ' > ' + original.capacityBytes + ' bytes).');
    if (!same(placeholders(label.text), placeholders(original.text)) ||
        (label.text.match(/%/g) || []).length !== (original.text.match(/%/g) || []).length) throw new Error(original.id + ': deben conservarse los marcadores de formato, como %s y %i.');
    if (!same(buttons(replacement), buttons(Buffer.from(original.originalHex, 'hex')))) throw new Error(original.id + ': deben conservarse los iconos de boton.');
    const length = Math.max(replacement.length, original.originalHex.length / 2) + 1;
    const bytes = Buffer.alloc(length); replacement.copy(bytes);
    const offset = number(original.offset, 'etiqueta'); edit(offset, base.subarray(offset, offset + length), bytes);
  }
  if (!Array.isArray(master.instructions) || master.instructions.length !== canonical.instructions.length) throw new Error('No se pueden agregar ni borrar palabras de instrucciones.');
  const instructions = new Map();
  for (const instruction of master.instructions) {
    if (!instruction || instructions.has(instruction.offset)) throw new Error('Offset de instruccion duplicado o invalido.');
    instructions.set(instruction.offset, instruction);
  }
  for (const original of canonical.instructions) {
    const instruction = instructions.get(original.offset);
    if (!instruction || instruction.address !== original.address || instruction.originalHex !== original.originalHex || instruction.assembly !== original.assembly) throw new Error('Metadatos de instruccion alterados: ' + original.offset);
    if (typeof instruction.hex !== 'string' || !/^[0-9a-f]{8}$/i.test(instruction.hex)) throw new Error('La instruccion debe tener 8 digitos hex: ' + original.offset);
    if (instruction.hex.toLowerCase() !== original.hex) edit(number(original.offset, 'instruccion'), Buffer.from(original.originalHex, 'hex'), Buffer.from(instruction.hex, 'hex'));
  }
  if (!Array.isArray(master.byteEdits)) throw new Error('byteEdits debe ser una lista.');
  for (const item of master.byteEdits) {
    if (!item || typeof item.expectedHex !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(item.expectedHex) ||
        typeof item.replacementHex !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(item.replacementHex)) throw new Error('Edicion hexadecimal invalida.');
    edit(number(item.offset, 'byteEdits'), Buffer.from(item.expectedHex, 'hex'), Buffer.from(item.replacementHex, 'hex'));
  }
  const edits = [];
  for (let at = 0; at < base.length; at++) {
    if (base[at] === output[at]) continue;
    const start = at;
    while (at + 1 < base.length && base[at + 1] !== output[at + 1]) at++;
    edits.push({ offset: hex(start), expectedHex: base.subarray(start, at + 1).toString('hex'), replacementHex: output.subarray(start, at + 1).toString('hex') });
  }
  return { format: 'MagicKey-bytepatch-v1', name: master.name, kind: master.kind,
    targetNames: [master.source.filename.replace(/\.[^.]+$/, '')], sourceSha256: master.source.sha256,
    outputSha256: sha256(output), fileBytes: base.length, edits };
}

function validatePatch(patch) {
  if (!patch || patch.format !== 'MagicKey-bytepatch-v1' || !['EBOOT', 'SPRX'].includes(patch.kind) ||
      typeof patch.name !== 'string' || !patch.name || !hashPattern.test(patch.sourceSha256 || '') || !hashPattern.test(patch.outputSha256 || '') ||
      !Array.isArray(patch.targetNames) || !patch.targetNames.length || !patch.targetNames.every(name => typeof name === 'string' && /^[^\\/:*?"<>|]+$/.test(name)) ||
      !Number.isSafeInteger(patch.fileBytes) || patch.fileBytes < 64 || !Array.isArray(patch.edits) || !patch.edits.length) throw new Error('Parche JSON invalido o sin cambios.');
  let end = 0;
  for (const edit of patch.edits) {
    if (!edit || typeof edit.expectedHex !== 'string' || !/^(?:[a-f0-9]{2})+$/.test(edit.expectedHex) ||
        typeof edit.replacementHex !== 'string' || !/^(?:[a-f0-9]{2})+$/.test(edit.replacementHex) || edit.expectedHex.length !== edit.replacementHex.length) throw new Error('Bloque de parche JSON invalido.');
    const offset = number(edit.offset, 'parche');
    if (offset < end || offset + edit.expectedHex.length / 2 > patch.fileBytes) throw new Error('Bloques del parche solapados o fuera del archivo.');
    end = offset + edit.expectedHex.length / 2;
  }
}

function applyPatch(bytes, patch) {
  validatePatch(patch);
  if (sha256(bytes) !== patch.sourceSha256 || bytes.length !== patch.fileBytes) throw new Error('El parche JSON no corresponde a esta revision.');
  const output = Buffer.from(bytes);
  for (const item of patch.edits) {
    const offset = number(item.offset, 'parche'), expected = Buffer.from(item.expectedHex, 'hex');
    if (!bytes.subarray(offset, offset + expected.length).equals(expected)) throw new Error('Bytes originales inesperados en ' + item.offset);
    Buffer.from(item.replacementHex, 'hex').copy(output, offset);
  }
  if (sha256(output) !== patch.outputSha256) throw new Error('El resultado del parche JSON no coincide con su SHA-256.');
  return output;
}

module.exports = { makeMaster, buildPatch, validatePatch, applyPatch, sha256 };
