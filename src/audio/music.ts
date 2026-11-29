/**
 * Prozeduraler Chiptune-Sequencer (eigene Kompositionen, keine Samples).
 *
 * Noten-Strings: 16 Zeichen = 1 Takt (16tel), Leerzeichen trennen nur optisch. '.' Pause, '-' halten,
 * '0'-'9','a'-'g' = Stufe der Skala (7 = Oktave). Ein Muster laeuft innerhalb seines Abschnitts im Kreis,
 * `prog` (1 Zeichen pro Takt) verschiebt Bass/Arp/Pad auf die Akkordstufe; die Melodie wird ausgeschrieben.
 * Drums: k Kick, s Snare, h Hat, o offene Hat, x Kick+Hat, y Snare+Hat, t Tom, c Crash+Kick, r Riser (1 Takt).
 */
const SC: Record<string, number[]> = {
  phr: [0, 1, 3, 5, 7, 8, 10], min: [0, 2, 3, 5, 7, 8, 10], har: [0, 2, 3, 5, 7, 8, 11], dor: [0, 2, 3, 5, 7, 9, 10],
};

// Drum-Takte
const HATS = 'h...h...h...h.h.';
const SOFT = 'k.......h.......';
const HALF = 'k.......s.......';
const GHOST = 'k.....h.s.....h.';
const ROCK = 'x.h.y.h.x.h.y.h.';
const DRIVE = 'x.hhy.hhx.hhy.hh';
const MARCH = 'x.h.y.hsx.h.y.ss';
const BOSS = 'x.xhy.hhx.xhy.hy';
const BLAST = 'xhyhxhyhxhyhxhyh';
const CRASH = 'c.h.y.h.x.h.y.h.';
const CRASHB = 'c.xhy.hhx.xhy.hy';
const FILL = 'y.s.t.t.s.t.ttss';
const RISE = 'r...............';
// Bass
const B = {
  slow: '0---------------', half: '0-------0-------', eighth: '0.0.0.0.0.0.0.0.', gal: '0.000.000.000.00',
  oct: '0.0.7.0.0.0.7.0.', six: '0000000000000000', syn: '0..0..0.0..0..0.', boct: '0707070707070707',
  pump: '0070007000700707', walk: '0---4---7---4---',
};
// Arpeggien
const A = {
  up: '0247424702474247', down: '4.2.0.2.4.2.0.2.', fast: '0.2.4.7.4.2.0.2.', slow: '0...2...4...2...',
  rapid: '0247024702470247', bell: '7.4.2.0.........',
};
const PAD = '0---------------';

type Wave = 'p12' | 'p25' | 'p50' | 'organ' | 'saw' | 'tri';
/** [Takte, prog, lead, bass, arp, drums, pad, bell] */
type Sec = [number, string, string, string, string, string, string, string];
export interface MusicDef {
  bpm: number; root: number; sc: string;
  lead: Wave;
  /** Zweite Stimme: gleiche Melodie um so viele Skalenstufen versetzt (z. B. -2 = Terz darunter). */
  harm?: number;
  /** Portamento der Melodie (Bossriffs). */
  glide?: boolean;
  /** Sendepegel Echo (punktierte Achtel) und Hall fuer Melodie, Pad und Glocke. */
  echo: number; rev: number;
  /** Einschwingzeit der Pads in s (lang = Atmosphaere). */
  padAtk: number;
  /** Zwischenspiel (Mid-Boss): das vorherige Stueck pausiert und laeuft danach an derselben Stelle weiter. */
  interlude?: boolean;
  secs: Sec[];
}

export const MUSIC: Record<string, MusicDef> = {
  // Titel: Kathedrale im Nebel, Orgel und Glocke, viel Hall.
  title: { bpm: 68, root: 33, sc: 'phr', lead: 'organ', echo: 0.3, rev: 0.7, padAtk: 1.2, secs: [
    [4, '0165', '', '', '', '', PAD, '7...4...2...1... 5...3...1...0... 6...3...1...6... 5...2...0...4...'],
    [8, '0165', '7-------5---4--- 3-------1------- 6-------8---6--- 5---------------' +
      ' 7---8---7---5--- 8-------a---8--- a-------8---6--- 5-------4-------', B.slow, '', SOFT, PAD, ''],
    [8, '0165', '', B.half, A.slow, HATS, PAD, '7.......4....... 8.......5....... 6.......3....... 5.......0.......'],
    [4, '0100', '7---------------', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },

  // Stage 1: brennende Fabrikwelt. Dunkles Phrygisch, treibender Puls.
  stage1: { bpm: 132, root: 28, sc: 'phr', lead: 'p25', echo: 0.25, rev: 0.3, padAtk: 0.6, secs: [
    [4, '0516', '', B.slow, A.slow, HATS, PAD, '7.......4....... 5.......0....... 8.......5....... 6.......3.......'],
    [8, '0516', '7-.7-.4-5-4-2-0- 0-.0-.2-5---4--- 1---3---5-.53-1- 6-------5-4-3-1-', B.gal, '', DRIVE, '', ''],
    [8, '3456', '7---5---3-5-7--- 8---6---4-6-8--- 9---7---5-7-9-a- 8-------7-5-3-1-', B.oct, A.up, ROCK, PAD, '7...............'],
    [4, '0000', '', B.slow, A.bell, GHOST, PAD, '7...4...2...0...'],
    [8, '0516', '7-.7-.4-5-4-2-0- 0-.0-.2-5---4--- 1---3---5-.53-1- 6-------5-4-3-1-', B.pump, A.rapid, CRASH + DRIVE + DRIVE + FILL, PAD, ''],
  ] },

  // Stage 2: Truemmerfeld. Harmonisch Moll, viel Echo, leere Weite, Glockenarpeggien.
  stage2: { bpm: 116, root: 25, sc: 'har', lead: 'p12', echo: 0.45, rev: 0.5, padAtk: 1.0, secs: [
    [4, '0504', '', B.slow, A.bell, '', PAD, '7...6...4...2...'],
    [8, '0534', '4-------3-2-0--- 5-------4---2--- 3---5---7---5--- 6-------4-------', B.syn, A.slow, GHOST, PAD, ''],
    [8, '0534', '7---6---4---2--- 7---9---a---9--- 8---7---5---3--- 6-----7-6-4-2---', B.eighth, A.down, ROCK, PAD, '7.......4.......'],
    [4, '5404', '', B.walk, A.up, HATS, PAD, '9...7...5...4...'],
    [8, '0534', '4-------3-2-0--- 5-------4---2--- 3---5---7---5--- 6-------4-------', B.oct, A.up, DRIVE, PAD, '7.......4.......'],
  ] },

  // Stage 3: Asteroidenfestung. Marsch, Dorisch, kantige Saege.
  stage3: { bpm: 138, root: 26, sc: 'dor', lead: 'saw', echo: 0.2, rev: 0.25, padAtk: 0.4, secs: [
    [4, '0', '', B.six, '', MARCH, '', ''],
    [8, '0062', '0.0.2.4.5.4.2.0. 0.0.2.4.7---4--- 6.6.8.a.8---6--- 2-4-5-4-2---0---', B.six, '', MARCH, '', ''],
    [8, '3404', '5---3---5-7-a--- 6---4---6-8-b--- 7---4---2-4-7--- 4---6---8-9-b---', B.gal, A.up, DRIVE, PAD, ''],
    [4, '0000', '', B.half, A.slow, HALF, PAD, '7...4...2...0...'],
    [8, '0062', '0.0.2.4.5.4.2.0. 0.0.2.4.7---4--- 6.6.8.a.8---6--- 2-4-5-4-2---0---', B.boct, A.rapid, CRASH + MARCH + MARCH + FILL, PAD, ''],
  ] },

  // Stage 4: Kathedralen-Schiff. Orgel, Chor-Pads, langsamer Puls, grosser Hall.
  stage4: { bpm: 108, root: 29, sc: 'har', lead: 'organ', echo: 0.3, rev: 0.65, padAtk: 1.0, secs: [
    [4, '0453', '', B.slow, '', '', PAD, '7...4...2...0... 8...6...4...1... 7...5...2...0... 6...4...2...0...'],
    [8, '0453', '4-------5---4--- 2-------0------- 4---5---7------- 6---5---4-------', B.half, A.slow, HALF, PAD, ''],
    [8, '0345', '7---6-5-4---5-6- 7---9---7---6--- a-------9---7--- 6---5---4-------', B.eighth, A.up, ROCK, PAD, '4...2...0...2...'],
    [8, '0453', '4---5---7---9--- a---9---7---5--- 4-------2---0--- ................', B.oct, A.fast, DRIVE, PAD, '7.......9.......'],
    [4, '0000', '0---------------', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },

  // Mid-Bosse: kurz, nervoes, Chromatik ueber Orgelpunkt.
  midboss: { bpm: 150, root: 28, sc: 'phr', lead: 'p25', harm: -2, echo: 0.2, rev: 0.3, padAtk: 0.2, interlude: true, secs: [
    [2, '0', '', B.six, '', RISE + FILL, '', ''],
    [8, '0010', '0.1.0.4.0.1.0.5. 0.1.0.4.0.7.5.4. 0.1.0.4.0.1.0.5. 7.7.8.7.5.4.1.0.', B.pump, A.fast, CRASHB + BOSS + BOSS + FILL, '', ''],
    [8, '5616', '5---4---5---7--- 6---5---6---8--- 8---7---5---4--- 3---1---0-------', B.oct, A.rapid, BOSS, PAD, ''],
  ] },

  // Boss 1: Geschuetzplattform. Oktavbass, Riff, dann aufsteigende Hymne mit Terz.
  boss1: { bpm: 156, root: 28, sc: 'phr', lead: 'saw', harm: -2, glide: true, echo: 0.2, rev: 0.3, padAtk: 0.3, secs: [
    [4, '0', '', B.six, '', SOFT + SOFT + 'k...k...k...kkkk' + RISE, '', ''],
    [8, '0056', '0.0.4.0.7.0.6.4. 0.0.4.0.7.0.8.7. 5.5.9.5.c.5.b.9. 6.6.a.6.d.c.a.8.', B.boct, A.fast, CRASHB + BOSS + BOSS + FILL, '', ''],
    [8, '0516', '7-------5---4--- 5-------7---9--- 8-------a---8--- a-------8---6---', B.pump, A.rapid, CRASH + DRIVE + DRIVE + DRIVE, PAD, '7...............'],
    [4, '0000', '', B.half, A.bell, HALF + HALF + HALF + RISE, PAD, '7...4...1...0...'],
    [8, '0056', '0.0.4.0.7.0.6.4. 0.0.4.0.7.0.8.7. 5.5.9.5.c.5.b.9. 6.6.a.6.d.c.a.8.', B.boct, A.rapid, CRASHB + BLAST + BOSS + FILL, PAD, ''],
  ] },

  // Boss 2: Schlachtkreuzer-Wrack. Harmonisch Moll, schwerer Galopp, Echo-Leads.
  boss2: { bpm: 160, root: 25, sc: 'har', lead: 'p12', harm: -2, glide: true, echo: 0.3, rev: 0.35, padAtk: 0.3, secs: [
    [4, '0', '', B.six, A.down, SOFT + SOFT + 'k.k.k.k.kkkkssss' + RISE, '', ''],
    [8, '0504', '0.4.7.4.0.4.7.9. 5.7.9.7.5.7.9.c. 0.4.7.4.0.4.7.9. a.9.7.6.7---.... ', B.gal, A.fast, CRASHB + BOSS + BOSS + FILL, '', ''],
    [8, '0453', '7---6---7---9--- a-------9---7--- 7---5---4---2--- 6-------7-------', B.boct, A.rapid, CRASH + DRIVE + DRIVE + DRIVE, PAD, '7.......4.......'],
    [4, '5555', '', B.walk, A.up, GHOST + GHOST + GHOST + RISE, PAD, '9...7...5...4...'],
    [8, '0504', '0.4.7.4.0.4.7.9. 5.7.9.7.5.7.9.c. 0.4.7.4.0.4.7.9. a.9.7.6.7---.... ', B.boct, A.rapid, CRASHB + BLAST + BOSS + FILL, PAD, ''],
  ] },

  // Boss 3: Festungskern. Moll, Maschinen-Sechzehntel, ruhelose Stakkato-Melodie.
  boss3: { bpm: 168, root: 26, sc: 'min', lead: 'p25', harm: -3, glide: true, echo: 0.2, rev: 0.25, padAtk: 0.2, secs: [
    [4, '0', '', B.six, A.rapid, 'x.x.x.x.x.x.x.x.' + 'x.x.x.x.x.x.x.x.' + 'xxxxxxxxxxxxxxxx' + RISE, '', ''],
    [8, '0062', '4.4.7.4.5.5.7.5. 4.4.7.9.a.9.7.5. 6.6.8.6.a.a.8.6. 2.4.5.4.2.0.2---', B.six, A.fast, CRASHB + BOSS + BOSS + FILL, '', '7...............'],
    [8, '5340', '0.7.0.7.0.7.2.7. 3.a.3.a.3.a.5.a. 4.b.4.b.4.b.6.b. 7---6---4---2---', B.boct, A.up, CRASH + BLAST + DRIVE + BLAST, PAD, ''],
    [4, '0000', '', B.half, A.slow, HALF + HALF + HALF + RISE, PAD, '9.......7.......'],
    [8, '0062', '4.4.7.4.5.5.7.5. 4.4.7.9.a.9.7.5. 6.6.8.6.a.a.8.6. 2.4.5.4.2.0.2---', B.pump, A.rapid, CRASHB + BLAST + BOSS + FILL, PAD, '9.......7.......'],
  ] },

  // Boss 4: Pontifex. Orgel gegen Saege, Phrygisch, Choral mit Doppelzeit-Drums.
  boss4: { bpm: 176, root: 29, sc: 'phr', lead: 'organ', harm: -2, glide: true, echo: 0.25, rev: 0.5, padAtk: 0.4, secs: [
    [4, '0100', '7-------8------- 7-------4------- 7-------8------- 9-------a-------', B.slow, '', '.'.repeat(48) + RISE, PAD, '7...............'],
    [8, '0165', '7.7.8.7.6.4.6.7. 9.9.a.9.7.8.7.6. 7.7.8.7.6.4.6.7. 4.4.5.4.3.1.0---', B.boct, A.fast, CRASHB + BOSS + BOSS + FILL, '', ''],
    [8, '0610', '4.7.9.7.4.7.a.7. 4.7.9.7.6.4.2.1. 4.7.9.7.4.7.a.7. b-------a---8---', B.pump, A.rapid, CRASH + BLAST + BLAST + BLAST, PAD, '9...7...4...2...'],
    [4, '0165', '0-------1------- 2-------4------- 5-------6------- 7-------8-------', B.slow, '', HALF + HALF + HALF + RISE, PAD, '7...4...2...1...'],
    [8, '0165', '7.7.8.7.6.4.6.7. 9.9.a.9.7.8.7.6. 7.7.8.7.6.4.6.7. 4.4.5.4.3.1.0---', B.boct, A.rapid, CRASHB + BLAST + BOSS + FILL, PAD, '7.......9.......'],
  ] },

  results: { bpm: 84, root: 33, sc: 'dor', lead: 'p50', echo: 0.35, rev: 0.5, padAtk: 0.8, secs: [
    [4, '0', '0---2---4---7---', B.slow, '', '', PAD, '7...............'],
    [8, '0453', '7---4---5---4--- 2---0---2---4--- 5---4---2------- 0---------------', B.half, A.slow, HALF, PAD, '4...............'],
    [4, '0', '0-------2---0---', B.slow, '', '', PAD, '7...4...2...0...'],
  ] },
  victory: { bpm: 104, root: 31, sc: 'dor', lead: 'p25', harm: -2, echo: 0.3, rev: 0.45, padAtk: 0.5, secs: [
    [4, '0', '0---4---7------- 9---7---4---7---', B.half, A.slow, HALF, PAD, '7...............'],
    [8, '0435', '7---9---a---9--- 7-------4---5--- 7---6---4---2--- 4-------0-------', B.eighth, A.up, ROCK, PAD, '7.......4.......'],
    [8, '0453', '4-5-7---9-7-5-4- 2---4---7------- 9---a---9---7--- a-------7-------', B.oct, A.fast, CRASH + DRIVE + DRIVE + FILL, PAD, '9...7...4...7...'],
    [4, '0', '7-------------..', B.slow, '', SOFT, PAD, '7...4...2...0...'],
  ] },
  gameover: { bpm: 56, root: 28, sc: 'phr', lead: 'organ', echo: 0.35, rev: 0.7, padAtk: 1.2, secs: [
    [4, '0', '4---------------', '0---------------', '', '', PAD, '7...............'],
    [8, '0165', '4-------2------- 1-------0-------', B.slow, '', 'k...............', PAD, '4...............'],
    [4, '0', '0---------------', B.slow, '', '', PAD, '7...............'],
  ] },
};

interface Track { d: MusicDef; sc: number[]; secs: Array<{ n: number; p: string[] }> }
const strip = (s: string): string => s.replace(/\s/g, '');
const tracks: Record<string, Track> = {};
function compile(id: string): Track | null {
  if (tracks[id]) return tracks[id];
  const d = MUSIC[id];
  if (!d) return null;
  const secs = d.secs.map((s) => ({ n: s[0], p: (s.slice(1) as string[]).map((x, i) => (i === 0 ? x || '0' : strip(x))) }));
  return (tracks[id] = { d, sc: SC[d.sc], secs });
}
const dg = (c: number): number => (c >= 97 ? c - 87 : c - 48);
const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

/** Checks every pattern: whole bars, known characters, scale exists. Returns a list of problems (empty = ok). */
export function checkMusic(): string[] {
  const bad: string[] = [];
  for (const [id, d] of Object.entries(MUSIC)) {
    if (!SC[d.sc]) bad.push(`${id}: scale ${d.sc}`);
    d.secs.forEach((s, k) => {
      (s.slice(2) as string[]).forEach((x, lane) => {
        const p = strip(x);
        if (p.length % 16) bad.push(`${id} sec ${k} lane ${lane}: ${p.length} steps`);
        const ok = lane === 3 ? /^[kshoxytcr.]*$/ : /^[0-9a-g.-]*$/;
        if (!ok.test(p)) bad.push(`${id} sec ${k} lane ${lane}: bad char`);
      });
      if (!/^[0-9a-g]*$/.test(s[1])) bad.push(`${id} sec ${k}: prog`);
    });
  }
  return bad;
}

/** Ein laufender Track mit eigener Gain-Stufe (Crossfade); `wet` speist Echo und Hall. */
class Voice {
  next: number;
  si = 0; bar = 0; st = 0;
  lastLead = 0;
  readonly gain: GainNode;
  readonly wet: GainNode;
  readonly bassF: BiquadFilterNode;
  constructor(ctx: BaseAudioContext, readonly id: string, readonly tr: Track, dest: AudioNode, echo: AudioNode, rev: AudioNode, t0: number) {
    this.gain = ctx.createGain();
    this.gain.connect(dest);
    this.wet = ctx.createGain();
    this.wet.connect(this.gain);
    const e = ctx.createGain(), r = ctx.createGain();
    e.gain.value = tr.d.echo;
    r.gain.value = tr.d.rev;
    this.wet.connect(e).connect(echo);
    this.wet.connect(r).connect(rev);
    this.bassF = ctx.createBiquadFilter();
    this.bassF.frequency.value = 700;
    this.bassF.connect(this.gain);
    this.next = t0;
  }
}

export class Sequencer {
  private readonly waves: Record<Wave, PeriodicWave | OscillatorType>;
  private readonly noise: AudioBuffer;
  private readonly echoIn: GainNode;
  private readonly echoDelay: DelayNode;
  private readonly revIn: GainNode;
  private cur: Voice | null = null;
  /** Stelle des Stuecks, das ein Zwischenspiel unterbrochen hat (Abschnitt, Takt). */
  private held: { id: string; si: number; bar: number } | null = null;
  id = 'none';

  constructor(private readonly ctx: BaseAudioContext, private readonly dest: AudioNode) {
    const pw = (duty: number): PeriodicWave => {
      const re = new Float32Array(48), im = new Float32Array(48);
      for (let n = 1; n < 48; n++) im[n] = Math.sin(n * Math.PI * duty) / n;
      return ctx.createPeriodicWave(re, im);
    };
    const re = new Float32Array(33), im = new Float32Array(33);
    [1, 0.5, 0.35, 0.25, 0, 0.15, 0, 0.1].forEach((v, i) => (im[i + 1] = v));
    this.waves = { p12: pw(0.125), p25: pw(0.25), p50: pw(0.5), organ: ctx.createPeriodicWave(re, im), saw: 'sawtooth', tri: 'triangle' };
    const sr = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, sr, sr);
    const c = this.noise.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;

    // Echo: feedback delay, darker each repeat.
    this.echoIn = ctx.createGain();
    this.echoDelay = ctx.createDelay(2);
    const fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    fb.gain.value = 0.38;
    lp.frequency.value = 2400;
    this.echoIn.connect(this.echoDelay).connect(lp).connect(fb).connect(this.echoDelay);
    lp.connect(dest);
    // Hall: synthetic impulse response (decaying stereo noise), no asset needed.
    const len = Math.floor(sr * 2.6), ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    this.revIn = ctx.createGain();
    this.revIn.gain.value = 0.5;
    this.revIn.connect(conv).connect(dest);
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
    const resume = this.held?.id === id ? this.held : null;
    this.held = tr?.d.interlude && old && !old.tr.d.interlude ? { id: old.id, si: old.si, bar: old.bar } : tr?.d.interlude ? this.held : null;
    if (!tr) return;
    this.echoDelay.delayTime.setValueAtTime((15 / tr.d.bpm) * 3, now); // dotted eighth
    const v = new Voice(ctx, id, tr, this.dest, this.echoIn, this.revIn, now + 0.08);
    if (resume) { v.si = resume.si; v.bar = resume.bar; } // continue at the start of the interrupted bar
    v.gain.gain.setValueAtTime(0, now);
    v.gain.gain.linearRampToValueAtTime(1, now + 0.5);
    this.cur = v;
  }

  /** Schedules notes up to `ahead` seconds past the context clock (larger values for offline rendering). */
  tick(ahead = 0.3): void {
    const v = this.cur;
    if (!v) return;
    const dur = 15 / v.tr.d.bpm;
    while (v.next < this.ctx.currentTime + ahead) {
      this.step(v, v.next, dur);
      v.next += dur;
      if (++v.st === 16) {
        v.st = 0;
        if (++v.bar >= v.tr.secs[v.si].n) { v.bar = 0; v.si = (v.si + 1) % v.tr.secs.length; }
      }
    }
  }

  private step(v: Voice, t: number, dur: number): void {
    const tr = v.tr, d = tr.d, p = tr.secs[v.si].p;
    const i = v.bar * 16 + v.st, sh = dg(p[0].charCodeAt(v.bar % p[0].length));
    const pat = (k: number): number => (p[k] ? p[k].charCodeAt(i % p[k].length) : 46);
    const len = (k: number): number => {
      let n = 1;
      while (p[k].charCodeAt((i + n) % p[k].length) === 45 && n < 32) n++;
      return n * dur;
    };
    const midi = (deg: number, base: number): number => { const o = Math.floor(deg / 7); return base + o * 12 + tr.sc[deg - o * 7]; };
    const on = (c: number): boolean => c !== 46 && c !== 45;
    let c = pat(1); // Melodie (+ zweite Stimme)
    if (on(c)) {
      const l = len(1), f = hz(midi(dg(c), d.root + 24));
      this.lead(v, d.lead, f, t, l, 0.13, d.glide ? v.lastLead : 0);
      if (d.harm) this.lead(v, d.lead === 'organ' ? 'p25' : 'p50', hz(midi(dg(c) + d.harm, d.root + 24)), t, l, 0.06, 0);
      v.lastLead = f;
    }
    c = pat(2); // Bass
    if (on(c)) this.tone(v.bassF, 'sawtooth', hz(midi(dg(c) + sh, d.root)), t, len(2) * 0.9, 0.2, 0.005);
    c = pat(3); // Arp
    if (on(c)) this.tone(v.gain, this.waves.p25, hz(midi(dg(c) + sh, d.root + 12)), t, dur * 0.8, 0.06, 0.003);
    c = pat(5); // Pad: Dreiklang, leicht verstimmt doppelt
    if (on(c)) {
      const l = len(5);
      for (let k = 0; k < 6; k += 2) {
        const f = hz(midi(dg(c) + sh + k, d.root + 12));
        this.tone(v.wet, this.waves.organ, f, t, l, 0.03, d.padAtk);
        this.tone(v.wet, 'triangle', f * 1.004, t, l, 0.025, d.padAtk);
      }
    }
    c = pat(6); // Glocke
    if (on(c)) {
      const f = hz(midi(dg(c), d.root + 36));
      this.tone(v.wet, 'sine', f, t, 0.9, 0.08, 0.002);
      this.tone(v.wet, 'sine', f * 2.76, t, 0.35, 0.035, 0.002);
    }
    c = pat(4); // Drums
    if (c === 107 || c === 120 || c === 99) this.kick(v.gain, t);
    if (c === 115 || c === 121) { this.hit(v.gain, t, 0.13, 1500, 0.22, 'bandpass'); this.tone(v.gain, 'triangle', 190, t, 0.06, 0.12, 0.001); }
    if (c === 104 || c === 120 || c === 121) this.hit(v.gain, t, 0.04, 8000, 0.05, 'highpass');
    if (c === 111) this.hit(v.gain, t, 0.15, 8000, 0.05, 'highpass');
    if (c === 116) this.tom(v.gain, t);
    if (c === 99) this.hit(v.wet, t, 1.4, 5000, 0.12, 'highpass');
    if (c === 114) this.riser(v.gain, t, dur * 16);
  }

  /** Melodie-Stimme: optionales Portamento vom letzten Ton, verzoegertes Vibrato bei langen Noten. */
  private lead(v: Voice, w: Wave, f: number, t: number, d: number, vol: number, from: number): void {
    const o = this.tone(v.wet, this.waves[w], f, t, d * 0.95, vol, 0.008);
    if (from > 0 && from !== f) {
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.045);
    }
    if (d >= 0.3) {
      const lfo = this.ctx.createOscillator(), depth = this.ctx.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.4, d * 0.6));
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + d + 0.25);
    }
  }

  private tone(dest: AudioNode, wave: PeriodicWave | OscillatorType, f: number, t: number, d: number, vol: number, atk: number): OscillatorNode {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    if (typeof wave === 'string') o.type = wave as OscillatorType; else o.setPeriodicWave(wave);
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(atk, d * 0.8));
    g.gain.setTargetAtTime(0, t + Math.max(Math.min(atk, d * 0.8), d * 0.7), Math.max(0.02, d * 0.12));
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + d + 0.25);
    return o;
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

  private tom(dest: AudioNode, t: number): void {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(70, t + 0.2);
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + 0.25);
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

  /** Rauschen, das ueber einen Takt anschwillt und nach oben filtert: Ankuendigung des naechsten Abschnitts. */
  private riser(dest: AudioNode, t: number, d: number): void {
    const s = this.ctx.createBufferSource(), fl = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    s.loop = true;
    fl.type = 'bandpass';
    fl.Q.value = 3;
    fl.frequency.setValueAtTime(300, t);
    fl.frequency.exponentialRampToValueAtTime(7000, t + d);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + d);
    s.connect(fl).connect(g).connect(dest);
    s.start(t);
    s.stop(t + d);
  }
}
