'use strict';
// Emulador PowerPC64 minimo para ejecutar funciones reales del PRX (big-endian).
// Solo cubre las instrucciones que usan las funciones probadas; lo desconocido lanza error.
const M64 = (1n << 64n) - 1n, M32 = 0xffffffffn;
const sx16 = v => (v << 16) >> 16;
const s64 = v => (v & (1n << 63n)) ? v - (1n << 64n) : v;
const s32 = v => { v &= M32; return (v & 0x80000000n) ? v - 0x100000000n : v; };
const rotl64 = (v, n) => { n = BigInt(n & 63); return ((v << n) | (v >> ((64n - n) & 63n))) & M64; };
const mask64 = (mb, me) => { let m = 0n; if (mb <= me) { for (let i = mb; i <= me; i++) m |= 1n << BigInt(63 - i); } else { for (let i = 0; i <= me; i++) m |= 1n << BigInt(63 - i); for (let i = mb; i < 64; i++) m |= 1n << BigInt(63 - i); } return m; };

class Emu {
  constructor(image, size = 0x400000) {
    this.mem = Buffer.alloc(size); image.copy(this.mem, 0, 0, Math.min(image.length, size));
    this.r = Array(32).fill(0n); this.lr = 0; this.ctr = 0; this.cr = [0, 0, 0, 0, 0, 0, 0, 0];
    this.handlers = new Map(); this.steps = 0; this.tb = 1000n; this.sentinel = 0x3ff000;
  }
  ea(a, d) { return Number(((a ? this.r[a] : 0n) + BigInt(d)) & M32); }
  chk(addr, n) { if (addr < 0 || addr + n > this.mem.length) throw new Error('acceso fuera de memoria 0x' + addr.toString(16)); return addr; }
  r8(a) { return this.mem[this.chk(a, 1)]; } w8(a, v) { this.mem[this.chk(a, 1)] = Number(v & 0xffn); }
  r32(a) { return this.mem.readUInt32BE(this.chk(a, 4)); } w32(a, v) { this.mem.writeUInt32BE(Number(BigInt(v) & M32), this.chk(a, 4)); }
  r64(a) { return this.mem.readBigUInt64BE(this.chk(a, 8)); } w64(a, v) { this.mem.writeBigUInt64BE(BigInt(v) & M64, this.chk(a, 8)); }
  cstr(a) { let s = ''; while (this.mem[a]) s += String.fromCharCode(this.mem[a++]); return s; }
  setCR(f, a, b, signed) { const x = signed ? a : a, y = b; this.cr[f] = (x < y ? 8 : x > y ? 4 : 2); }
  crbit(bi) { return (this.cr[bi >> 2] >> (3 - (bi & 3))) & 1; }
  // llama a una funcion y vuelve cuando retorna
  call(addr, regs = {}) {
    const saveLR = this.lr, sent = this.sentinel; this.sentinel -= 16;
    for (const [k, v] of Object.entries(regs)) this.r[+k] = BigInt(v) & M64;
    this.lr = sent; let pc = addr;
    while (pc !== sent) {
      if (++this.steps > 50_000_000) throw new Error('demasiados pasos');
      const h = this.handlers.get(pc);
      if (h) { h(this); pc = this.lr; continue; }
      pc = this.step(pc);
    }
    this.sentinel += 16; this.lr = saveLR;
    return this.r[3];
  }
  step(pc) {
    const w = this.r32(pc), op = w >>> 26, rD = (w >>> 21) & 31, rA = (w >>> 16) & 31, rB = (w >>> 11) & 31;
    const imm = w & 0xffff, simm = sx16(imm), r = this.r;
    const next = pc + 4;
    const rec = v => this.setCR(0, s64(v), 0n);
    switch (op) {
      case 14: r[rD] = ((rA ? r[rA] : 0n) + BigInt(simm)) & M64; return next;
      case 15: r[rD] = ((rA ? r[rA] : 0n) + (BigInt(simm) << 16n)) & M64; return next;
      case 12: case 13: r[rD] = (r[rA] + BigInt(simm)) & M64; if (op === 13) rec(r[rD]); return next;
      case 24: r[rA] = r[rD] | BigInt(imm); return next;
      case 25: r[rA] = r[rD] | (BigInt(imm) << 16n); return next;
      case 26: r[rA] = r[rD] ^ BigInt(imm); return next;
      case 28: r[rA] = r[rD] & BigInt(imm); rec(r[rA]); return next;
      case 10: { const bf = rD >> 2, L = rD & 1; const a = L ? r[rA] : (r[rA] & M32); this.setCR(bf, a, BigInt(imm)); return next; }
      case 11: { const bf = rD >> 2, L = rD & 1; const a = L ? s64(r[rA]) : s32(r[rA]); this.setCR(bf, a, BigInt(simm)); return next; }
      case 32: r[rD] = BigInt(this.r32(this.ea(rA, simm))); return next;
      case 33: { const e = this.ea(rA, simm); r[rD] = BigInt(this.r32(e)); r[rA] = BigInt(e); return next; }
      case 34: r[rD] = BigInt(this.r8(this.ea(rA, simm))); return next;
      case 36: this.w32(this.ea(rA, simm), r[rD]); return next;
      case 37: { const e = this.ea(rA, simm); this.w32(e, r[rD]); r[rA] = BigInt(e); return next; }
      case 38: this.w8(this.ea(rA, simm), r[rD]); return next;
      case 58: { const ds = sx16(imm & 0xfffc), x = imm & 3, e = this.ea(rA, ds);
        if (x === 0) r[rD] = this.r64(e); else if (x === 1) { r[rD] = this.r64(e); r[rA] = BigInt(e); } else if (x === 2) r[rD] = BigInt.asUintN(64, BigInt(this.mem.readInt32BE(this.chk(e, 4)))); else throw new Error('op58'); return next; }
      case 62: { const ds = sx16(imm & 0xfffc), x = imm & 3, e = this.ea(rA, ds); this.w64(e, r[rD]); if (x === 1) r[rA] = BigInt(e); else if (x !== 0) throw new Error('op62'); return next; }
      case 18: { let li = w & 0x3fffffc; if (li & 0x2000000) li -= 0x4000000; const t = (w & 2) ? li : pc + li; if (w & 1) this.lr = next; return t >>> 0; }
      case 16: { const bo = rD, bi = rA; let bd = w & 0xfffc; if (bd & 0x8000) bd -= 0x10000;
        if (!(bo & 4)) this.ctr = (this.ctr - 1) >>> 0;
        const ctrOk = (bo & 4) || ((this.ctr !== 0) !== !!(bo & 2));
        const condOk = (bo & 16) || (this.crbit(bi) === ((bo >> 3) & 1));
        if (w & 1) this.lr = next;
        return (ctrOk && condOk) ? ((w & 2) ? bd : pc + bd) >>> 0 : next; }
      case 19: { const xo = (w >>> 1) & 0x3ff, bo = rD, bi = rA;
        const condOk = (bo & 16) || (this.crbit(bi) === ((bo >> 3) & 1));
        if (xo === 16) { const t = this.lr; if (w & 1) this.lr = next; return condOk ? t : next; }
        if (xo === 528) { const t = this.ctr; if (w & 1) this.lr = next; return condOk ? t : next; }
        throw new Error('op19 xo ' + xo + ' @0x' + pc.toString(16)); }
      case 21: { const sh = rB, mb = (w >>> 6) & 31, me = (w >>> 1) & 31; const v = r[rD] & M32;
        const rot = ((v << BigInt(sh)) | (v >> BigInt((32 - sh) & 31))) & M32; const dup = (rot << 32n) | rot;
        r[rA] = dup & mask64(mb + 32, me + 32); if (w & 1) rec(r[rA]); return next; }
      case 30: { const xo = (w >>> 2) & 7, sh = rB | (((w >>> 1) & 1) << 5), m = ((w >>> 6) & 31) | (((w >>> 5) & 1) << 5);
        const v = rotl64(r[rD], sh);
        if (xo === 0) r[rA] = v & mask64(m, 63); else if (xo === 1) r[rA] = v & mask64(0, m); else throw new Error('op30 ' + xo);
        if (w & 1) rec(r[rA]); return next; }
      case 31: {
        const xo = (w >>> 1) & 0x3ff, rc = w & 1;
        switch (xo) {
          case 0: { const bf = rD >> 2, L = rD & 1; this.setCR(bf, L ? s64(r[rA]) : s32(r[rA]), L ? s64(r[rB]) : s32(r[rB])); return next; }
          case 32: { const bf = rD >> 2, L = rD & 1; this.setCR(bf, L ? r[rA] : r[rA] & M32, L ? r[rB] : r[rB] & M32); return next; }
          case 87: r[rD] = BigInt(this.r8(Number((( rA ? r[rA] : 0n) + r[rB]) & M32))); return next;
          case 23: r[rD] = BigInt(this.r32(Number(((rA ? r[rA] : 0n) + r[rB]) & M32))); return next;
          case 151: this.w32(Number(((rA ? r[rA] : 0n) + r[rB]) & M32), r[rD]); return next;
          case 215: this.w8(Number(((rA ? r[rA] : 0n) + r[rB]) & M32), r[rD]); return next;
          case 266: r[rD] = (r[rA] + r[rB]) & M64; if (rc) rec(r[rD]); return next;
          case 8: r[rD] = (r[rB] - r[rA]) & M64; if (rc) rec(r[rD]); return next;          // subfc (sin acarreo)
          case 10: r[rD] = (r[rA] + r[rB]) & M64; if (rc) rec(r[rD]); return next;         // addc (sin acarreo)
          case 26: { const v = Number(r[rD] & M32); let n = 0; while (n < 32 && !((v >>> (31 - n)) & 1)) n++; r[rA] = BigInt(n); if (rc) rec(r[rA]); return next; } // cntlzw
          case 40: r[rD] = (r[rB] - r[rA]) & M64; if (rc) rec(r[rD]); return next;
          case 444: r[rA] = r[rD] | r[rB]; if (rc) rec(r[rA]); return next;
          case 316: r[rA] = r[rD] ^ r[rB]; if (rc) rec(r[rA]); return next;
          case 986: r[rA] = BigInt.asUintN(64, s32(r[rD])); if (rc) rec(r[rA]); return next;
          case 235: r[rD] = BigInt.asUintN(64, s32(r[rA]) * s32(r[rB])); return next;
          case 459: { const b = r[rB] & M32; r[rD] = b ? (r[rA] & M32) / b : 0n; return next; }
          case 339: { const spr = rA | (rB << 5); r[rD] = BigInt(spr === 8 ? this.lr : spr === 9 ? this.ctr : (() => { throw new Error('mfspr ' + spr); })()); return next; }
          case 467: { const spr = rA | (rB << 5); if (spr === 8) this.lr = Number(r[rD] & M32); else if (spr === 9) this.ctr = Number(r[rD] & M32); else throw new Error('mtspr ' + spr); return next; }
          case 371: this.tb += 12345n; r[rD] = this.tb; return next;
          default: throw new Error('op31 xo ' + xo + ' @0x' + pc.toString(16));
        }
      }
      default: throw new Error('op ' + op + ' no soportado @0x' + pc.toString(16) + ' (' + w.toString(16) + ')');
    }
  }
}
module.exports = { Emu };
