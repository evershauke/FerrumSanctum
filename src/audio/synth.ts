/** Mini-Synth (jsfxr-artig): rendert alle SFX einmalig offline in Float32Arrays. Kein Asset, keine Lizenz. */

/** Sound-IDs = Index in SFX. */
export const Snd = {
  Fire: 0, FireF: 1, Shot: 2, Impact: 3, Clink: 4, ExpS: 5, ExpM: 6, ExpL: 7, BossDie: 8, BossPhase: 9,
  Graze: 10, Pickup: 11, Bomb: 12, Hit: 13, Death: 14, Extra: 15, Warning: 16, Telegraph: 17, EnemyFire: 18,
  Shield: 19, Respawn: 20, Clear: 21, GameOver: 22, Upgrade: 23, Move: 24, Select: 25, Back: 26, Escape: 27, Ignite: 28, Record: 29,
} as const;

/** w: 0 Rechteck, 1 Saege, 2 Rauschen (S&H bei Frequenz f), 3 Sinus, 4 Dreieck. */
interface Sp {
  w: number; f: number; d: number;
  s?: number; o?: number; v?: number; a?: number; dc?: number; duty?: number;
  vib?: number; vh?: number; cr?: number; lp?: number; dist?: number;
}

function layer(b: Float32Array, sr: number, p: Sp): void {
  const n = Math.floor(p.d * sr), o0 = Math.floor((p.o ?? 0) * sr), v = p.v ?? 0.5, dc = p.dc ?? 1.5;
  const a = Math.max(1, Math.floor((p.a ?? 0.002) * sr)), duty = p.duty ?? 0.5, lp = p.lp ?? 1, dist = p.dist ?? 1;
  const cr = p.cr ? 2 ** p.cr : 0, e = (p.s ?? p.f) / p.f;
  let ph = 0, lv = 0, nz = 0;
  for (let i = 0; i < n && o0 + i < b.length; i++) {
    const t = i / n;
    let f = p.f * e ** t;
    if (p.vib) f *= 1 + p.vib * Math.sin(6.2832 * (p.vh ?? 6) * i / sr);
    ph += f / sr;
    if (ph >= 1) { ph -= 1; nz = Math.random() * 2 - 1; }
    let x = p.w === 0 ? (ph < duty ? 1 : -1) : p.w === 1 ? 2 * ph - 1 : p.w === 2 ? nz : p.w === 3 ? Math.sin(6.2832 * ph) : 1 - 4 * Math.abs(ph - 0.5);
    x = Math.max(-1, Math.min(1, x * dist));
    lv += (x - lv) * lp;
    x = cr ? Math.round(lv * cr) / cr : lv;
    b[o0 + i] += x * Math.min(1, i / a) * (1 - t) ** dc * v;
  }
}

const L = (w: number, f: number, d: number, o: Partial<Sp> = {}): Sp => ({ w, f, d, ...o });
/** Transient of a kill: a full-band snap, a falling crack and a low thump; `d` (the thump) grows with size. */
const punch = (d: number): Sp[] => [
  L(2, 12000, 0.012, { v: 0.6, a: 0.0005, dc: 1 }),
  L(0, 900, 0.022, { s: 140, v: 0.45, a: 0.0005 }),
  L(3, 125, d, { s: 32, v: 1.1, dc: 1.1 }),
];
// The noise body fades in over 20 ms so the snap stands in front of it.
const exp = (big: number): Sp[] => [
  L(2, 1400 * big, 0.5 + big * 0.5, { s: 60, a: 0.02, lp: 0.25, cr: 5, dc: 1.6, v: 0.9, dist: 2 }),
  ...punch(0.4 + big * 0.5),
];
const note = (w: number, f: number, o: number, d: number, v = 0.3, x: Partial<Sp> = {}): Sp => L(w, f, d, { o, v, duty: 0.25, dc: 1.2, ...x });
const seq = (w: number, fs: number[], gap: number, d: number, v = 0.3, x: Partial<Sp> = {}): Sp[] => fs.map((f, i) => note(w, f, i * gap, d, v, x));

/** [Dauer s, Schichten] je Sound, Reihenfolge = Snd. */
const DEFS: Array<[number, Sp[]]> = [
  [0.16, [0, 0.04, 0.08, 0.12].map((o) => L(1, 900, 0.035, { s: 350, o, v: 0.22, cr: 6 }))],
  [0.17, [0, 0.055, 0.11].map((o) => L(1, 480, 0.05, { s: 140, o, v: 0.3, cr: 5, dist: 1.5 })).concat([L(0, 70, 0.17, { v: 0.14, dc: 0.3, duty: 0.4 })])],
  [0.06, [L(1, 1100, 0.05, { s: 250, v: 0.4 }), L(2, 4000, 0.03, { v: 0.2 })]],
  // Impact: snap, falling body, a bit of mid crunch. Clink: inharmonic ping without any low end.
  [0.075, [L(2, 8000, 0.008, { v: 0.5, a: 0.0005 }), L(3, 260, 0.07, { s: 85, v: 0.6, a: 0.001, dc: 2 }), L(0, 460, 0.035, { s: 150, v: 0.25, lp: 0.4 })]],
  [0.14, [L(2, 12000, 0.005, { v: 0.25, a: 0.0005 }), L(3, 2350, 0.13, { v: 0.25, dc: 2.5 }), L(3, 3420, 0.1, { v: 0.2, dc: 3 }), L(3, 5230, 0.06, { v: 0.14, dc: 3 })]],
  [0.35, [L(2, 1200, 0.3, { s: 100, a: 0.015, lp: 0.3, dc: 2, v: 0.65, cr: 5 }), ...punch(0.28)]],
  [0.6, exp(0.5)],
  [1.1, exp(1).concat([L(2, 900, 0.7, { s: 40, o: 0.12, lp: 0.2, v: 0.7, cr: 4 })])],
  [3.6, [0, 0.45, 0.9, 1.3, 1.75].flatMap((o): Sp[] => exp(0.9).map((s) => ({ ...s, o, v: (s.v ?? 0.5) * 0.7 })))
    .concat([L(2, 800, 1.6, { s: 30, o: 2.0, lp: 0.15, v: 1, cr: 4, dist: 2, dc: 1.1 }), L(3, 90, 1.6, { s: 20, o: 2.0, v: 1, dc: 0.9 }), L(2, 6000, 0.3, { o: 2.0, v: 0.7 })])],
  [1.0, [L(1, 500, 0.8, { s: 50, v: 0.5, cr: 5, dc: 1 }), L(2, 900, 0.5, { s: 60, lp: 0.3, v: 0.7 }), L(3, 120, 0.7, { s: 30, v: 0.7 }), ...punch(0.45)]],
  [0.04, [L(4, 3200, 0.025, { v: 0.22, dc: 1 })]],
  [0.2, [L(0, 1200, 0.09, { s: 1800, v: 0.3, duty: 0.5 }), L(0, 1800, 0.1, { s: 2400, o: 0.06, v: 0.3, duty: 0.5 })]],
  [2.4, [
    ...[220, 261.6, 329.6, 440].flatMap((f) => [L(1, f, 2.2, { a: 0.5, vib: 0.01, vh: 5, v: 0.14, dc: 0.7, lp: 0.2 }), L(1, f * 1.006, 2.2, { a: 0.5, v: 0.1, dc: 0.7, lp: 0.2 })]),
    L(2, 200, 2.2, { s: 2000, a: 0.8, lp: 0.15, v: 0.5, dc: 0.6 }), L(2, 600, 1.8, { s: 30, o: 0.5, lp: 0.1, v: 0.9, cr: 5 }), L(3, 55, 2, { s: 28, o: 0.4, v: 0.8 })]],
  [0.4, [L(2, 800, 0.35, { s: 80, lp: 0.4, cr: 4, v: 0.9, dist: 2 }), L(1, 220, 0.35, { s: 50, v: 0.6, cr: 4 })]],
  [2.0, [
    L(1, 330, 1.7, { s: 28, vib: 0.2, vh: 28, cr: 4, dist: 4, v: 0.8, dc: 0.8 }), L(0, 150, 1.5, { s: 40, v: 0.4, duty: 0.2, cr: 3 }), L(0, 212, 1.5, { s: 52, v: 0.35, duty: 0.2, cr: 3 }),
    L(2, 1500, 1.2, { s: 40, lp: 0.2, v: 0.8, cr: 4 }), L(3, 100, 1.2, { s: 20, v: 0.9, dc: 0.8 })]],
  [1.1, seq(0, [523, 659, 784, 1047, 1319], 0.09, 0.2, 0.28)],
  [3.1, [
    L(1, 620, 3, { vib: 0.35, vh: 1.3, v: 0.3, dc: 0.15, lp: 0.35 }), L(0, 310, 3, { vib: 0.35, vh: 1.3, v: 0.15, dc: 0.15, duty: 0.3 }),
    ...[0, 0.75, 1.5, 2.25].flatMap((o) => [L(3, 220, 0.7, { o, v: 0.4, dc: 2.5 }), L(3, 607, 0.5, { o, v: 0.2, dc: 3 })])]],
  [0.4, [L(1, 200, 0.35, { s: 1500, a: 0.25, v: 0.25, dc: 0.4, cr: 6 }), L(2, 3000, 0.3, { a: 0.25, v: 0.1, dc: 0.5 })]],
  [0.07, [L(2, 3000, 0.04, { v: 0.2 }), L(0, 520, 0.05, { s: 300, v: 0.15, duty: 0.3 })]],
  [0.5, [L(2, 7000, 0.3, { s: 3000, v: 0.6, dc: 2.5 }), L(0, 2000, 0.25, { s: 400, v: 0.4, duty: 0.2, dc: 2 }), L(3, 150, 0.2, { s: 50, v: 0.5 })]],
  [0.5, [L(3, 200, 0.4, { s: 900, v: 0.5, dc: 0.8 }), L(4, 400, 0.4, { s: 1800, v: 0.3, dc: 0.8 })]],
  [3.0, [
    ...seq(0, [293.7, 349.2, 440, 587.3, 440, 587.3, 698.5, 880], 0.17, 0.3, 0.3).slice(0, 7),
    note(0, 880, 1.2, 1.8, 0.32, { dc: 0.8 }), note(1, 220, 1.2, 1.8, 0.25, { dc: 0.6, lp: 0.3 }), note(1, 330, 1.2, 1.8, 0.2, { dc: 0.6, lp: 0.3 }), note(1, 440, 1.2, 1.8, 0.2, { dc: 0.6, lp: 0.3 })]],
  [3.4, [...seq(1, [330, 311, 294, 220], 0.7, 0.9, 0.3, { dc: 0.9, vib: 0.01, vh: 5, lp: 0.4 }), L(3, 55, 3, { o: 0.5, s: 30, v: 0.6, dc: 0.7 })]],
  [0.7, [...seq(1, [392, 494, 587, 784], 0.1, 0.25, 0.25, { lp: 0.5 }), L(2, 8000, 0.5, { o: 0.2, s: 6000, v: 0.2, dc: 2.5 })]],
  [0.05, [L(0, 600, 0.04, { v: 0.25, duty: 0.25 })]],
  [0.2, [L(0, 700, 0.07, { s: 700, v: 0.3, duty: 0.25 }), L(0, 1050, 0.1, { o: 0.07, v: 0.3, duty: 0.25 })]],
  [0.12, [L(0, 500, 0.1, { s: 220, v: 0.3, duty: 0.25 })]],
  // Boss timeout: a falling two-note horn and a fading rush, unlike any hit or kill sound.
  [1.5, [...seq(1, [392, 294], 0.28, 0.5, 0.35, { lp: 0.3, vib: 0.02 }), L(1, 196, 0.95, { s: 98, o: 0.56, v: 0.4, lp: 0.2, dc: 1 }), L(2, 2500, 1.4, { s: 120, a: 0.2, lp: 0.12, v: 0.35, dc: 1.2 })]],
  // Ignite: a sub thump, a rising turbine whine and a roaring noise wash for the afterburner.
  [1.5, [L(3, 70, 0.5, { s: 30, v: 0.9, dc: 1.2 }), L(1, 140, 1.2, { s: 900, a: 0.5, v: 0.22, lp: 0.3, cr: 6, dc: 0.6 }), L(2, 300, 1.4, { s: 3000, a: 0.35, lp: 0.2, v: 0.6, dc: 1.1 }), L(2, 9000, 0.06, { v: 0.4, a: 0.0005 })]],
  // Record: two bright bell strikes a fifth apart over a soft organ swell, unlike the extra-life arpeggio.
  [1.6, [
    ...[0, 0.16].flatMap((o, i): Sp[] => [L(3, 1175 * 1.5 ** i, 1.2, { o, v: 0.3, dc: 2.2 }), L(3, 2937 * 1.5 ** i, 0.6, { o, v: 0.1, dc: 3 })]),
    ...[587.3, 880].map((f) => L(1, f, 1.3, { o: 0.16, a: 0.15, v: 0.09, dc: 1, lp: 0.25, vib: 0.006, vh: 5 }))]],
];

/** Fixed render rate; WebAudio resamples to the context rate on playback. */
const SR = 48000;
const RAW: Float32Array<ArrayBuffer>[] = [];
let pending: Float32Array<ArrayBuffer> | null = null;
let li = 0;

/** Renders one layer (a few ms) so the work can be spread over idle time. Returns true when all sounds are done. */
export function synthStep(): boolean {
  const k = RAW.length;
  if (k >= DEFS.length) return true;
  const [dur, layers] = DEFS[k];
  const ch = (pending ??= new Float32Array(Math.ceil(dur * SR)));
  if (li < layers.length) layer(ch, SR, layers[li++]);
  if (li >= layers.length) {
    for (let i = 0; i < ch.length; i++) ch[i] = Math.tanh(ch[i] * 1.1); // weicher Limiter pro Sound
    RAW.push(ch);
    pending = null;
    li = 0;
  }
  return RAW.length >= DEFS.length;
}
/** Finishes whatever the idle pre-render has not done yet and wraps the samples in AudioBuffers. */
export function synthSfx(ctx: AudioContext): AudioBuffer[] {
  while (!synthStep());
  return RAW.map((ch) => {
    const buf = ctx.createBuffer(1, ch.length, SR);
    buf.copyToChannel(ch, 0);
    return buf;
  });
}

/** Pre-renders all SFX in small slices while the title screen idles, so the first keypress does not freeze. */
export function prerenderSfx(): void {
  const step = (): void => {
    const t0 = performance.now();
    while (performance.now() - t0 < 8) if (synthStep()) return;
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}
