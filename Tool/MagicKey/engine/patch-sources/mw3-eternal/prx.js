// Minimal PS3 PRX loader + PPC64 disassembler (analysis only)
const fs = require('fs');
const crypto = require('crypto');

function fnid(name) {
  const suffix = Buffer.from([0x67,0x59,0x65,0x99,0x04,0x25,0x04,0x90,0x56,0x64,0x27,0x49,0x94,0x89,0x74,0x1A]);
  const h = crypto.createHash('sha1').update(Buffer.concat([Buffer.from(name), suffix])).digest();
  return h.readUInt32LE(0) >>> 0;
}

const KNOWN = `cellFsOpen cellFsRead cellFsWrite cellFsClose cellFsOpendir cellFsReaddir cellFsClosedir cellFsStat cellFsFstat
cellFsMkdir cellFsRename cellFsRmdir cellFsUnlink cellFsLseek cellFsChmod cellFsFsync cellFsTruncate cellFsFtruncate cellFsUtime
cellFsGetFreeSize cellFsGetDirectoryEntries cellFsSdataOpen cellFsAllocateFileAreaWithoutZeroFill cellFsFGetBlockSize cellFsGetBlockSize
cellFsAioRead cellFsAioWrite cellFsAioInit cellFsAioFinish cellFsReadWithOffset cellFsWriteWithOffset
cellOskDialogLoadAsync cellOskDialogUnloadAsync cellOskDialogGetSize cellOskDialogAbort cellOskDialogSetDeviceMask cellOskDialogSetSeparateWindowOption
cellOskDialogSetInitialInputDevice cellOskDialogSetInitialKeyLayout cellOskDialogDisableDimmer cellOskDialogSetKeyLayoutOption cellOskDialogAddSupportLanguage
cellOskDialogSetLayoutMode cellOskDialogGetInputText cellOskDialogExtInputDeviceUnlock cellOskDialogExtRegisterKeyboardEventHookCallback
cellOskDialogExtAddJapaneseOptionDictionary cellOskDialogExtEnableClipboard cellOskDialogExtSendFinishMessage cellOskDialogExtAddOptionDictionary
cellOskDialogExtSetInitialScale cellOskDialogExtInputDeviceLock cellOskDialogExtSetBaseColor cellOskDialogExtRegisterConfirmWordFilterCallback
cellOskDialogExtUpdateInputText cellOskDialogExtDisableHalfByteKana cellOskDialogExtSetPointerEnable cellOskDialogExtUpdatePointerDisplayPos
cellOskDialogExtEnableHalfByteKana cellOskDialogExtRegisterForceFinishCallback
cellMsgDialogOpen2 cellMsgDialogOpen cellMsgDialogClose cellMsgDialogAbort cellMsgDialogProgressBarSetMsg cellMsgDialogProgressBarInc cellMsgDialogOpenErrorCode
cellSysutilRegisterCallback cellSysutilUnregisterCallback cellSysutilCheckCallback cellSysutilGetSystemParamInt cellSysutilGetSystemParamString
cellPadGetData cellPadInit cellPadEnd cellPadGetInfo2 cellPadSetPortSetting cellPadGetDataExtra
sys_ppu_thread_create sys_ppu_thread_exit sys_ppu_thread_get_id sys_timer_usleep sys_timer_sleep sys_time_get_system_time
sys_lwmutex_create sys_lwmutex_lock sys_lwmutex_unlock sys_lwmutex_destroy sys_lwmutex_trylock sys_prx_load_module sys_prx_start_module sys_prx_exit
sys_initialize_tls _sys_sprintf _sys_snprintf _sys_strcpy _sys_strncpy _sys_strcat _sys_strncat _sys_strlen _sys_strcmp _sys_strncmp _sys_strchr _sys_strrchr
_sys_memset _sys_memcpy _sys_memcmp _sys_memmove _sys_malloc _sys_free _sys_printf _sys_vsprintf _sys_toupper _sys_tolower _sys_heap_create_heap _sys_heap_malloc _sys_heap_free
_sys_process_atexitspawn _sys_process_at_Exitspawn sys_process_exit sys_process_is_stack sys_process_get_paramsfo sys_game_process_exitspawn
sys_prx_get_module_id_by_address sys_prx_get_module_list sys_prx_register_library sys_prx_unload_module sys_prx_stop_module sys_prx_load_module_list
sys_lwcond_create sys_lwcond_destroy sys_lwcond_wait sys_lwcond_signal sys_lwcond_signal_all sys_ppu_thread_once
sprintf snprintf vsprintf vsnprintf printf strcpy strncpy strcat strncat strlen strcmp strncmp strchr strrchr strstr strtok strtol strtoul atoi atof
memset memcpy memcmp memmove malloc free calloc realloc tolower toupper isdigit isalpha isspace sscanf fopen fclose fread fwrite fprintf fgets fputs fseek ftell
wcslen wcscpy wcstombs mbstowcs swprintf abs rand srand time localtime strftime sqrt sqrtf sinf cosf atan2f powf floor ceil fabs strerror _Stoul _Stod _Stof
cellNetCtlGetInfo cellNetCtlInit cellNetCtlGetState sys_net_initialize_network_ex socket connect send recv sendto recvfrom closesocket socketclose gethostbyname inet_addr inet_ntoa htons setsockopt shutdown select bind listen accept
sys_net_errno_loc _sys_net_errno_loc sys_net_finalize_network inet_pton inet_ntop getsockname
cellGcmGetConfiguration cellGcmSetFlipHandler cellVideoOutGetState cellVideoOutGetResolution
cellUserInfoGetStat cellUserInfoGetList cellSysmoduleLoadModule cellSysmoduleUnloadModule cellSysmoduleIsLoaded
cellHttpInit cellHttpEnd cellHttpCreateClient cellHttpDestroyClient cellHttpCreateTransaction cellHttpDestroyTransaction cellHttpSendRequest cellHttpRecvResponse
cellHttpUtilParseUri cellSslInit cellSslEnd
sys_event_queue_create sys_event_queue_receive sys_event_port_create sys_event_port_connect_local sys_event_port_send
_sys_qsort sys_get_random_number sys_spu_image_import sys_mmapper_allocate_memory sys_memory_allocate sys_memory_free sys_memory_get_user_memory_size
`.split(/\s+/).filter(Boolean);
const NIDMAP = {};
for (const n of KNOWN) NIDMAP[fnid(n)] = n;

function load(path) {
  const f = fs.readFileSync(path);
  const u16 = o => f.readUInt16BE(o), u32 = o => f.readUInt32BE(o), u64 = o => Number(f.readBigUInt64BE(o));
  const phoff = u64(32), phnum = u16(56);
  const ph = [];
  for (let i = 0; i < phnum; i++) { const o = phoff + i * 56; ph.push({ type: u32(o), flags: u32(o + 4), off: u64(o + 8), vaddr: u64(o + 16), paddr: u64(o + 24), filesz: u64(o + 32), memsz: u64(o + 40) }); }
  const segs = ph.filter(p => p.type === 1);
  let size = 0; for (const s of segs) size = Math.max(size, s.vaddr + s.memsz);
  const mem = Buffer.alloc(size + 0x100);
  for (const s of segs) f.copy(mem, s.vaddr, s.off, s.off + s.filesz);
  // relocations
  const relph = ph.find(p => p.type === 0x700000a4);
  const relocs = [];
  if (relph) {
    for (let o = relph.off; o < relph.off + relph.filesz; o += 24) {
      const offset = u64(o), iv = f[o + 10], ia = f[o + 11], type = u32(o + 12), ptr = u64(o + 16);
      const raddr = segs[ia].vaddr + offset;
      const rdata = iv === 0xff ? ptr : segs[iv].vaddr + ptr;
      relocs.push({ raddr, rdata, type });
      switch (type) {
        case 1: mem.writeUInt32BE(rdata >>> 0, raddr); break;
        case 4: mem.writeUInt16BE(rdata & 0xffff, raddr); break;
        case 5: mem.writeUInt16BE((rdata >>> 16) & 0xffff, raddr); break;
        case 6: mem.writeUInt16BE(((rdata + 0x8000) >>> 16) & 0xffff, raddr); break;
        case 38: mem.writeBigUInt64BE(BigInt(rdata), raddr); break;
        case 57: mem.writeUInt16BE((mem.readUInt16BE(raddr) & 3) | (rdata & 0xfffc), raddr); break;
        case 10: { const v = mem.readUInt32BE(raddr); mem.writeUInt32BE(((v & 0xfc000003) | ((rdata - raddr) & 0x3fffffc)) >>> 0, raddr); break; }
        default: break;
      }
    }
  }
  const text = segs[0];
  const minfo = text.paddr - text.off + text.vaddr;
  const r32 = a => mem.readUInt32BE(a);
  const toc = r32(minfo + 32);
  const name = mem.toString('latin1', minfo + 4, minfo + 32).replace(/\0.*$/, '');
  const stubStart = r32(minfo + 44), stubEnd = r32(minfo + 48);
  const imports = []; // {lib, nid, name, slot}
  for (let a = stubStart; a < stubEnd;) {
    const sz = mem[a]; const nf = mem.readUInt16BE(a + 6);
    const lnp = r32(a + 16), nids = r32(a + 20), addrs = r32(a + 24);
    let lib = ''; for (let k = lnp; mem[k]; k++) lib += String.fromCharCode(mem[k]);
    for (let i = 0; i < nf; i++) {
      const nid = r32(nids + 4 * i) >>> 0, slot = addrs + 4 * i, stub = r32(addrs + 4 * i);
      imports.push({ lib, nid, name: NIDMAP[nid] || ('0x' + nid.toString(16).padStart(8, '0')), slot, stub });
    }
    a += sz || 0x2c;
  }
  // map slot -> import ; then find stubs in text
  const stubs = {}; for (const im of imports) stubs[im.stub] = im;
  // OPD: scan data for (textaddr, toc) pairs
  const funcs = new Set();
  const opd = {};
  for (const s of segs.slice(1)) for (let a = s.vaddr; a < s.vaddr + s.filesz - 4; a += 4) {
    const v = r32(a), t = r32(a + 4);
    if (t === toc && v < text.vaddr + text.filesz && (v & 3) === 0) { funcs.add(v); opd[a] = v; }
  }
  return { file: path, f, mem, segs, toc, name, imports, stubs, funcs, opd, text, relocs, r32 };
}

// ---------------- disassembler ----------------
const SPR = { 1: 'xer', 8: 'lr', 9: 'ctr', 268: 'tb', 269: 'tbu' };
function sx16(v) { return (v << 16) >> 16; }
function hex(v) { return (v < 0 ? '-0x' + (-v).toString(16) : '0x' + v.toString(16)); }
function dis(w, pc) {
  const op = w >>> 26;
  const rD = (w >>> 21) & 31, rA = (w >>> 16) & 31, rB = (w >>> 11) & 31;
  const imm = w & 0xffff, simm = sx16(imm);
  const r = n => 'r' + n, fr = n => 'f' + n;
  switch (op) {
    case 7: return `mulli ${r(rD)},${r(rA)},${simm}`;
    case 8: return `subfic ${r(rD)},${r(rA)},${simm}`;
    case 10: return `cmpl${(w >>> 21) & 1 ? 'd' : 'w'}i cr${rD >> 2},${r(rA)},${hex(imm)}`;
    case 11: return `cmp${(w >>> 21) & 1 ? 'd' : 'w'}i cr${rD >> 2},${r(rA)},${simm}`;
    case 12: return `addic ${r(rD)},${r(rA)},${simm}`;
    case 13: return `addic. ${r(rD)},${r(rA)},${simm}`;
    case 14: return rA === 0 ? `li ${r(rD)},${simm}` : `addi ${r(rD)},${r(rA)},${simm}`;
    case 15: return rA === 0 ? `lis ${r(rD)},${hex(imm)}` : `addis ${r(rD)},${r(rA)},${simm}`;
    case 16: {
      const bo = rD, bi = rA, bd = sx16(w & 0xfffc), aa = (w >>> 1) & 1, lk = w & 1;
      const tgt = aa ? bd : (pc + bd) >>> 0;
      return `bc${lk ? 'l' : ''} ${bcname(bo, bi)} ${hex(tgt)}`;
    }
    case 17: return 'sc';
    case 18: {
      let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000;
      const aa = (w >>> 1) & 1, lk = w & 1; const tgt = aa ? li : (pc + li) >>> 0;
      return `b${lk ? 'l' : ''} ${hex(tgt)}`;
    }
    case 19: {
      const xo = (w >>> 1) & 0x3ff, lk = w & 1;
      if (xo === 16) return (rD === 20 ? 'blr' : `bclr ${bcname(rD, rA)}`) + (lk ? 'l' : '');
      if (xo === 528) return (rD === 20 ? 'bctr' : `bcctr ${bcname(rD, rA)}`) + (lk ? 'l' : '');
      if (xo === 150) return 'isync';
      const crn = { 0: 'mcrf', 33: 'crnor', 129: 'crandc', 193: 'crxor', 225: 'crnand', 257: 'crand', 289: 'creqv', 417: 'crorc', 449: 'cror' }[xo];
      return `${crn || 'op19.' + xo} ${rD},${rA},${rB}`;
    }
    case 20: return `rlwimi ${r(rA)},${r(rD)},${rB},${(w >>> 6) & 31},${(w >>> 1) & 31}`;
    case 21: {
      const sh = rB, mb = (w >>> 6) & 31, me = (w >>> 1) & 31, rc = w & 1 ? '.' : '';
      if (mb === 0 && me === 31 - sh) return `slwi${rc} ${r(rA)},${r(rD)},${sh}`;
      if (me === 31 && sh === 32 - mb) return `srwi${rc} ${r(rA)},${r(rD)},${mb}`;
      if (sh === 0 && me === 31) return `clrlwi${rc} ${r(rA)},${r(rD)},${mb}`;
      return `rlwinm${rc} ${r(rA)},${r(rD)},${sh},${mb},${me}`;
    }
    case 23: return `rlwnm ${r(rA)},${r(rD)},${r(rB)},${(w >>> 6) & 31},${(w >>> 1) & 31}`;
    case 24: return w === 0x60000000 ? 'nop' : `ori ${r(rA)},${r(rD)},${hex(imm)}`;
    case 25: return `oris ${r(rA)},${r(rD)},${hex(imm)}`;
    case 26: return `xori ${r(rA)},${r(rD)},${hex(imm)}`;
    case 27: return `xoris ${r(rA)},${r(rD)},${hex(imm)}`;
    case 28: return `andi. ${r(rA)},${r(rD)},${hex(imm)}`;
    case 29: return `andis. ${r(rA)},${r(rD)},${hex(imm)}`;
    case 30: {
      const sub = (w >>> 2) & 7, sh = ((w >>> 11) & 31) | (((w >>> 1) & 1) << 5), mbx = (w >>> 5) & 63, mb = ((mbx & 1) << 5) | (mbx >>> 1), rc = w & 1 ? '.' : '';
      const nm = ['rldicl', 'rldicr', 'rldic', 'rldimi'][sub >> 1] || ('rld' + sub);
      if (sub >> 1 === 0 && sh === 0) return `clrldi${rc} ${r(rA)},${r(rD)},${mb}`;
      if (sub >> 1 === 0 && mb === 32 && sh === 0) return `clrldi${rc} ${r(rA)},${r(rD)},32`;
      return `${nm}${rc} ${r(rA)},${r(rD)},${sh},${mb}`;
    }
    case 31: return dis31(w);
    case 32: return `lwz ${r(rD)},${simm}(${r(rA)})`;
    case 33: return `lwzu ${r(rD)},${simm}(${r(rA)})`;
    case 34: return `lbz ${r(rD)},${simm}(${r(rA)})`;
    case 35: return `lbzu ${r(rD)},${simm}(${r(rA)})`;
    case 36: return `stw ${r(rD)},${simm}(${r(rA)})`;
    case 37: return `stwu ${r(rD)},${simm}(${r(rA)})`;
    case 38: return `stb ${r(rD)},${simm}(${r(rA)})`;
    case 39: return `stbu ${r(rD)},${simm}(${r(rA)})`;
    case 40: return `lhz ${r(rD)},${simm}(${r(rA)})`;
    case 41: return `lhzu ${r(rD)},${simm}(${r(rA)})`;
    case 42: return `lha ${r(rD)},${simm}(${r(rA)})`;
    case 43: return `lhau ${r(rD)},${simm}(${r(rA)})`;
    case 44: return `sth ${r(rD)},${simm}(${r(rA)})`;
    case 45: return `sthu ${r(rD)},${simm}(${r(rA)})`;
    case 46: return `lmw ${r(rD)},${simm}(${r(rA)})`;
    case 47: return `stmw ${r(rD)},${simm}(${r(rA)})`;
    case 48: return `lfs ${fr(rD)},${simm}(${r(rA)})`;
    case 49: return `lfsu ${fr(rD)},${simm}(${r(rA)})`;
    case 50: return `lfd ${fr(rD)},${simm}(${r(rA)})`;
    case 51: return `lfdu ${fr(rD)},${simm}(${r(rA)})`;
    case 52: return `stfs ${fr(rD)},${simm}(${r(rA)})`;
    case 53: return `stfsu ${fr(rD)},${simm}(${r(rA)})`;
    case 54: return `stfd ${fr(rD)},${simm}(${r(rA)})`;
    case 55: return `stfdu ${fr(rD)},${simm}(${r(rA)})`;
    case 58: { const ds = sx16(w & 0xfffc); return `${['ld', 'ldu', 'lwa', '?'][w & 3]} ${r(rD)},${ds}(${r(rA)})`; }
    case 62: { const ds = sx16(w & 0xfffc); return `${['std', 'stdu', '?', '?'][w & 3]} ${r(rD)},${ds}(${r(rA)})`; }
    case 59: case 63: return disfp(w, op);
    default: return `.long 0x${w.toString(16).padStart(8, '0')}`;
  }
}
function bcname(bo, bi) {
  const cr = 'cr' + (bi >> 2), bit = ['lt', 'gt', 'eq', 'so'][bi & 3];
  if ((bo & 0x14) === 0x14) return 'always';
  if ((bo & 0x1c) === 0x0c) return `${bit} ${cr}`;
  if ((bo & 0x1c) === 0x04) return `!${bit} ${cr}`;
  if ((bo & 0x16) === 0x10) return 'dnz';
  if ((bo & 0x16) === 0x12) return 'dz';
  return `bo${bo},bi${bi}`;
}
function dis31(w) {
  const rD = (w >>> 21) & 31, rA = (w >>> 16) & 31, rB = (w >>> 11) & 31, xo = (w >>> 1) & 0x3ff, rc = w & 1 ? '.' : '';
  const r = n => 'r' + n;
  const xo9 = xo & 0x1ff;
  const XO = { 8: 'subfc', 10: 'addc', 11: 'mulhwu', 9: 'mulhdu', 40: 'subf', 73: 'mulhd', 75: 'mulhw', 104: 'neg', 136: 'subfe', 138: 'adde', 200: 'subfze', 202: 'addze', 232: 'subfme', 233: 'mulld', 234: 'addme', 235: 'mullw', 266: 'add', 457: 'divdu', 459: 'divwu', 489: 'divd', 491: 'divw' };
  switch (xo) {
    case 0: return `cmp${(w >>> 21) & 1 ? 'd' : 'w'} cr${rD >> 2},${r(rA)},${r(rB)}`;
    case 32: return `cmpl${(w >>> 21) & 1 ? 'd' : 'w'} cr${rD >> 2},${r(rA)},${r(rB)}`;
    case 4: return `tw ${rD},${r(rA)},${r(rB)}`;
    case 19: return `mfcr ${r(rD)}`;
    case 144: return `mtcrf ${r(rD)}`;
    case 339: { const spr = ((rB << 5) | rA); return `mf${SPR[spr] || 'spr' + spr} ${r(rD)}`; }
    case 467: { const spr = ((rB << 5) | rA); return `mt${SPR[spr] || 'spr' + spr} ${r(rD)}`; }
    case 371: return `mftb ${r(rD)}`;
    case 444: return rD === rB ? `mr${rc} ${r(rA)},${r(rD)}` : `or${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 28: return `and${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 60: return `andc${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 124: return `nor${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 316: return `xor${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 284: return `eqv${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 412: return `orc${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 476: return `nand${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 24: return `slw${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 27: return `sld${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 536: return `srw${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 539: return `srd${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 792: return `sraw${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 794: return `srad${rc} ${r(rA)},${r(rD)},${r(rB)}`;
    case 824: return `srawi${rc} ${r(rA)},${r(rD)},${rB}`;
    case 26: return `cntlzw${rc} ${r(rA)},${r(rD)}`;
    case 58: return `cntlzd${rc} ${r(rA)},${r(rD)}`;
    case 922: return `extsh${rc} ${r(rA)},${r(rD)}`;
    case 954: return `extsb${rc} ${r(rA)},${r(rD)}`;
    case 986: return `extsw${rc} ${r(rA)},${r(rD)}`;
    case 21: return `ldx ${r(rD)},${r(rA)},${r(rB)}`;
    case 23: return `lwzx ${r(rD)},${r(rA)},${r(rB)}`;
    case 87: return `lbzx ${r(rD)},${r(rA)},${r(rB)}`;
    case 279: return `lhzx ${r(rD)},${r(rA)},${r(rB)}`;
    case 343: return `lhax ${r(rD)},${r(rA)},${r(rB)}`;
    case 341: return `lwax ${r(rD)},${r(rA)},${r(rB)}`;
    case 149: return `stdx ${r(rD)},${r(rA)},${r(rB)}`;
    case 151: return `stwx ${r(rD)},${r(rA)},${r(rB)}`;
    case 215: return `stbx ${r(rD)},${r(rA)},${r(rB)}`;
    case 407: return `sthx ${r(rD)},${r(rA)},${r(rB)}`;
    case 181: return `stdux ${r(rD)},${r(rA)},${r(rB)}`;
    case 183: return `stwux ${r(rD)},${r(rA)},${r(rB)}`;
    case 535: return `lfsx f${rD},${r(rA)},${r(rB)}`;
    case 599: return `lfdx f${rD},${r(rA)},${r(rB)}`;
    case 663: return `stfsx f${rD},${r(rA)},${r(rB)}`;
    case 727: return `stfdx f${rD},${r(rA)},${r(rB)}`;
    case 598: return 'sync';
    case 20: return `lwarx ${r(rD)},${r(rA)},${r(rB)}`;
    case 84: return `ldarx ${r(rD)},${r(rA)},${r(rB)}`;
    case 150: return `stwcx. ${r(rD)},${r(rA)},${r(rB)}`;
    case 214: return `stdcx. ${r(rD)},${r(rA)},${r(rB)}`;
    case 1014: return `dcbz ${r(rA)},${r(rB)}`;
  }
  if ((xo >>> 1) === 413) { const sh = rB | ((w >>> 1) & 1) << 5; return `sradi${rc} ${r(rA)},${r(rD)},${sh}`; }
  if (XO[xo9]) return `${XO[xo9]}${rc} ${r(rD)},${r(rA)}` + (xo9 === 104 || xo9 === 200 || xo9 === 202 || xo9 === 232 || xo9 === 234 ? '' : `,${r(rB)}`);
  return `op31.${xo} ${rD},${rA},${rB}`;
}
function disfp(w, op) {
  const d = (w >>> 21) & 31, a = (w >>> 16) & 31, b = (w >>> 11) & 31, c = (w >>> 6) & 31, xo5 = (w >>> 1) & 31, xo = (w >>> 1) & 0x3ff;
  const s = op === 59 ? 's' : '';
  const A = { 18: 'fdiv', 20: 'fsub', 21: 'fadd', 22: 'fsqrt', 25: 'fmul', 28: 'fmsub', 29: 'fmadd', 30: 'fnmsub', 31: 'fnmadd', 23: 'fsel' }[xo5];
  if (A) return `${A}${s} f${d},f${a},f${b},f${c}`;
  const X = { 0: 'fcmpu', 32: 'fcmpo', 12: 'frsp', 14: 'fctiw', 15: 'fctiwz', 40: 'fneg', 72: 'fmr', 264: 'fabs', 814: 'fctid', 815: 'fctidz', 846: 'fcfid', 583: 'mffs', 711: 'mtfsf' }[xo];
  if (X) return `${X} f${d},f${a},f${b}`;
  return `fp${op}.${xo}`;
}

function annotate(P, a, w, txt) {
  // branch targets → import names / strings
  let m;
  if ((m = txt.match(/^bl? (0x[0-9a-f]+)/))) {
    const t = parseInt(m[1], 16);
    if (P.stubs[t]) return txt + `   ; ${P.stubs[t].lib}::${P.stubs[t].name}`;
  }
  return txt;
}

function cstr(P, a) {
  if (a <= 0 || a >= P.mem.length) return null;
  let s = ''; for (let k = a; k < P.mem.length && P.mem[k] && s.length < 120; k++) { const c = P.mem[k]; if (c < 9 || (c > 13 && c < 32) || c > 126) return null; s += String.fromCharCode(c); }
  return s.length >= 2 ? s : null;
}

// Simple linear register tracker for annotating addresses (lis/addi/ori/lwz from toc)
function listing(P, start, end) {
  const out = [];
  const regs = {};
  for (let a = start; a < end; a += 4) {
    const w = P.r32(a); let t = dis(w, a); t = annotate(P, a, w, t);
    const op = w >>> 26, rD = (w >>> 21) & 31, rA = (w >>> 16) & 31, simm = sx16(w & 0xffff), imm = w & 0xffff;
    let val;
    if (op === 15) { val = rA === 0 ? (imm << 16) >>> 0 : (regs[rA] !== undefined ? (regs[rA] + (simm << 16)) >>> 0 : undefined); if (rA === 2) val = (P.toc + (simm << 16)) >>> 0; regs[rD] = val; }
    else if (op === 14 || op === 12 || op === 13) { if (rA === 0 && op === 14) regs[rD] = simm >>> 0; else { const base = rA === 2 ? P.toc : regs[rA]; val = base !== undefined ? (base + simm) >>> 0 : undefined; regs[rD] = val; } }
    else if (op === 24) { if (regs[rD] !== undefined) { val = (regs[rD] | imm) >>> 0; } regs[rA] = val; }
    else if (op === 32) { const base = rA === 2 ? P.toc : regs[rA]; if (base !== undefined) { const ea = (base + simm) >>> 0; if (ea < P.mem.length - 4) { val = P.r32(ea); t += `   ; [${hex(ea)}]=${hex(val)}`; } } regs[rD] = val; }
    else if (op === 18 || op === 16 || op === 19) { /* keep */ if (op === 18 && (w & 1)) { for (const k of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0]) delete regs[k]; } }
    else if (op === 31 && ((w >>> 1) & 0x3ff) === 444) { regs[rA] = regs[rD]; val = regs[rD]; }
    else { if ([7, 8, 20, 21, 23, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35, 40, 41, 42, 43, 58].includes(op)) delete regs[op === 31 ? ((w >>> 16) & 31) : (op >= 20 && op <= 30 ? rA : rD)]; if (op === 31) { delete regs[rD]; delete regs[rA]; } }
    if (val !== undefined) { const s = cstr(P, val); if (s) t += `   ; "${s}"`; else if (P.funcs.has(val)) t += `   ; func ${hex(val)}`; else if (P.opd[val] !== undefined) t += `   ; opd->${hex(P.opd[val])}`; }
    out.push(`${a.toString(16).padStart(6, '0')}: ${w.toString(16).padStart(8, '0')}  ${t}`);
  }
  return out.join('\n');
}

// find references (address constants) in text to target address: scan using the tracker per instruction window
function xrefs(P, target) {
  const res = [];
  const T = P.text;
  const regs = {};
  for (let a = T.vaddr; a < T.vaddr + T.filesz; a += 4) {
    const w = P.r32(a); const op = w >>> 26, rD = (w >>> 21) & 31, rA = (w >>> 16) & 31, simm = sx16(w & 0xffff), imm = w & 0xffff;
    let val;
    if (op === 15) { val = rA === 0 ? (imm << 16) >>> 0 : (rA === 2 ? (P.toc + (simm << 16)) >>> 0 : (regs[rA] !== undefined ? (regs[rA] + (simm << 16)) >>> 0 : undefined)); regs[rD] = val; }
    else if (op === 14 || op === 12 || op === 13) { const base = (rA === 0 && op === 14) ? 0 : (rA === 2 ? P.toc : regs[rA]); val = base !== undefined ? (base + simm) >>> 0 : undefined; regs[rD] = val; }
    else if (op === 24) { val = regs[rD] !== undefined ? (regs[rD] | imm) >>> 0 : undefined; regs[rA] = val; }
    else if (op === 32) { const base = rA === 2 ? P.toc : regs[rA]; if (base !== undefined) { const ea = (base + simm) >>> 0; if (ea === target) res.push(a); if (ea < P.mem.length - 4) val = P.r32(ea); } regs[rD] = val; }
    else if (op === 58 && (w & 3) === 0) { const base = rA === 2 ? P.toc : regs[rA]; if (base !== undefined) { const ea = (base + sx16(w & 0xfffc)) >>> 0; if (ea === target) res.push(a); } regs[rD] = undefined; }
    if (val === target) res.push(a);
  }
  // also data pointers
  for (const s of P.segs) for (let a = s.vaddr; a < s.vaddr + s.filesz - 3; a += 4) if (P.r32(a) === target && !(a >= T.vaddr && a < T.vaddr + T.filesz && false)) res.push('data@' + hex(a));
  return [...new Set(res)];
}

function funcStart(P, a) {
  // walk back to previous known function start, or to a 'blr' boundary
  const sorted = [...P.funcs].sort((x, y) => x - y);
  let best = 0; for (const f of sorted) { if (f <= a) best = f; else break; }
  return best;
}
function funcEnd(P, start) {
  const sorted = [...P.funcs].sort((x, y) => x - y);
  for (const f of sorted) if (f > start) return f;
  return P.text.vaddr + P.text.filesz;
}

// bl targets as extra function starts
function addBlTargets(P) {
  const T = P.text;
  for (let a = T.vaddr; a < T.vaddr + T.filesz; a += 4) {
    const w = P.r32(a);
    if ((w >>> 26) === 18 && (w & 3) === 1) {
      let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; const t = (a + li) >>> 0;
      if (t < T.vaddr + T.filesz && !P.stubs[t]) P.funcs.add(t);
    }
  }
}

function findString(P, s) {
  const res = []; const needle = Buffer.from(s + '\0', 'latin1');
  let i = -1; while ((i = P.mem.indexOf(needle, i + 1)) >= 0) res.push(i);
  return res;
}

module.exports = { load, dis, listing, xrefs, funcStart, funcEnd, addBlTargets, findString, hex, cstr, fnid, NIDMAP };
