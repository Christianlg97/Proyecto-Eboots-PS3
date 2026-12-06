// MW3 Eternal PRX patch v4 (xXKinKModZx 1.5)
//  1) crea /dev_hdd0/tmp/Eternal_Engine[/MW3] antes de guardar / listar perfiles
//  2) recuerda el ultimo perfil guardado/cargado en autoload.txt
//  3) autoload tolerante (BOM, espacios, comillas, sin .bin) + log de diagnostico
//  4) traduccion al espanol + renombrado a xXKinKModZx (in place, sin mover cadenas)
//  5) diccionario de nombres nuevo para "Nombre al azar"
//  6) opcion "Perfil Aleatorio": nombre + prestigio + nivel aleatorios
//  v4:
//  7) generador de nombres propio: 40 nombres fijos + diccionario con adornos
//     (xX..Xx, _.-..-., ..66, [Kink]..) elegidos al azar con xorshift64
//  8) indicador de version en la cabecera y en la marca de agua
//  9) traduccion de las cadenas con iconos de boton (barra de guia inferior)
//  v5 (1.6):
// 10) el autoload se mueve del hilo de render al hilo "Async Scheduler":
//     abrir y leer archivos bloqueaba el render justo al entrar en partida
// 11) opcion "Mejorar rendimiento": aplica de golpe Estabilizar FPS + Sin niebla
//     + Sin efectos especiales
// 12) creditos: solo los autores actuales (el resto de la lista se corta)
const fs = require('fs');
const X = require('./prx.js');
const T = require('./texts.js');
const [, , inPath, outPath] = process.argv;
const P = X.load(inPath); X.addBlTargets(P);
const orig = P.f;
let errors = 0;
const chk = (c, m) => { if (!c) { console.error('CHECK FAILED: ' + m); errors++; } };

// ---------------- direcciones conocidas
const STUB = {
  open: 0x5f274, read: 0x5f234, write: 0x5f354, close: 0x5f1f4, mkdir: 0x5f314, opendir: 0x5f214,
  time: 0x5f574,   // sys_time_get_system_time (hilo "Async Scheduler")
};
// --- rendimiento: las tres opciones del menu que de verdad suben FPS
const BIND = 0x6200, SETTINGS = 0x8d748, SUBTITLE = 0x5bf0;
const PERF = [[688, 0x38a90], [905, 0x20910], [907, 0x2098c]];  // [campo, callback]
// --- creditos: se corta la lista tras el tercer autor.
// El salto NO puede ir en 0x44c40 (ese "lis r4,0x6" lleva relocalizacion y el
// cargador le reescribiria la mitad baja); va en el "ori r3,r31,0" siguiente.
const CRED_CUT = 0x44c44, CRED_END = 0x44ccc;
const WRITEFILE = 0x4a09c, READFILE = 0x49fc4, LOADCFG = 0x434c4, GETOPD = 0x49b54, FRAMEFN = 0x22af8;
const ADDOPT = 0x5e7c, SETCB = 0x5eac, ADDSUB = 0x7efc, WRITEMEM = 0x4a1f4;
const RANDNAME = 0x32a3c, RANDPREST = 0x32c94, DICT = 0x20b04, DICT_N = 203;
const SETNAME = 0x20a08;                       // pone el nombre (userinfo o buffer local)
const P_INGAME = 0x64f04, P_VA = 0x64ea4, P_CBUF = 0x64ea8;   // punteros a funciones del EBOOT
const DVAR_FINDVAR = 0x2904c4, XP_ADDR = 0x1c1926c;
const NAMEPTR = 0x85e78;
const SITES = [
  [0x22f54, STUB.opendir, 'w_list'],
  [0x433e0, WRITEFILE, 'w_save'],
  [0x437e4, WRITEFILE, 'w_save'],
  [0x43548, READFILE, 'w_load'],
  [0x2802c, FRAMEFN, 'w_frame'],
  [0x37890, ADDSUB, 'w_addopt'],
  [0x32a74, DICT, 'getname'],
  [0x32a7c, SETNAME, 'w_setname'],
  [0x31464, SUBTITLE, 'w_perfopt'],
];
const CAVE = 0x1c000, CAVE_END = 0x1d980;

for (const [k, v] of Object.entries(STUB)) {
  const want = k === 'time' ? 'sys_time_get_system_time' : 'cellfs' + k;
  chk(P.stubs[v] && P.stubs[v].name.toLowerCase() === want, 'stub ' + k);
}
const blw = (from, to) => (0x48000001 | ((to - from) & 0x3fffffc)) >>> 0;
for (const [site, tgt] of SITES) chk(P.r32(site) === blw(site, tgt), 'site ' + site.toString(16));
const TOFF = P.text.off - P.text.vaddr;
for (let a = 0xd980; a < CAVE_END; a += 4) chk(orig.readUInt32BE(a + TOFF) === 0, 'cave not zero @' + a.toString(16));
for (const r of P.relocs) {
  chk(!(r.raddr >= 0xd980 && r.raddr < CAVE_END) && !(r.rdata >= 0xd980 && r.rdata < CAVE_END), 'reloc in cave');
  for (const [site] of SITES) chk((r.raddr & ~3) !== site, 'reloc on site');
}

const phoff = Number(orig.readBigUInt64BE(32));
const dataPh = phoff + 56, relPh = phoff + 112;
const dataVaddr = Number(orig.readBigUInt64BE(dataPh + 16));
const dataMemsz = Number(orig.readBigUInt64BE(dataPh + 40));
chk(dataVaddr === 0x64c80 && dataMemsz === 0x29078, 'data phdr');
const BSS = dataVaddr + dataMemsz;        // 0x8dcf8
const FLAG = BSS, OPD = BSS + 8, TRIES = BSS + 16;          // flag + OPD {func,toc}
const SEED = BSS + 24, BUF = BSS + 32, BUF_MAX = 80;        // semilla xorshift + nombre generado
const PERFOPD = BSS + 112, PERFBYTE = BSS + 120;            // OPD y variable de "Mejorar rendimiento"
const TAGPTR = BSS + 128;                                   // insignia de clan del nombre elegido
const SETTLE = BSS + 136;                                   // margen de fotogramas antes de autocargar
const BSS_ADD = 0x90;

// ---------------- ensamblador
const out = []; const labels = {}; const fix = []; const newRelocs = [];
let pc = CAVE;
const L = n => { labels[n] = pc; };
const W = w => { out.push([pc, w >>> 0]); pc += 4; };
const rr = (o, a, b, c) => (o | (a << 21) | (b << 16) | (c & 0xffff)) >>> 0;
const I = {
  stdu: (s, d) => W((0xf8000001 | (s << 21) | (1 << 16) | (d & 0xfffc)) >>> 0),
  std: (s, d) => W((0xf8000000 | (s << 21) | (1 << 16) | (d & 0xfffc)) >>> 0),
  ld: (t, d) => W((0xe8000000 | (t << 21) | (1 << 16) | (d & 0xfffc)) >>> 0),
  lwz: (t, d, a) => W(rr(0x80000000, t, a, d)), stw: (s, d, a) => W(rr(0x90000000, s, a, d)),
  lbz: (t, d, a) => W(rr(0x88000000, t, a, d)), stb: (s, d, a) => W(rr(0x98000000, s, a, d)),
  lbzx: (t, a, b) => W((0x7c0000ae | (t << 21) | (a << 16) | (b << 11)) >>> 0),
  addi: (t, a, v) => { if (a === 0) throw new Error("addi con rA=0 (seria li)"); W(rr(0x38000000, t, a, v)); }, li: (t, v) => W(rr(0x38000000, t, 0, v)),
  lis: (t, v) => W(rr(0x3c000000, t, 0, v)), ori: (a, s, v) => W(rr(0x60000000, s, a, v)),
  mr: (a, s) => W((0x7c000378 | (s << 21) | (a << 16) | (s << 11)) >>> 0),
  add: (t, a, b) => W((0x7c000214 | (t << 21) | (a << 16) | (b << 11)) >>> 0),
  srwi: (a, s, n) => W((0x54000000 | (s << 21) | (a << 16) | ((32 - n) << 11) | (n << 6) | (31 << 1)) >>> 0),
  rldicl: (a, s, sh, mb) => W((0x78000000 | (s << 21) | (a << 16) | ((sh & 31) << 11) | ((sh >> 5) << 1) | (((mb & 31) << 6) | ((mb >> 5) << 5))) >>> 0),
  extsw: (a, s) => W((0x7c0007b4 | (s << 21) | (a << 16)) >>> 0),
  cmpwi: (a, v) => W(rr(0x2c000000, 0, a, v)), cmplwi: (a, v) => W(rr(0x28000000, 0, a, v)),
  cmpw: (a, b) => W((0x7c000000 | (a << 16) | (b << 11)) >>> 0),
  cmplw: (a, b) => W((0x7c000040 | (a << 16) | (b << 11)) >>> 0),
  cmpld: (a, b) => W((0x7c200040 | (a << 16) | (b << 11)) >>> 0),
  // formas generales (base en cualquier registro)
  ldg: (t, d, a) => W((0xe8000000 | (t << 21) | (a << 16) | (d & 0xfffc)) >>> 0),
  stdg: (s, d, a) => W((0xf8000000 | (s << 21) | (a << 16) | (d & 0xfffc)) >>> 0),
  rldicr: (a, s, sh, me) => W((0x78000004 | (s << 21) | (a << 16) | ((sh & 31) << 11) | ((sh >> 5) << 1) | (((me & 31) << 6) | ((me >> 5) << 5))) >>> 0),
  xorr: (a, s, b) => W((0x7c000278 | (s << 21) | (a << 16) | (b << 11)) >>> 0),
  cmpdi: (a, v) => W(rr(0x2c200000, 0, a, v)),
  divwu: (t, a, b) => W((0x7c000396 | (t << 21) | (a << 16) | (b << 11)) >>> 0),
  mullw: (t, a, b) => W((0x7c0001d6 | (t << 21) | (a << 16) | (b << 11)) >>> 0),
  subf: (t, a, b) => W((0x7c000050 | (t << 21) | (a << 16) | (b << 11)) >>> 0),
  mflr: t => W((0x7c0802a6 | (t << 21)) >>> 0), mtlr0: () => W(0x7c0803a6),
  mtctr: s => W((0x7c0903a6 | (s << 21)) >>> 0), bctrl: () => W(0x4e800421),
  mftb: t => W((0x7c6c42e6 & ~(31 << 21)) | (t << 21)), blr: () => W(0x4e800020),
};
const BR = (base, tgt) => { fix.push([pc, base, tgt]); W(base); };
const b = t => BR(0x48000000, t), bl = t => BR(0x48000001, t);
const beq = t => BR(0x41820000, t), bne = t => BR(0x40820000, t), blt = t => BR(0x41800000, t);
const bgt = t => BR(0x41810000, t), ble = t => BR(0x40810000, t), bge = t => BR(0x40800000, t);
// atajos: desplazamientos de 64 bits
I.sldi = (a, s, n) => I.rldicr(a, s, n, 63 - n);
I.srdi = (a, s, n) => I.rldicl(a, s, (64 - n) & 63, n);
// llamada con salvaguarda del TOC (el slot +40 del marco propio es el que usan los stubs)
const callf = t => { I.std(2, 40); bl(t); I.ld(2, 40); };
const laData = (t, addr) => {
  newRelocs.push({ off: pc + 2, type: 6, ptr: addr - dataVaddr }); I.lis(t, ((addr + 0x8000) >>> 16) & 0xffff);
  newRelocs.push({ off: pc + 2, type: 4, ptr: addr - dataVaddr }); I.addi(t, t, addr & 0xffff);
};
const laBase = t => { W(0x48000005); const here = pc; I.mflr(t); fix.push([pc, 'base', here]); I.addi(t, t, 0); };
const laStr = (t, base, name) => { fix.push([pc, 'str', name]); I.addi(t, base, 0); };
// llamada a funcion del juego via OPD en r30: r3 = argumento
const callOpd = () => { I.std(2, 40); I.lwz(0, 0, 30); I.lwz(2, 4, 30); I.mtctr(0); I.bctrl(); I.ld(2, 40); };

// ---- ensure_dirs()
L('ensure');
I.stdu(1, -128); I.mflr(0); I.std(0, 144); I.std(31, 120);
laBase(31);
for (const s of ['DIR1', 'DIR2']) { laStr(3, 31, s); I.li(4, 0x1ff); bl(STUB.mkdir); I.ld(2, 40); }
I.ld(31, 120); I.ld(0, 144); I.mtlr0(); I.addi(1, 1, 128); I.blr();

// ---- remember(std::string* ruta): guarda el nombre base en autoload.txt
L('remember');
I.stdu(1, -160); I.mflr(0); I.std(0, 176); I.std(30, 136); I.std(31, 144);
I.lwz(4, 24, 3); I.cmplwi(4, 16); blt('rm_inline');
I.lwz(30, 4, 3); b('rm_got');
L('rm_inline'); I.addi(30, 3, 4);
L('rm_got'); I.addi(30, 30, 33);
laBase(31);
laStr(3, 31, 'AUTO'); I.li(4, 0x241); I.addi(5, 1, 112); I.li(6, 0); I.li(7, 0);
bl(STUB.open); I.ld(2, 40);
I.cmpwi(3, 0); bne('rm_out');
I.mr(4, 30); I.li(5, 0);
L('rm_len'); I.lbzx(0, 4, 5); I.cmpwi(0, 0); beq('rm_lend'); I.addi(5, 5, 1); b('rm_len');
L('rm_lend'); I.lwz(3, 112, 1); I.extsw(3, 3); I.addi(6, 1, 120); bl(STUB.write); I.ld(2, 40);
I.lwz(3, 112, 1); I.extsw(3, 3); bl(STUB.close); I.ld(2, 40);
L('rm_out'); I.ld(30, 136); I.ld(31, 144); I.ld(0, 176); I.mtlr0(); I.addi(1, 1, 160); I.blr();

// ---- w_save / w_load
for (const [name, target, ensure] of [['w_save', WRITEFILE, true], ['w_load', READFILE, false]]) {
  L(name);
  I.stdu(1, -160); I.mflr(0); I.std(0, 176); I.std(3, 112); I.std(4, 120); I.std(5, 128);
  if (ensure) { bl('ensure'); I.ld(3, 112); I.ld(4, 120); I.ld(5, 128); }
  bl(target); I.std(3, 136);
  I.cmpwi(3, 0); beq(name + '_ret');
  I.ld(3, 112); bl('remember');
  L(name + '_ret'); I.ld(3, 136); I.ld(0, 176); I.mtlr0(); I.addi(1, 1, 160); I.blr();
}

// ---- w_list
L('w_list');
I.stdu(1, -144); I.mflr(0); I.std(0, 160); I.std(3, 112); I.std(4, 120); I.std(5, 128);
bl('ensure'); I.ld(3, 112); I.ld(4, 120); I.ld(5, 128); I.ld(0, 160); I.mtlr0(); I.addi(1, 1, 144);
b(STUB.opendir);

// ---- logline(r3 = mensaje, r29 = nombre o 0): escribe una linea en autoload_log.txt
// marco 0x90; fd en +112 (dentro del marco de 144)
L('logline');
I.stdu(1, -144); I.mflr(0); I.std(0, 160); I.std(28, 112); I.std(30, 120); I.std(31, 128);
I.std(29, 136);                          // r29 (el nombre) se usa dentro: hay que devolverlo
I.mr(30, 3); laBase(31);
laStr(3, 31, 'ALOG'); I.li(4, 0x241); I.addi(5, 1, 96); I.li(6, 0); I.li(7, 0);
bl(STUB.open); I.ld(2, 40);
I.cmpwi(3, 0); bne('lg_out');
I.mr(28, 30);                           // primero el mensaje
L('lg_wr');
I.li(5, 0);
L('lg_len'); I.lbzx(0, 28, 5); I.cmpwi(0, 0); beq('lg_lend'); I.addi(5, 5, 1); b('lg_len');
L('lg_lend'); I.cmpwi(5, 0); beq('lg_next');
I.lwz(3, 96, 1); I.extsw(3, 3); I.mr(4, 28); I.addi(6, 1, 104);
bl(STUB.write); I.ld(2, 40);
L('lg_next');
I.cmpwi(29, 0); beq('lg_nl');            // luego el nombre, si hay
I.mr(28, 29); I.li(29, 0); b('lg_wr');
L('lg_nl');
laStr(4, 31, 'NL'); I.lwz(3, 96, 1); I.extsw(3, 3); I.li(5, 1); I.addi(6, 1, 104);
bl(STUB.write); I.ld(2, 40);
I.lwz(3, 96, 1); I.extsw(3, 3); bl(STUB.close); I.ld(2, 40);
L('lg_out'); I.ld(28, 112); I.ld(29, 136); I.ld(30, 120); I.ld(31, 128); I.ld(0, 160); I.mtlr0(); I.addi(1, 1, 144); I.blr();

// ---- w_frame: autoload una sola vez y luego salta a la funcion original.
// Va en el callback de fotograma del MENU (0x2802c), igual que la 1.0 que
// convivia con RCE.  NO va en el hilo "Async Scheduler": ahi corren las
// protecciones anti-RCE y meter la carga de perfil (E/S + LOADCFG) en ese
// hilo justo al entrar en partida colgaba la consola (fallo de la 1.6).
// Ademas, aunque los dvars ya existan, se espera un margen de fotogramas
// (SETTLE) para no aplicar nada mientras el mapa aun esta cargando.
// marco 0x300 | +112 fd | +120 nread | +160 buffer(256) | +432 ruta(256)
L('w_frame');
I.stdu(1, -0x300); I.mflr(0); I.std(0, 0x310);
I.std(27, 0x2c0); I.std(28, 0x2c8); I.std(29, 0x2d0); I.std(30, 0x2d8); I.std(31, 0x2e0);
I.li(29, 0);
laData(27, FLAG); I.lwz(0, 0, 27); I.cmpwi(0, 0); bne('wf_done');
laBase(31);
I.lis(3, DVAR_FINDVAR >>> 16); I.ori(3, 3, DVAR_FINDVAR & 0xffff); bl(GETOPD); I.mr(30, 3);
I.cmpwi(30, 0); beq('wf_done');
laStr(28, 31, 'DVARS');
L('wf_dv');
I.mr(3, 28); callOpd();
I.cmpwi(3, 0); bne('wf_dvok');           // falta un dvar: se reintenta en el fotograma siguiente
laData(28, TRIES); I.lwz(11, 0, 28); I.addi(11, 11, 1); I.stw(11, 0, 28);
I.cmplwi(11, 1800); ble('wf_done');
I.li(0, 1); I.stw(0, 0, 27); laStr(3, 31, 'M_NODVAR'); bl('logline'); b('wf_done');
L('wf_dvok');
I.addi(28, 28, 32); laStr(4, 31, 'DVARS_END'); I.cmpw(28, 4); blt('wf_dv');
// dvars listos: espera un margen de fotogramas para que la partida/menu esten
// estables (no aplicar config durante la carga del mapa).
laData(28, SETTLE); I.lwz(11, 0, 28); I.addi(11, 11, 1); I.stw(11, 0, 28);
I.cmplwi(11, 300); blt('wf_done');
I.li(0, 1); I.stw(0, 0, 27);             // a partir de aqui, un solo intento
laStr(3, 31, 'AUTO'); I.li(4, 0); I.addi(5, 1, 112); I.li(6, 0); I.li(7, 0);
bl(STUB.open); I.ld(2, 40);
I.cmpwi(3, 0); beq('wf_rd');
laStr(3, 31, 'M_NOTXT'); bl('logline'); b('wf_done');
L('wf_rd');
I.lwz(3, 112, 1); I.extsw(3, 3); I.addi(4, 1, 160); I.li(5, 200); I.addi(6, 1, 120);
bl(STUB.read); I.ld(2, 40); I.mr(28, 3);
I.lwz(3, 112, 1); I.extsw(3, 3); bl(STUB.close); I.ld(2, 40);
I.cmpwi(28, 0); beq('wf_trim');
laStr(3, 31, 'M_ERD'); bl('logline'); b('wf_done');
// recorta: fin de cadena en nread, luego espacios/comillas por la derecha
L('wf_trim');
I.ld(5, 120); I.addi(4, 1, 160); I.add(6, 4, 5); I.li(0, 0); I.stb(0, 0, 6);
L('wf_tr');
I.cmpld(6, 4); ble('wf_trl');
I.lbz(7, -1, 6); I.cmplwi(7, 0x20); ble('wf_trc'); I.cmplwi(7, 0x22); beq('wf_trc'); b('wf_trl');
L('wf_trc'); I.addi(6, 6, -1); I.stb(0, 0, 6); b('wf_tr');
// ... y por la izquierda (espacios, comillas, BOM UTF-8)
L('wf_trl');
I.lbz(7, 0, 4); I.cmpwi(7, 0); beq('wf_empty');
I.cmplwi(7, 0x20); ble('wf_adv'); I.cmplwi(7, 0x22); beq('wf_adv'); I.cmplwi(7, 0xbe); bgt('wf_adv');
b('wf_name');
L('wf_adv'); I.addi(4, 4, 1); b('wf_trl');
L('wf_empty'); laStr(3, 31, 'M_EMPTY'); bl('logline'); b('wf_done');
// r29 = nombre; agrega ".bin" si falta
L('wf_name');
I.mr(29, 4); I.li(5, 0);
L('wf_len'); I.lbzx(0, 29, 5); I.cmpwi(0, 0); beq('wf_lend'); I.addi(5, 5, 1); b('wf_len');
L('wf_lend');
I.cmpwi(5, 4); blt('wf_app');
I.add(6, 29, 5); I.addi(6, 6, -4);
I.lbz(7, 0, 6); I.cmplwi(7, 0x2e); bne('wf_app');
I.lbz(7, 1, 6); I.cmplwi(7, 0x62); bne('wf_app');
I.lbz(7, 2, 6); I.cmplwi(7, 0x69); bne('wf_app');
I.lbz(7, 3, 6); I.cmplwi(7, 0x6e); bne('wf_app');
b('wf_path');
L('wf_app');
I.add(6, 29, 5);
I.li(0, 0x2e); I.stb(0, 0, 6); I.li(0, 0x62); I.stb(0, 1, 6);
I.li(0, 0x69); I.stb(0, 2, 6); I.li(0, 0x6e); I.stb(0, 3, 6); I.li(0, 0); I.stb(0, 4, 6);
// ruta completa = DIR2 + "/" + nombre  -> comprueba que el perfil existe
L('wf_path');
I.addi(3, 1, 432); laStr(5, 31, 'DIR2');
L('wf_cp1'); I.lbz(0, 0, 5); I.cmpwi(0, 0); beq('wf_cp1e');
I.stb(0, 0, 3); I.addi(3, 3, 1); I.addi(5, 5, 1); b('wf_cp1');
L('wf_cp1e'); I.li(0, 0x2f); I.stb(0, 0, 3); I.addi(3, 3, 1); I.mr(5, 29);
L('wf_cp2'); I.lbz(0, 0, 5); I.stb(0, 0, 3); I.cmpwi(0, 0); beq('wf_cp2e');
I.addi(3, 3, 1); I.addi(5, 5, 1); b('wf_cp2');
L('wf_cp2e');
I.addi(3, 1, 432); I.li(4, 0); I.addi(5, 1, 112); I.li(6, 0); I.li(7, 0);
bl(STUB.open); I.ld(2, 40);
I.cmpwi(3, 0); beq('wf_go');
laStr(3, 31, 'M_NOCFG'); bl('logline'); b('wf_done');
L('wf_go');
I.lwz(3, 112, 1); I.extsw(3, 3); bl(STUB.close); I.ld(2, 40);
laStr(3, 31, 'M_GO'); bl('logline');     // deja constancia ANTES de cargar
laData(30, SETTINGS); I.lwz(0, 0, 30);   // sin estructura de ajustes no se carga nada
I.cmpwi(0, 0); beq('wf_nocfg2');
laData(30, NAMEPTR);
I.lwz(28, 0, 30); I.stw(29, 0, 30);      // perfil seleccionado = nombre del autoload
bl(LOADCFG);
I.stw(28, 0, 30);
laStr(3, 31, 'M_OK'); bl('logline'); b('wf_done');
L('wf_nocfg2'); laStr(3, 31, 'M_NOSET'); I.li(29, 0); bl('logline');
L('wf_done');
I.ld(27, 0x2c0); I.ld(28, 0x2c8); I.ld(29, 0x2d0); I.ld(30, 0x2d8); I.ld(31, 0x2e0);
I.ld(0, 0x310); I.mtlr0(); I.addi(1, 1, 0x300);
b(FRAMEFN);

// ---- cb_rand: nombre + prestigio + nivel aleatorios
L('cb_rand');
I.stdu(1, -144); I.mflr(0); I.std(0, 160);
callf(RANDNAME);
callf(RANDPREST);
I.mftb(3);
I.rldicl(3, 3, 0, 43);                    // 0 .. 2097151
I.lis(4, 0x1a); I.ori(4, 4, 0xa518);      // 1746200 = XP de nivel 80
I.cmplw(3, 4); ble('cr_ok'); I.mr(3, 4);
L('cr_ok');
I.cmpwi(3, 0); bne('cr_nz'); I.li(3, 1000);
L('cr_nz');
I.stb(3, 112, 1); I.srwi(0, 3, 8); I.stb(0, 113, 1);
I.srwi(0, 3, 16); I.stb(0, 114, 1); I.li(0, 0); I.stb(0, 115, 1);
I.lis(3, XP_ADDR >>> 16); I.ori(3, 3, XP_ADDR & 0xffff);
I.addi(4, 1, 112); I.li(5, 4); callf(WRITEMEM);
I.ld(0, 160); I.mtlr0(); I.addi(1, 1, 144); I.blr();

// ---- w_addopt: llama a la original y agrega la opcion "Perfil Aleatorio"
L('w_addopt');
I.stdu(1, -160); I.mflr(0); I.std(0, 176); I.std(29, 128); I.std(30, 136); I.std(31, 144);
I.mr(31, 3); bl(ADDSUB); I.ld(2, 40);
laData(30, OPD);
W(0x48000005); const cbHere = pc; I.mflr(11); fix.push([pc, 'cbrel', cbHere]); I.addi(11, 11, 0);
I.stw(11, 0, 30); I.stw(2, 4, 30);         // OPD = { cb_rand, TOC }
I.mr(3, 31); laBase(29); laStr(4, 29, 'RANDOPT'); bl(ADDOPT); I.ld(2, 40);
I.mr(4, 30); bl(SETCB); I.ld(2, 40);
I.ld(29, 128); I.ld(30, 136); I.ld(31, 144); I.ld(0, 176); I.mtlr0(); I.addi(1, 1, 160); I.blr();

// ---- cb_perf: aplica (o quita) de golpe las tres optimizaciones del menu.
// Escribe los tres campos de la estructura de ajustes con el valor del
// interruptor y llama a los callbacks originales, que son los que tocan los dvars.
L('cb_perf');
I.stdu(1, -144); I.mflr(0); I.std(0, 160); I.std(30, 120); I.std(31, 128);
laData(30, PERFBYTE); I.lbz(31, 0, 30);          // r31 = 0/1 del interruptor
laData(30, SETTINGS); I.lwz(30, 0, 30);          // r30 = estructura de ajustes
I.cmpwi(30, 0); beq('cp_out');
for (const [off] of PERF) I.stb(31, off, 30);
for (const [, cb] of PERF) callf(cb);
L('cp_out');
I.ld(30, 120); I.ld(31, 128); I.ld(0, 160); I.mtlr0(); I.addi(1, 1, 144); I.blr();

// ---- w_perfopt: pone el titulo del submenu "Quitar efectos" (llamada original)
// y mete "Mejorar rendimiento" como primera opcion, con la misma pareja
// anadir-opcion + enlazar-variable que usa el propio menu.
L('w_perfopt');
I.stdu(1, -176); I.mflr(0); I.std(0, 192); I.std(29, 128); I.std(30, 136); I.std(31, 144);
I.mr(31, 3); callf(SUBTITLE);
laData(30, PERFOPD);
W(0x48000005); const cbPerfHere = pc; I.mflr(11); fix.push([pc, 'cbperf', cbPerfHere]); I.addi(11, 11, 0);
I.stw(11, 0, 30); I.stw(2, 4, 30);               // OPD = { cb_perf, TOC }
I.mr(3, 31); laBase(29); laStr(4, 29, 'PERFLBL'); callf(ADDOPT);
laData(4, PERFBYTE); I.rldicl(4, 4, 0, 32); I.mr(5, 30); callf(BIND);   // r3 = lo que devolvio ADDOPT
I.ld(29, 128); I.ld(30, 136); I.ld(31, 144); I.ld(0, 192); I.mtlr0(); I.addi(1, 1, 176); I.blr();

// ---- rnd(): xorshift64 sembrado con el time base. Devuelve 32 bits en r3.
//      Hoja: solo usa volatiles (r0, r3, r4, r5, r9). No toca r2 ni la pila.
L('rnd');
laData(9, SEED);
I.ldg(4, 0, 9);
I.cmpdi(4, 0); bne('rn_go');
I.mftb(4); I.ori(4, 4, 1);
L('rn_go');
I.sldi(5, 4, 13); I.xorr(4, 4, 5);
I.srdi(5, 4, 7); I.xorr(4, 4, 5);
I.sldi(5, 4, 17); I.xorr(4, 4, 5);
I.stdg(4, 0, 9);
I.srdi(3, 4, 32);
I.blr();

// ---- skipn(r4 = lista de cadenas con \0, r3 = indice) -> r4 en la cadena N. Hoja.
L('skipn');
L('sk_lp'); I.cmpwi(3, 0); beq('sk_end');
L('sk_in'); I.lbz(0, 0, 4); I.addi(4, 4, 1); I.cmpwi(0, 0); bne('sk_in');
I.addi(3, 3, -1); b('sk_lp');
L('sk_end'); I.blr();

// ---- slen(r4 = cadena) -> r5 = longitud. Hoja: solo toca r0 y r5.
L('slen');
I.li(5, 0);
L('sl_lp'); I.lbzx(0, 4, 5); I.cmpwi(0, 0); beq('sl_end'); I.addi(5, 5, 1); b('sl_lp');
L('sl_end'); I.blr();

// ---- getname(): sustituye al diccionario original en "Nombre al azar".
//      idx < NHARD  -> nombre fijo del equipo + su insignia de clan
//      resto        -> nombre del diccionario + adorno al azar (y a veces insignia)
//      El nombre nunca pasa de MAX_NAME: si el adorno no cabe, va sin adorno.
//      Lo que antes iba entre corchetes dentro del nombre ahora va en la insignia:
//      los corchetes en el nombre son caracteres invalidos y colgaban la consola.
const NHARD = T.HARD.length, NTPL = T.TPL.length, TOTAL = NHARD + DICT_N;
chk(NHARD > 0 && NTPL > 0 && NTPL === T.TPLTAG.length, 'listas de nombres');
L('getname');
I.stdu(1, -176); I.mflr(0); I.std(0, 192); I.std(28, 120); I.std(29, 128); I.std(30, 136); I.std(31, 144);
laBase(29);
laStr(4, 29, 'EMPTY'); laData(5, TAGPTR); I.stw(4, 0, 5);              // por defecto, sin insignia
callf('rnd');
I.li(4, TOTAL); I.divwu(0, 3, 4); I.mullw(0, 0, 4); I.subf(3, 0, 3);   // r3 = idx
I.cmpwi(3, NHARD); bge('gn_base');
L('gn_hard');
I.mr(28, 3);
laStr(4, 29, 'HARDTAG'); callf('skipn'); laData(5, TAGPTR); I.stw(4, 0, 5);
I.mr(3, 28); laStr(4, 29, 'HARDNAME'); callf('skipn'); I.mr(3, 4); b('gn_out');
L('gn_hard0'); I.li(3, 0); b('gn_hard');
L('gn_base');
I.addi(3, 3, 1 - NHARD);                                               // 1 .. DICT_N
callf(DICT);
I.mr(30, 3); I.cmpwi(30, 0); beq('gn_hard0');                          // red de seguridad
callf('rnd');
I.li(4, NTPL); I.divwu(0, 3, 4); I.mullw(0, 0, 4); I.subf(3, 0, 3);    // r3 = adorno
I.mr(28, 3);
laStr(4, 29, 'TPLTAG'); callf('skipn'); laData(5, TAGPTR); I.stw(4, 0, 5);
I.mr(3, 28); laStr(4, 29, 'TPL'); callf('skipn');
// longitud: len(nombre) + len(adorno) - 1 debe caber en MAX_NAME
I.mr(9, 4);
I.mr(4, 30); bl('slen'); I.mr(6, 5);
I.mr(4, 9); bl('slen');
I.add(7, 6, 5); I.addi(7, 7, -1);
I.cmpwi(7, T.MAX_NAME); ble('gn_fmt0');
laStr(9, 29, 'TPL');                                                   // no cabe: sin adorno
L('gn_fmt0'); I.mr(4, 9);
laData(31, BUF); I.mr(5, 31); I.addi(7, 31, BUF_MAX);
L('gn_fmt');
I.lbz(0, 0, 4); I.cmpwi(0, 0); beq('gn_fend');
I.cmplw(5, 7); bge('gn_fend');
I.addi(4, 4, 1);
I.cmpwi(0, 1); bne('gn_lit');
I.mr(6, 30);                                                           // \x01 = aqui va el nombre
L('gn_nm');
I.lbz(0, 0, 6); I.cmpwi(0, 0); beq('gn_fmt');
I.cmplw(5, 7); bge('gn_fmt');
I.stb(0, 0, 5); I.addi(5, 5, 1); I.addi(6, 6, 1); b('gn_nm');
L('gn_lit');
I.stb(0, 0, 5); I.addi(5, 5, 1); b('gn_fmt');
L('gn_fend');
I.li(0, 0); I.stb(0, 0, 5); I.mr(3, 31);
L('gn_out');
I.ld(28, 120); I.ld(29, 128); I.ld(30, 136); I.ld(31, 144); I.ld(0, 192); I.mtlr0(); I.addi(1, 1, 176); I.blr();

// ---- w_setname(r3 = nombre): pone el nombre como siempre y, si estamos en
// partida, manda ademas la insignia de clan que dejo getname en TAGPTR.
// Copia el mecanismo de 0x20a08: va(formato, ...) y luego Cbuf_AddText(0, texto).
L('w_setname');
I.stdu(1, -192); I.mflr(0); I.std(0, 208); I.std(29, 144); I.std(30, 152); I.std(31, 160);
I.mr(31, 3); callf(SETNAME);
laData(30, TAGPTR); I.lwz(30, 0, 30);
I.cmpwi(30, 0); beq('ws_out');          // puntero nulo: nada que mandar
I.lbz(0, 0, 30); I.cmpwi(0, 0); beq('ws_out');  // insignia VACIA: no mandar \clanAbbrev\\
                                               // (userinfo con valor vacio -> el juego pone "badinfo")
laBase(29);
laData(3, P_INGAME); I.lwz(3, 0, 3); callf(GETOPD); I.mr(10, 3);
I.cmpwi(10, 0); beq('ws_out');
laStr(3, 29, 'INGAME');
I.std(2, 40); I.lwz(0, 0, 10); I.lwz(2, 4, 10); I.mtctr(0); I.bctrl(); I.ld(2, 40);
I.cmpwi(3, 0); beq('ws_out');                       // fuera de partida no se toca el clan
laData(3, P_VA); I.lwz(3, 0, 3); callf(GETOPD); I.mr(10, 3);
laStr(3, 29, 'FMT2'); I.mr(4, 31); I.mr(5, 30);
I.std(2, 40); I.lwz(0, 0, 10); I.lwz(2, 4, 10); I.mtctr(0); I.bctrl(); I.ld(2, 40);
I.mr(31, 3);
laData(3, P_CBUF); I.lwz(3, 0, 3); callf(GETOPD); I.mr(10, 3);
I.li(3, 0); I.mr(4, 31);
I.std(2, 40); I.lwz(0, 0, 10); I.lwz(2, 4, 10); I.mtctr(0); I.bctrl(); I.ld(2, 40);
L('ws_out');
I.ld(29, 144); I.ld(30, 152); I.ld(31, 160); I.ld(0, 208); I.mtlr0(); I.addi(1, 1, 192); I.blr();

// ---------------- cadenas del parche
const codeEnd = pc;
pc = (pc + 15) & ~15;
const strs = {};
const putStr = (n, s) => { strs[n] = { at: pc, s }; pc += s.length + 1; };
L('BASE');
putStr('DIR1', '/dev_hdd0/tmp/Eternal_Engine');
putStr('DIR2', '/dev_hdd0/tmp/Eternal_Engine/MW3');
putStr('AUTO', '/dev_hdd0/tmp/Eternal_Engine/MW3/autoload.txt');
putStr('ALOG', '/dev_hdd0/tmp/Eternal_Engine/MW3/autoload_log.txt');
putStr('NL', '\n');
putStr('M_OK', 'OK perfil cargado: ');
putStr('M_NOTXT', 'no existe autoload.txt');
putStr('M_ERD', 'error al leer autoload.txt');
putStr('M_EMPTY', 'autoload.txt vacio');
putStr('M_NOCFG', 'no existe el perfil: ');
putStr('M_NODVAR', 'el juego no tenia listos los dvars');
putStr('M_GO', 'cargando perfil: ');
putStr('M_NOSET', 'el menu aun no tenia sus ajustes');
putStr('RANDOPT', 'Perfil Aleatorio');
putStr('PERFLBL', 'Mejorar rendimiento');
pc = (pc + 15) & ~15;
putStr('EMPTY', '');                                     // insignia vacia
putStr('HARDTAG', T.HARD.map(p => p[0]).join('\0'));     // insignia de cada nombre fijo
putStr('HARDNAME', T.HARD.map(p => p[1]).join('\0'));    // nombres fijos
putStr('TPL', T.TPL.join('\0'));                         // adornos (\x01 = el nombre)
putStr('TPLTAG', T.TPLTAG.join('\0'));                   // insignia de cada adorno
putStr('INGAME', 'cl_ingame');
putStr('FMT2', ';userinfo "\\name\\%s\\clanAbbrev\\%s\\');
pc = (pc + 15) & ~15;
const DVARS = ['cg_fov', 'r_fog', 'fx_enable', 'bg_weaponBobAmplitudeBase', 'cg_overheadNamesSize', 'cg_hudMapBorderWidth', 'compassMaxRange'];
strs.DVARS = { at: pc, s: null };
for (const d of DVARS) { chk(d.length < 32, 'dvar len'); strs['dv_' + d] = { at: pc, s: d }; pc += 32; }
strs.DVARS_END = { at: pc, s: null };
chk(pc <= CAVE_END, 'cave overflow ' + pc.toString(16));
const BASE = labels.BASE;
for (const n of Object.keys(strs)) if (strs[n].s !== null) chk(strs[n].at - BASE < 0x8000, 'str too far ' + n);

// ---------------- resolver referencias
const words = new Map(out);
for (const [at, kind, tgt] of fix) {
  let w = words.get(at);
  if (kind === 'base') w = (w & 0xffff0000) | ((BASE - tgt) & 0xffff);
  else if (kind === 'str') { chk(strs[tgt], 'no str ' + tgt); w = (w & 0xffff0000) | ((strs[tgt].at - BASE) & 0xffff); }
  else if (kind === 'cbrel') { const d = labels.cb_rand - tgt; chk(Math.abs(d) < 0x8000, 'cb range'); w = (w & 0xffff0000) | (d & 0xffff); }
  else if (kind === 'cbperf') { const d = labels.cb_perf - tgt; chk(Math.abs(d) < 0x8000, 'cb perf range'); w = (w & 0xffff0000) | (d & 0xffff); }
  else {
    const t = typeof tgt === 'string' ? labels[tgt] : tgt; chk(t !== undefined, 'label ' + tgt);
    const d = t - at;
    if ((kind >>> 26) === 18) { chk(Math.abs(d) < 0x2000000, 'b range'); w = (kind | (d & 0x3fffffc)) >>> 0; }
    else { chk(Math.abs(d) < 0x8000, 'bc range ' + tgt); w = (kind | (d & 0xfffc)) >>> 0; }
  }
  words.set(at, w >>> 0);
}

// ---------------- fichero de salida
const relOff = Number(orig.readBigUInt64BE(relPh + 8)), relSz = Number(orig.readBigUInt64BE(relPh + 32));
chk(relOff + relSz === orig.length, 'reloc segment last');
const f = Buffer.concat([orig, Buffer.alloc(newRelocs.length * 24)]);
for (const [a, w] of words) f.writeUInt32BE(w, a + TOFF);
for (const [, v] of Object.entries(strs)) if (v.s !== null) f.write(v.s + '\0', v.at + TOFF, 'latin1');
const site2fn = {};
for (const k of ['w_list', 'w_save', 'w_load', 'w_frame', 'w_addopt', 'getname', 'w_perfopt', 'w_setname']) site2fn[k] = labels[k];
for (const [site, , fn] of SITES) f.writeUInt32BE(blw(site, site2fn[fn]), site + TOFF);
// creditos: tras el tercer autor, saltar al epilogo (quita el resto de la lista)
chk(orig.readUInt32BE(CRED_CUT + TOFF) === 0x63e30000, 'corte de creditos');  // ori r3,r31,0
for (const r of P.relocs) chk((r.raddr & ~3) !== CRED_CUT, 'reloc en el corte de creditos');
chk(orig.readUInt32BE(CRED_END + TOFF) === 0xe8010090, 'epilogo de creditos');
f.writeUInt32BE((0x48000000 | ((CRED_END - CRED_CUT) & 0x3fffffc)) >>> 0, CRED_CUT + TOFF);
newRelocs.forEach((e, i) => {
  const o = relOff + relSz + i * 24;
  f.writeBigUInt64BE(BigInt(e.off), o); f.writeUInt16BE(0, o + 8); f[o + 10] = 1; f[o + 11] = 0;
  f.writeUInt32BE(e.type, o + 12); f.writeBigUInt64BE(BigInt(e.ptr), o + 16);
});
f.writeBigUInt64BE(BigInt(relSz + newRelocs.length * 24), relPh + 32);
f.writeBigUInt64BE(BigInt(dataMemsz + BSS_ADD), dataPh + 40);

// ---------------- cadenas: traduccion + marca + diccionario (in place)
// inventario de cadenas referenciadas por relocalizaciones, con su hueco disponible
// lectura permisiva: las cadenas de la guia llevan iconos de boton (bytes 0x01-0x1f)
// y la marca de agua lleva un icono UTF-8, asi que no vale con ASCII imprimible.
const rdstr = a => {
  if (a <= 0 || a >= P.mem.length) return null;
  let s = ''; for (let k = a; P.mem[k]; k++) { if (s.length > 200) return null; s += String.fromCharCode(P.mem[k]); }
  return s.length >= 2 ? s : null;
};
const slots = new Map();
for (const r of P.relocs) {
  if (r.type !== 6 && r.type !== 4 && r.type !== 1) continue;
  if (r.rdata < 0x5f600 || r.rdata >= P.text.vaddr + P.text.filesz) continue;
  const s = rdstr(r.rdata); if (s === null) continue;
  if (!slots.has(r.rdata)) slots.set(r.rdata, { s, fns: new Set() });
  slots.get(r.rdata).fns.add(X.funcStart(P, r.raddr));
}
const capOf = a => { const s = rdstr(a); let e = a + s.length; while (P.mem[e] === 0) e++; return e - a - 1; };
const writeStr = (a, s, cap, what) => {
  if (s.length > cap) { console.log('  NO CABE (' + s.length + '>' + cap + ') ' + what + ': ' + JSON.stringify(s)); return false; }
  f.fill(0, a + TOFF, a + TOFF + cap + 1);
  f.write(s + '\0', a + TOFF, 'latin1');
  return true;
};
let nTr = 0, nBad = 0;
const MAP = Object.assign({}, T.TR, T.BRANDED);
for (const [a, v] of slots) {
  const nw = MAP[v.s];
  if (nw === undefined) continue;
  const cands = (Array.isArray(nw) ? nw : [nw]).filter(x => x !== v.s);
  if (!cands.length) continue;
  const cap = capOf(a);
  const ok = cands.find(x => x.length <= cap);
  if (ok === undefined) { writeStr(a, cands[cands.length - 1], cap, 'traduccion'); nBad++; continue; }
  if (writeStr(a, ok, cap, 'traduccion')) nTr++; else nBad++;
}
// diccionario de nombres (las cadenas que usa el switch 0x20b04)
const dict = [...slots.entries()].filter(([, v]) => v.fns.has(0x20b04)).map(([a]) => a).sort((x, y) => x - y);
const used = new Set(); let nDict = 0;
const PRE = ['El', 'La', 'Don', 'Tito', 'Primo', 'Abuelo', 'Vecino', 'Pana', 'Senor', 'Nano'];
const COR = ['Chulo', 'Camper', 'Lagger', 'Patata', 'Chorizo', 'Churro', 'Flan', 'Taco', 'Croqueta', 'Tortilla',
  'Pulpo', 'Kebab', 'Chancla', 'Bigote', 'Calvo', 'Jamon', 'Queso', 'Natilla', 'Morcilla', 'Gazpacho',
  'Pincho', 'Buñuelo'.replace('ñ', 'n'), 'Rosco', 'Bollo', 'Sopa', 'Fideo', 'Garbanzo', 'Lenteja', 'Pepino', 'Platano'];
const NUM = ['', '7', '9', '69', '420', '77', '99', '13', '21', 'X', 'XD', '360', '64'];
function* genNames() {
  for (const n of T.NAMES) yield n;
  for (const num of NUM) for (const c of COR) for (const p of PRE) yield p + c + num;
}
const gen = genNames();
for (const a of dict) {
  const cap = capOf(a); let pick = null;
  for (let guard = 0; guard < 20000; guard++) {
    const n = gen.next(); if (n.done) break;
    if (n.value.length <= cap && !used.has(n.value)) { pick = n.value; break; }
  }
  if (!pick) { console.log('  sin nombre para hueco de ' + cap + ' en ' + X.hex(a)); continue; }
  used.add(pick);
  if (writeStr(a, pick, cap, 'nombre')) nDict++;
}

fs.writeFileSync(outPath, f);
console.log('codigo ' + CAVE.toString(16) + '-' + codeEnd.toString(16) + ' | cadenas ' + BASE.toString(16) + '-' + pc.toString(16) +
  ' | relocs +' + newRelocs.length + ' | BSS ' + FLAG.toString(16) + '/' + OPD.toString(16));
console.log('traducidas ' + nTr + ' (no caben ' + nBad + ') | nombres ' + nDict + '/' + dict.length);
console.log(errors ? 'ERRORES: ' + errors : 'escrito -> ' + outPath + ' (' + f.length + ' bytes)');
process.exit(errors ? 1 : 0);
