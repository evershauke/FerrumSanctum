/**
 * Prozeduraler Chiptune-Sequencer. Noten-Strings: 16 Zeichen = 1 Takt (16tel), Leerzeichen werden ignoriert.
 * '.' Pause, '-' halten, '0'-'9','a'-'g' = Stufe der Skala (7 = Oktave). Drums: k Kick, s Snare, h Hat, o offen,
 * x Kick+Hat, y Snare+Hat. Muster wiederholen sich innerhalb des Abschnitts; `prog` verschiebt Bass/Arp/Pad pro Takt.
 */
const SC: Record<string, number[]> = {
  phr: [0, 1, 3, 5, 7, 8, 10], min: [0, 2, 3, 5, 7, 8, 10], har: [0, 2, 3, 5, 7, 8, 11], dor: [0, 2, 3, 5, 7, 9, 10],
};
const D = { half: 'k.......s.......', rock: 'x.h.y.h.x.h.y.h.', drive: 'x.hhy.hhx.hhy.hh', boss: 'x.xhy.hhx.xhy.hy', fill: 'k.k.s.s.ksksssss', sp: 'k.......k.......' };
const B = { slow: '0---------------', eighth: '0.0.0.0.0.0.0.0.', gal: '0.000.000.000.00', oct: '0.0.7.0.0.0.7.0.', six: '0000000000000000', syn: '0..0..0.0..0..0.', half: '0-------0-------' };
const A = { up: '0247424702474247', down: '4.2.0.2.4.2.0.2.', fast: '0.2.4.7.4.2.0.2.', slow: '0...2...4...2...' };
const PAD = '0---------------';

/** [Takte, prog, lead, bass, arp, drums, pad, bell] */
type Sec = [number, string, string, string, string, string, string, string];
interface Def { bpm: number; root: number; sc: string; secs: Sec[] }

const DEFS: Record<string, Def> = {
  title: { bpm: 72, root: 33, sc: 'phr', secs: [
    [4, '0165', '', '', '', '', PAD, '7...4...2...1...'],
    [8, '0165', '4-------2---1---0---------------7-------6---4---5---4---2-------', B.slow, '', D.sp, PAD, '7.......4.......'],
    [8, '0165', '4---5---4---2---1-------0---....7---6---4---2---4---5---7-------', B.half, A.slow, D.half, PAD, ''],
    [4, '0100', '0-------------..', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },
  stage1: { bpm: 132, root: 28, sc: 'phr', secs: [
    [4, '0', '', B.gal, '', D.sp, PAD, ''],
    [8, '0016', '4-.42-.20-.01-.1.2-.24-.45-.54-.2-1-0---........', B.gal, '', D.drive, '', ''],
    [8, '0160', '7---6---4---5---4---2---1---0---7.76.4.54.2.1.0.', B.oct, A.up, D.rock, PAD, '4...............'],
    [4, '0605', '0.2.4.2.0.2.4.5.7---6---4-----------', B.gal, A.fast, D.drive, '', ''],
    [8, '0016', '4-.42-.20-.01-.1.2-.24-.45-.54-.2-1-0---........', B.six, A.up, D.boss, PAD, '7.......4.......'],
  ] },
  stage2: { bpm: 122, root: 25, sc: 'har', secs: [
    [4, '0', '', B.slow, A.slow, '', PAD, '7...............'],
    [8, '0504', '0---2-3-4---3-2-0---2-3-5---4-3-2-0-...........', B.syn, '', D.rock, '', ''],
    [8, '0453', '7---6-5-4---3-4-5---4-3-2-0-0---2---3---4-------', B.eighth, A.down, D.drive, PAD, ''],
    [4, '0505', '4-5-7-5-4-3-2-3-0---------------', B.gal, A.fast, D.rock, PAD, '4...2...0...2...'],
    [8, '0504', '0---2-3-4---3-2-0---2-3-5---4-3-2-0-...........', B.oct, A.up, D.drive, PAD, '7.......4.......'],
  ] },
  stage3: { bpm: 136, root: 26, sc: 'dor', secs: [
    [4, '0', '', B.six, '', D.sp, '', ''],
    [8, '0062', '0.0.2.4.5.4.2.0.-.2.4.7.6.4.2.-.', B.six, '', D.drive, '', ''],
    [8, '0526', '7-.76-.64-.45-.57-.76-.6-4-2-0-.-.-.-.-.-.-.-.', B.gal, A.up, D.boss, PAD, ''],
    [8, '0062', '4---4-5-7---5-4-2---2-4-5---4-2-0---..........', B.oct, A.fast, D.drive, PAD, '7...4...2...0...'],
    [4, '0605', '0.2.4.5.7.5.4.2.0-------------', B.six, A.up, D.boss, '', ''],
  ] },
  stage4: { bpm: 112, root: 29, sc: 'har', secs: [
    [4, '0', '', B.slow, '', '', PAD, '7...............'],
    [8, '0453', '4-------5---4---2-------0---....4---5---7-------6---5---4-------', B.half, A.slow, D.half, PAD, ''],
    [8, '0345', '7---6-5-4---5-6-7---9---7---6---a-------9---7---6---5---4-------', B.eighth, A.up, D.rock, PAD, '4...2...0...2...'],
    [8, '0453', '4---5---7---9---a---9---7---5---4-------2---0---................', B.oct, A.fast, D.drive, PAD, '7.......9.......'],
    [4, '0000', '0-------------..', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },
  boss1: { bpm: 156, root: 28, sc: 'phr', secs: [
    [4, '0100', '', B.six, '', D.boss, '', ''],
    [8, '0160', '7.76.4.67.76.4.6-.4.5.4.2.1.2.4.-.0.-.0.-.-.-.-.', B.six, A.fast, D.boss, '', ''],
    [8, '0610', '4.4.5.4.2.1.2.0.-.7.6.7.9.7.6.4.', B.gal, A.up, D.drive, PAD, '7.......9.......'],
    [4, '0100', '0.2.4.7.9.7.4.2.0.1.2.1.0.-.-.-.', B.six, A.fast, D.boss, '', ''],
  ] },
  boss2: { bpm: 160, root: 25, sc: 'har', secs: [
    [4, '0', '', B.six, A.down, D.boss, '', ''],
    [8, '0504', '0.4.7.4.0.4.7.9.a.9.7.5.4.2.0.-.', B.six, A.fast, D.boss, PAD, ''],
    [8, '0453', '7-.76-.65-.54-.43-.32-.2-0-.-.-.-.-.-.', B.gal, A.up, D.drive, PAD, '7.......4.......'],
    [4, '0505', '0-0-0-0-4-4-5-5-7---------6-5-4-', B.oct, A.fast, D.boss, '', ''],
  ] },
  boss3: { bpm: 168, root: 26, sc: 'min', secs: [
    [4, '0', '', B.six, '', D.boss, PAD, ''],
    [8, '0062', '4.4.7.4.5.5.7.5.4.4.7.9.a.9.7.5.', B.six, A.fast, D.boss, '', '7...............'],
    [8, '0526', '0.7.0.7.0.7.2.7.4.7.4.5.4.2.0.-.', B.gal, A.up, D.drive, PAD, ''],
    [8, '0062', '7-.76-.64-.45-.57-.76-.6-4-2-0-.', B.six, A.fast, D.boss, PAD, '9.......7.......'],
  ] },
  boss4: { bpm: 176, root: 29, sc: 'phr', secs: [
    [4, '0100', '', B.six, A.fast, D.boss, PAD, '7...4...2...1...'],
    [8, '0165', '7.7.8.7.6.4.6.7.9.9.a.9.7.8.7.6.', B.six, A.up, D.boss, '', ''],
    [8, '0610', '4.7.9.7.4.7.a.7.4.7.9.7.6.4.2.1.', B.gal, A.fast, D.boss, PAD, '9...7...4...2...'],
    [4, '0165', '0-------1-------2.2.4.4.5.5.7.7.', B.six, A.fast, D.fill, PAD, ''],
    [8, '0165', '7.7.8.7.6.4.6.7.9.9.a.9.7.8.7.6.', B.six, A.up, D.boss, PAD, '7.......9.......'],
  ] },
  results: { bpm: 84, root: 33, sc: 'dor', secs: [
    [4, '0', '0---2---4---7---', B.slow, '', '', PAD, '7...............'],
    [8, '0453', '7---4---5---4---2---0---2---4---5---4---2-------0-------', B.half, A.slow, D.half, PAD, '4...............'],
    [4, '0', '0-------2---0---', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },
  victory: { bpm: 104, root: 31, sc: 'dor', secs: [
    [4, '0', '0---4---7-------9---7---4---7---', B.half, A.slow, D.half, PAD, '7...............'],
    [8, '0435', '7---9---a---9---7-------4---5---7---6---4---2---4-------0-------', B.eighth, A.up, D.rock, PAD, '7.......4.......'],
    [8, '0453', '4-5-7---9-7-5-4-2---4---7-------9---a---9---7---a-------7-------', B.oct, A.fast, D.drive, PAD, '9...7...4...7...'],
    [4, '0', '7-------------..', B.slow, '', 'k.......k.......', PAD, '7...4...2...0...'],
  ] },
  gameover: { bpm: 56, root: 28, sc: 'phr', secs: [
    [4, '0', '4---------------', '0---------------', '', '', PAD, '7...............'],
    [8, '0165', '4-------2-------1-------0-------', B.slow, '', 'k...............', PAD, '4...............'],
    [4, '0', '0---------------', B.slow, '', '', PAD, '7...............'],
  ] },
};

interface Track { bpm: number; root: number; sc: number[]; secs: Array<{ n: number; p: string[] }> }
const pad16 = (s: string): string => {
  s = s.replace(/\s/g, '');
  return s.length % 16 ? s + '.'.repeat(16 - (s.length % 16)) : s;
};
const tracks: Record<string, Track> = {};
function compile(id: string): Track | null {
  if (tracks[id]) return tracks[id];
  const d = DEFS[id];
  if (!d) return null;
  const secs = d.secs.map((s) => ({ n: s[0], p: (s.slice(1) as string[]).map((x, i) => (i === 0 ? (x || '0') : x ? pad16(x) : '')) }));
  return (tracks[id] = { bpm: d.bpm, root: d.root, sc: SC[d.sc], secs });
}
const dg = (c: number): number => (c >= 97 ? c - 87 : c - 48);
const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

/** Ein laufender Track mit eigener Gain-Stufe (Crossfade). */
class Voice {
  next: number;
  si = 0; bar = 0; st = 0;
  readonly gain: GainNode;
  readonly bassF: BiquadFilterNode;
  constructor(ctx: AudioContext, readonly tr: Track, dest: AudioNode, t0: number) {
    this.gain = ctx.createGain();
    this.gain.connect(dest);
    this.bassF = ctx.createBiquadFilter();
    this.bassF.frequency.value = 700;
    this.bassF.connect(this.gain);
    this.next = t0;
  }
}

export class Sequencer {
  private readonly organ: PeriodicWave;
  private readonly pulse: PeriodicWave;
  private readonly noise: AudioBuffer;
  private cur: Voice | null = null;
  id = 'none';

  constructor(private readonly ctx: AudioContext, private readonly dest: AudioNode) {
    const re = new Float32Array(33), im = new Float32Array(33), im2 = new Float32Array(33);
    [1, 0.5, 0.35, 0.25, 0, 0.15, 0, 0.1].forEach((v, i) => (im[i + 1] = v));
    for (let n = 1; n < 33; n++) im2[n] = Math.sin(n * Math.PI * 0.25) / n;
    this.organ = ctx.createPeriodicWave(re, im);
    this.pulse = ctx.createPeriodicWave(re, im2);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const c = this.noise.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
  }

  play(id: string): void {
    if (id === this.id) return;
    const ctx = this.ctx, now = ctx.currentTime, old = this.cur;
    this.id = id;
    this.cur = null;
    if (old) {
      old.gain.gain.setTargetAtTime(0, now, 0.15);
      setTimeout(() => old.gain.disconnect(), 1500);
    }
    const tr = compile(id);
    if (!tr) return;
    const v = new Voice(ctx, tr, this.dest, now + 0.08);
    v.gain.gain.setValueAtTime(0, now);
    v.gain.gain.linearRampToValueAtTime(1, now + 0.5);
    this.cur = v;
  }

  tick(): void {
    const v = this.cur;
    if (!v) return;
    const dur = 15 / v.tr.bpm;
    while (v.next < this.ctx.currentTime + 0.3) {
      this.step(v, v.next, dur);
      v.next += dur;
      if (++v.st === 16) {
        v.st = 0;
        if (++v.bar >= v.tr.secs[v.si].n) { v.bar = 0; v.si = (v.si + 1) % v.tr.secs.length; }
      }
    }
  }

  private step(v: Voice, t: number, dur: number): void {
    const tr = v.tr, p = tr.secs[v.si].p;
    const i = v.bar * 16 + v.st, sh = dg(p[0].charCodeAt(v.bar % p[0].length));
    const pat = (k: number): number => (p[k] ? p[k].charCodeAt(i % p[k].length) : 46);
    const len = (k: number): number => {
      let n = 1;
      while (v.st + n < 16 && p[k].charCodeAt((i + n) % p[k].length) === 45) n++;
      return n * dur;
    };
    const midi = (d: number, base: number): number => { const o = Math.floor(d / 7); return base + o * 12 + tr.sc[d - o * 7]; };
    const on = (c: number): boolean => c !== 46 && c !== 45;
    let c = pat(1); // Lead
    if (on(c)) this.tone(v.gain, this.organ, hz(midi(dg(c), tr.root + 24)), t, len(1) * 0.95, 0.15, 0.01);
    c = pat(2); // Bass
    if (on(c)) this.tone(v.bassF, null, hz(midi(dg(c) + sh, tr.root)), t, len(2) * 0.9, 0.2, 0.005);
    c = pat(3); // Arp
    if (on(c)) this.tone(v.gain, this.pulse, hz(midi(dg(c) + sh, tr.root + 12)), t, dur * 0.8, 0.07, 0.003);
    c = pat(5); // Pad: Dreiklang
    if (on(c)) for (let k = 0; k < 6; k += 2) this.tone(v.gain, this.organ, hz(midi(dg(c) + sh + k, tr.root + 12)), t, len(5), 0.045, 0.15);
    c = pat(6); // Glocke
    if (on(c)) {
      const f = hz(midi(dg(c), tr.root + 36));
      this.tone(v.gain, null, f, t, 0.9, 0.08, 0.002, 'sine');
      this.tone(v.gain, null, f * 2.76, t, 0.35, 0.04, 0.002, 'sine');
    }
    c = pat(4); // Drums
    if (c === 107 || c === 120) this.kick(v.gain, t);
    if (c === 115 || c === 121) this.hit(v.gain, t, 0.13, 1500, 0.22, 'bandpass');
    if (c === 104 || c === 120 || c === 121) this.hit(v.gain, t, 0.04, 8000, 0.05, 'highpass');
    if (c === 111) this.hit(v.gain, t, 0.15, 8000, 0.05, 'highpass');
  }

  /** wave null = Standard-Typ `type` (Saege fuer Bass). */
  private tone(dest: AudioNode, wave: PeriodicWave | null, f: number, t: number, d: number, vol: number, atk: number, type: OscillatorType = 'sawtooth'): void {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    if (wave) o.setPeriodicWave(wave); else o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.setTargetAtTime(0, t + Math.max(atk, d * 0.7), Math.max(0.02, d * 0.12));
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + d + 0.25);
  }

  private kick(dest: AudioNode, t: number): void {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + 0.2);
  }

  private hit(dest: AudioNode, t: number, d: number, f: number, vol: number, type: BiquadFilterType): void {
    const s = this.ctx.createBufferSource(), fl = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    fl.type = type;
    fl.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(fl).connect(g).connect(dest);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d);
  }
}
