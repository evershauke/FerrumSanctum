import { Container, type Sprite } from 'pixi.js';
import { GRAZE_CHARGE_FULL, POINT_BLANK_FACTOR, TICK_HZ } from '../sim/tuning';
import { Ev } from '../core/events';
import type { World } from '../sim/world';
import { COL, GLYPH_H, ICON, Label, mix, rect } from './font';
import { lang, t, tf, tk, type Key } from '../i18n';
import { settings } from './save';
import { clearOfShip, shipDim } from '../render/ship-dim';

const STRIPES = 36;
const STRIPE_W = 12;
const BAR_W = 140;
const BAR_X = 122;
const NAME_MS = 3200;
const CALLOUT_MS = 1000;
const GRAZE_W = 36;
/** Multiplier colors ×1 … ×8: cold bone to bright white-hot. */
const MULT_COLORS = [COL.boneDark, COL.bone, COL.boneLight, COL.bronzeLight, COL.fire, COL.fireLight, COL.pinkCore, COL.white];

export function fmt(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'de' ? '.' : ',');
}

const TIP_MS = 4500;
/** First-run hints, each shown once per run as soon as its moment comes; texts get the current key names (fire, focus, bomb). */
const TIPS: Array<[(w: World) => boolean, (k: string[], w: World) => string]> = [
  [(w) => w.tick > TICK_HZ * 3.5, (k) => (settings.autoFire ? tf('hud.tip.fireAuto', k[1]) : tf('hud.tip.fireHold', k[0], k[1]))],
  [(w) => w.tick > TICK_HZ * 9, () => t('hud.tip.hitbox')],
  [(w) => w.scoring.grazes > 0, () => t('hud.tip.graze')],
  [(w) => w.scoring.mult >= 2, () => t('hud.tip.mult')],
  [(w) => w.tick > TICK_HZ * 25 && w.player.maxBombs > 0, (k, w) => tf('hud.tip.bomb', k[2], w.player.maxBombs)],
  [(w) => w.totalHits > 0 && w.player.shieldMax > 0, () => t('hud.tip.armor')],
  [(w) => w.player.shield === 0 && w.player.shieldMax > 0 && w.player.maxBombs > 0 && w.player.respawn === 0, () => t('hud.tip.last')],
];

/** Seal of a vow mask: one letter per vow (HUD and highscore list). */
export const vowSeal = (vows: number): string => [...t('ui.vow.letters')].filter((_, i) => vows & (1 << i)).join('');

function rep(s: string, n: number): string {
  return n > 0 ? s.repeat(n) : '';
}

/** In-game HUD in game pixels (384×216). Texts are only re-set when their value changes. */
/** A hit or bomb takes at least this much at once; the slow idle decay never does within one frame. */
const MULT_DROP_MIN = 0.3;
const MULT_DROP_MS = 1100;

export class Hud {
  readonly c = new Container();
  private readonly score = new Label(this.c);
  private readonly hi = new Label(this.c);
  private readonly multBox = new Container();
  private readonly mult = new Label(this.multBox);
  private readonly multBar: Sprite;
  /** What a hit or bomb just cost, falling out of the multiplier. */
  private readonly multLost = new Label(this.multBox);
  private lastMult = 1;
  private lostT = MULT_DROP_MS;
  /** Bottom-left block (graze bar, armor, bombs, lives); fades like the other corners when it would hide something. */
  private readonly corner = new Container();
  private readonly lives = new Label(this.corner);
  private readonly bombsOn = new Label(this.corner);
  private readonly bombsOff = new Label(this.corner);
  private readonly shield = new Label(this.corner);
  private readonly shieldOff = new Label(this.corner);
  private readonly grazeFill: Sprite;
  /** Names the graze bar, so the thin strip reads as "this fills up into something". */
  private readonly grazeLabel = new Label(this.c);
  private readonly vows = new Label(this.c);
  private lastVows = -1;
  /** Short shout next to the ship or a kill ("PENANCE PULSE"); the newest one wins. */
  private readonly callout = new Label(this.c);
  private calloutT = CALLOUT_MS;
  private calloutY = 0;
  /** This run has passed the high score it started against. */
  private beaten = false;
  /** Called once when this run passes the high score (the UI plays the record chime). */
  onRecord: (() => void) | null = null;

  private readonly boss = new Container();
  private readonly bossName = new Label(this.boss);
  private readonly bossGhost: Sprite;
  private readonly bossFill: Sprite;
  private readonly bossTimer = new Label(this.boss);
  private readonly dotsOn = new Label(this.boss);
  private readonly dotsOff = new Label(this.boss);
  private readonly phaseName = new Label(this.boss);
  private nameT = 0;

  private readonly banner = new Container();
  private readonly bannerBack: Sprite;
  private readonly bannerText = new Label(this.banner);
  /** Under a stage name: what the penitent is here to do. */
  private readonly bannerTask = new Label(this.banner);
  /** Over a stage name: its Roman numeral, large. */
  private readonly bannerNum = new Label(this.banner);
  private readonly stripesA: Sprite[] = [];
  private readonly stripesB: Sprite[] = [];
  private readonly lineA: Sprite;
  private readonly lineB: Sprite;

  private shown = 0;
  private lastShown = -1;
  private textAcc = 0;
  private lastMultK = -1;
  private lastFloor = 1;
  private pulse = 0;
  private ghost = 1;
  private lastLives = -1;
  private lastBombs = -1;
  private lastMaxBombs = -1;
  private lastShield = -1;
  private lastGaugeCol = -1;
  private lastBanner = '';
  private bannerAge = 0;
  private lastPhase = -1;
  private lastTimer = -1;
  private hiShown = -1;
  private lang = lang;
  private readonly tip = new Label(this.c);
  private tipKeys: string[] | null = null;
  private tipDone = 0;
  private tipCur = -1;
  private tipT = 0;
  /** Set while a dialogue box sits over the hint line; the hint waits instead of overlapping it. */
  tipHold = false;

  constructor() {
    this.score.scale.set(2);
    this.score.position.set(6, 5);
    this.score.set('0', COL.boneLight);
    this.hi.position.set(6, 23);
    this.hi.set('', COL.boneDark);
    this.vows.position.set(6, 32);
    this.vows.set('', COL.bronze);

    this.multBox.position.set(379, 4);
    this.mult.scale.set(2);
    this.mult.set('×1.0', COL.boneDark, 'right');
    rect(this.multBox, COL.void, -40, 18, 40, 2, 0.7);
    this.multBar = rect(this.multBox, COL.bone, -40, 18, 0, 2);
    this.multLost.set('', COL.ember, 'right');
    this.multLost.setShadow(COL.void);
    this.multLost.visible = false;
    this.c.addChild(this.multBox);

    this.lives.position.set(6, 205);
    this.bombsOn.position.set(6, 195);
    this.bombsOff.position.set(6, 195);
    this.shield.position.set(6, 185);
    this.lives.set('', COL.boneLight);
    this.bombsOn.set('', COL.rustLight);
    this.bombsOff.set('', COL.smoke);
    this.shield.set('', COL.greenLight);
    this.shieldOff.position.set(6, 185);
    this.shieldOff.set('', COL.smoke);

    rect(this.corner, COL.void, 5, 179, GRAZE_W + 2, 5, 0.8);
    rect(this.corner, COL.smoke, 6, 180, GRAZE_W, 3, 0.7);
    this.grazeFill = rect(this.corner, COL.bronzeLight, 6, 180, 0, 3);
    this.c.addChild(this.corner);
    this.grazeLabel.position.set(GRAZE_W + 10, 178);
    this.grazeLabel.setShadow(COL.void);
    this.callout.setShadow(COL.void);
    this.callout.visible = false;

    // Boss bar
    this.bossName.position.set(192, 12);
    this.bossName.set('', COL.bone, 'center');
    rect(this.boss, COL.void, BAR_X - 2, 2, BAR_W + 4, 7, 0.85);
    rect(this.boss, COL.bronzeDark, BAR_X - 2, 2, BAR_W + 4, 1);
    rect(this.boss, COL.bronzeDark, BAR_X - 2, 8, BAR_W + 4, 1);
    this.bossGhost = rect(this.boss, COL.bone, BAR_X, 4, BAR_W, 3);
    this.bossFill = rect(this.boss, COL.rustLight, BAR_X, 4, BAR_W, 3);
    this.bossTimer.position.set(BAR_X + BAR_W + 6, 2);
    this.bossTimer.set('', COL.bone);
    this.dotsOn.position.set(0, 2);
    this.dotsOff.position.set(0, 2);
    this.dotsOn.set('', COL.boneLight);
    this.dotsOff.set('', COL.smoke);
    this.phaseName.position.set(192, 21);
    this.phaseName.set('', COL.boneDark, 'center');
    this.c.addChild(this.boss);
    this.tip.position.set(192, 196);
    this.tip.setShadow(COL.void);

    // Banner / warning
    this.bannerBack = rect(this.banner, COL.void, 0, 56, 384, 52, 0.55);
    this.banner.addChildAt(this.bannerBack, 0); // bannerText is a field initializer: it would sit underneath
    for (let i = 0; i < STRIPES; i++) {
      this.stripesA.push(rect(this.banner, COL.red, 0, 52, STRIPE_W, 6));
      this.stripesB.push(rect(this.banner, COL.red, 0, 106, STRIPE_W, 6));
    }
    this.lineA = rect(this.banner, COL.bronze, 0, 62, 0, 1);
    this.lineB = rect(this.banner, COL.bronze, 0, 100, 0, 1);
    this.bannerText.position.set(192, 72);
    this.bannerText.set('', COL.boneLight, 'center');
    this.bannerTask.position.set(192, 90);
    this.bannerTask.set('', COL.bronzeLight, 'center');
    this.c.addChild(this.banner);
    this.banner.visible = this.boss.visible = false;
  }

  /** Call when a new World starts; `tipKeys` (fire, focus, bomb key names) turns the first-run hints on. */
  reset(tipKeys: string[] | null = null): void {
    this.tipKeys = tipKeys;
    this.tipDone = 0;
    this.tipCur = -1;
    this.tip.visible = false;
    this.shown = 0;
    this.lastShown = 0;
    this.hiShown = -1;
    this.lastMultK = this.lastLives = this.lastBombs = this.lastShield = this.lastPhase = this.lastTimer = -1;
    this.lastFloor = 1;
    this.pulse = 0;
    this.lastMult = 1;
    this.lostT = MULT_DROP_MS;
    this.multLost.visible = false;
    this.multBox.x = 379;
    this.lastBanner = '';
    this.score.set('0');
    this.calloutT = CALLOUT_MS;
    this.callout.visible = false;
    this.beaten = false;
    this.lastVows = -1;
    this.lastGaugeCol = -1;
  }

  private shout(text: string, x: number, y: number, w: World | null = null): void {
    this.callout.set(text, COL.white, 'center');
    const half = this.callout.tw / 2;
    this.callout.x = Math.round(Math.min(380 - half, Math.max(4 + half, x)));
    this.calloutY = clearOfShip(w, this.callout.x - half, this.callout.x + half, Math.max(36, y), 8, 8, true);
    this.calloutT = 0;
  }

  private updateCallout(w: World, dtMs: number): void {
    const ev = w.events;
    for (let i = 0; i < ev.count; i++) {
      if (ev.type[i] === Ev.GrazePulse) this.shout(t('hud.pulse'), ev.x[i], ev.y[i] - 16, w);
      else if (ev.type[i] === Ev.PointBlank) this.shout(tf('hud.pointblank', POINT_BLANK_FACTOR), ev.x[i], ev.y[i] + 9, w); // under the number
    }
    this.calloutT += dtMs;
    this.callout.visible = this.calloutT < CALLOUT_MS;
    if (!this.callout.visible) return;
    this.callout.y = Math.round(this.calloutY - 8 * Math.min(1, this.calloutT / 400));
    const half = this.callout.tw / 2;
    this.callout.alpha = Math.min(1, (CALLOUT_MS - this.calloutT) / 300) * shipDim(w, this.callout.x - half, this.callout.y, this.callout.x + half, this.callout.y + 8);
    this.callout.set(this.callout.text, this.calloutT < 350 && ((this.calloutT / 70) | 0) & 1 ? COL.bronzeLight : COL.white, 'center');
  }

  /** `chase`: this run counts for the high score list, so passing the best one is worth a call. */
  update(w: World, dtMs: number, bestScore: number, chase = false): void {
    const p = w.player;
    const s = w.scoring;
    if (this.lang !== lang) {
      // language switched: force the cached texts to rebuild
      this.lang = lang;
      this.hiShown = this.lastPhase = this.lastVows = -1;
      this.lastBanner = '';
      this.lastGaugeCol = -1;
    }

    // Score rolls up, text refreshed at ~25 Hz at most.
    const diff = s.score - this.shown;
    this.shown = Math.abs(diff) < 2 ? s.score : this.shown + diff * Math.min(1, dtMs * 0.012);
    this.textAcc += dtMs;
    const si = Math.round(this.shown);
    if (si !== this.lastShown && (this.textAcc >= 40 || this.shown === s.score)) {
      this.textAcc = 0;
      this.lastShown = si;
      this.score.set(fmt(si));
    }
    if (chase && !this.beaten && bestScore > 0 && w.continues === 0 && s.score > bestScore) {
      this.beaten = true;
      this.hiShown = -1;
      this.shout(t('hud.record'), 4, 50, w); // under the score counter, clear of the vows line
      this.onRecord?.();
    }
    const hiV = Math.max(bestScore, this.lastShown);
    if (hiV !== this.hiShown) {
      this.hiShown = hiV;
      this.hi.set(bestScore < 0 ? '' : tf('hud.best', fmt(hiV)), this.beaten && w.continues === 0 ? COL.fireLight : COL.boneDark); // negative = no high score to chase
    }

    // Multiplier
    const m = s.mult;
    if (this.lastMult - m >= MULT_DROP_MIN) {
      this.lostT = 0;
      this.multLost.set('-' + (this.lastMult - m).toFixed(1), COL.ember);
    }
    this.lastMult = m;
    this.lostT = Math.min(MULT_DROP_MS, this.lostT + dtMs);
    const lost = 1 - this.lostT / MULT_DROP_MS; // 1 right after the loss, 0 when over
    this.multLost.visible = lost > 0;
    this.multLost.y = Math.round(23 + 12 * (1 - lost * lost));
    this.multLost.alpha = Math.min(1, lost * 2.5);
    // The counter jolts for the first third.
    this.multBox.x = 379 - (lost > 0.67 && settings.shake ? Math.round(Math.abs(Math.sin(this.lostT * 0.06)) * 4) : 0);
    const fl = Math.min(8, Math.floor(m));
    if (fl > this.lastFloor) this.pulse = 1;
    this.lastFloor = fl;
    this.pulse = Math.max(0, this.pulse - dtMs / 320);
    const k = Math.floor(m * 10);
    if (k !== this.lastMultK) {
      this.lastMultK = k;
      this.mult.set('×' + (k / 10).toFixed(1));
    }
    let col = MULT_COLORS[fl - 1];
    if (fl >= 8) col = mix(COL.fireLight, COL.white, 0.5 + 0.5 * Math.sin(w.tick * 0.12));
    else col = mix(col, COL.white, this.pulse * 0.7);
    if (lost > 0.55) col = COL.ember;
    this.mult.set(this.mult.text, col);
    this.multBox.scale.set(1 + 0.3 * this.pulse * this.pulse);
    this.multBar.tint = col;
    this.multBar.width = fl >= 8 ? 40 : 40 * (m - fl);

    // Lives, bombs, shield
    if (p.lives !== this.lastLives) {
      this.lastLives = p.lives;
      this.lives.set(p.lives <= 6 ? rep(ICON.ship, Math.max(0, p.lives)) : ICON.ship + ' ×' + p.lives);
    }
    if (p.bombs !== this.lastBombs || p.maxBombs !== this.lastMaxBombs) {
      this.lastBombs = p.bombs;
      this.lastMaxBombs = p.maxBombs;
      this.bombsOn.set(rep(ICON.bomb, p.bombs));
      this.bombsOff.set(rep(ICON.ring, p.maxBombs - p.bombs));
      this.bombsOff.x = 6 + p.bombs * 6;
    }
    // Armor: one pip per hit this life can take; the last one turns red.
    const sh = p.shield * 16 + p.shieldMax;
    if (sh !== this.lastShield) {
      this.lastShield = sh;
      this.shield.set(rep(ICON.shield, p.shield + 1), p.shield > 0 ? COL.greenLight : COL.red);
      this.shieldOff.set(rep(ICON.shield, p.shieldMax - p.shield));
      this.shieldOff.x = 6 + (p.shield + 1) * 6;
    }

    // Graze bar: blinks shortly before the pulse goes off.
    const charge = s.charge / GRAZE_CHARGE_FULL;
    this.grazeFill.width = GRAZE_W * charge;
    const blink = charge >= 0.8 && (w.tick >> 4) % 2 === 0;
    this.grazeFill.tint = blink ? COL.white : COL.bronzeLight;
    const gc = blink ? COL.white : charge >= 0.8 ? COL.bronzeLight : COL.boneDark;
    if (gc !== this.lastGaugeCol) {
      this.lastGaugeCol = gc;
      this.grazeLabel.set(t('hud.pulse'), gc);
    }
    // The dialogue box sits right next to the bar; its text wins.
    this.grazeLabel.alpha += ((this.tipHold ? 0 : covered(w, GRAZE_W + 6, 174, GRAZE_W + 70, 188) ? 0.25 : 1) - this.grazeLabel.alpha) * Math.min(1, dtMs / 120);
    this.updateCallout(w, dtMs);

    this.updateBoss(w, dtMs);
    // 7-digit scores at 2x would run into the centered boss name.
    const small = this.boss.visible && this.lastShown >= 1_000_000;
    this.score.scale.set(small ? 1 : 2);
    this.hi.y = small ? 14 : 23;
    if (w.vows !== this.lastVows) {
      this.lastVows = w.vows;
      this.vows.set(w.vows ? tf('hud.vows', vowSeal(w.vows), s.factor) : '');
    }
    this.vows.y = this.hi.y + 9;
    this.updateBanner(w, dtMs);
    if (this.tipKeys) this.updateTips(w, dtMs);

    // Corner HUD fades when something it would cover is underneath (enemies at the top edge, bullets, the player).
    const fade = Math.min(1, dtMs / 120);
    this.multBox.alpha += ((covered(w, 334, 0, 384, 26) ? 0.25 : 1) - this.multBox.alpha) * fade;
    this.corner.alpha += ((covered(w, 0, 178, GRAZE_W + 8, 214) ? 0.25 : 1) - this.corner.alpha) * fade;
    const sa = covered(w, 0, 0, small ? 70 : 100, 32) ? 0.25 : 1;
    this.score.alpha += (sa - this.score.alpha) * fade;
    this.hi.alpha = this.vows.alpha = this.score.alpha;
  }

  private updateTips(w: World, dtMs: number): void {
    if (this.tipHold) { this.tip.visible = false; return; }
    if (this.tipCur >= 0 && (this.tipT += dtMs) > TIP_MS) this.tipCur = -1;
    if (this.tipCur < 0) {
      for (let i = 0; i < TIPS.length; i++) {
        if (this.tipDone & (1 << i) || !TIPS[i][0](w)) continue;
        this.tipDone |= 1 << i;
        this.tipCur = i;
        this.tipT = 0;
        this.tip.set(TIPS[i][1](this.tipKeys ?? [], w), COL.boneLight, 'center');
        break;
      }
    }
    this.tip.visible = this.tipCur >= 0;
    if (!this.tip.visible) return;
    const fadeIn = Math.min(1, this.tipT / 250, (TIP_MS - this.tipT) / 400);
    this.tip.alpha = fadeIn * (covered(w, 192 - this.tip.tw / 2, 190, 192 + this.tip.tw / 2, 206) ? 0.3 : 1);
  }

  private updateBoss(w: World, dtMs: number): void {
    const b = w.boss;
    const def = b?.def.boss;
    this.boss.visible = !!(b && def);
    if (!b || !def) {
      this.lastPhase = -1;
      return;
    }
    const total = def.phases.length;
    if (b.phase !== this.lastPhase) {
      this.lastPhase = b.phase;
      this.ghost = 1;
      this.bossName.set(tk(def.name), COL.bone);
      const left = total - b.phase;
      this.dotsOn.set(rep(ICON.dot, left));
      this.dotsOff.set(rep(ICON.ring, b.phase));
      const x0 = BAR_X - 4 - total * 6;
      this.nameT = 0;
      this.dotsOn.x = x0;
      this.dotsOff.x = x0 + left * 6;
      this.phaseName.set(tk(def.phases[b.phase].name ?? ''));
    }
    // Names announce each phase, then get out of the way of boss and bullets.
    this.nameT += dtMs;
    this.bossName.alpha = this.phaseName.alpha = Math.max(0, Math.min(1, (NAME_MS - this.nameT) / 500));
    const r = Math.max(0, Math.min(1, b.hp / b.maxHp));
    this.ghost = Math.max(r, this.ghost - dtMs / 1200);
    this.bossFill.width = BAR_W * r;
    this.bossGhost.width = BAR_W * this.ghost;
    this.bossFill.tint = r < 0.25 ? COL.red : COL.rustLight;
    const t = Math.ceil(b.phaseTimeLeft);
    if (t !== this.lastTimer) {
      this.lastTimer = t;
      this.bossTimer.set(String(t));
    }
    // The last 10 s: twice as big and red, blinking in the last 5. A fleeing boss has no clock left to read.
    this.bossTimer.visible = !b.fleeing;
    this.bossTimer.scale.set(t <= 10 ? 2 : 1);
    this.bossTimer.set(this.bossTimer.text, t > 10 || (t <= 5 && (w.tick >> 5) % 2 === 1) ? COL.bone : COL.red);
  }

  private updateBanner(w: World, dtMs: number): void {
    const on = w.bannerTicks > 0 && w.banner !== '';
    this.banner.visible = on;
    if (!on) {
      this.lastBanner = '';
      return;
    }
    if (w.banner !== this.lastBanner) {
      this.lastBanner = w.banner;
      this.bannerAge = 0;
      const warn = w.bannerWarning;
      const task = /^stage\.s\d\.name$/.test(w.banner) ? tk(w.banner.replace(/name$/, 'task') as Key) : '';
      // A stage title "II · Name" becomes a large numeral over the name, like a chapter heading.
      const full = tk(w.banner).replace('{0}', String(w.loop));
      const dot = task ? full.indexOf(' · ') : -1;
      this.bannerNum.set(dot > 0 ? full.slice(0, dot) : '', COL.bronzeLight, 'center');
      this.bannerNum.scale.set(3);
      this.bannerNum.setShadow(COL.void);
      this.bannerNum.position.set(192, 40);
      this.bannerText.set(dot > 0 ? full.slice(dot + 3) : full, COL.boneLight);
      // Warnings and stage titles own the middle of the screen. Everything else comes up mid-fight, so it
      // stays small under the boss bar and covers neither enemies nor the gaps between bullets.
      const compact = !warn && !task && w.banner !== 'banner.loop';
      this.bannerText.scale.set(compact ? 1 : Math.max(1, Math.min(warn ? 3 : 2, Math.floor(360 / this.bannerText.tw))));
      this.bannerText.setShadow(COL.void);
      this.bannerText.y = compact ? 32 : task ? 71 : 72;
      this.bannerTask.y = 74 + GLYPH_H * this.bannerText.scale.y;
      this.bannerBack.visible = !compact;
      this.bannerBack.y = task ? 36 : 56;
      this.bannerBack.height = task ? this.bannerTask.y + 16 - 36 : 52;
      this.lineA.y = compact ? 29 : task ? 67 : 62;
      this.lineB.y = compact ? 42 : task ? this.bannerTask.y + 12 : 100;
      this.bannerTask.set(task, COL.bronzeLight);
      this.bannerTask.setShadow(COL.void);
      for (let i = 0; i < STRIPES; i++) this.stripesA[i].visible = this.stripesB[i].visible = warn;
      this.lineA.visible = this.lineB.visible = !warn;
      const lw = this.bannerText.tw * this.bannerText.scale.x + 24;
      this.lineA.width = this.lineB.width = lw;
      this.lineA.x = this.lineB.x = 192 - lw / 2;
    }
    this.bannerAge += dtMs;
    const a = Math.min(1, this.bannerAge / 250, w.bannerTicks / 30);
    this.banner.alpha = a;
    const warn = w.bannerWarning;
    if (warn) {
      const off = (w.tick * 0.25) % (STRIPE_W * 2);
      for (let i = 0; i < STRIPES; i++) {
        const x = i * STRIPE_W - STRIPE_W * 2 + off;
        this.stripesA[i].x = x;
        this.stripesB[i].x = x;
        this.stripesA[i].tint = this.stripesB[i].tint = i % 2 ? COL.void : COL.red;
      }
    }
    this.bannerBack.tint = warn ? COL.redRim : COL.void;
  }
}

/** True if the player, an enemy or an enemy bullet overlaps the rectangle (game px). */
export function covered(w: World, x0: number, y0: number, x1: number, y1: number, bullets = true): boolean {
  const p = w.player;
  if (p.x > x0 - 8 && p.x < x1 + 8 && p.y > y0 - 8 && p.y < y1 + 8) return true;
  for (const e of w.enemies) {
    if (!e.active) continue;
    const r = e.def.radius;
    if (e.x + r > x0 && e.x - r < x1 && e.y + r > y0 && e.y - r < y1) return true;
  }
  if (!bullets) return false;
  const b = w.enemyBullets;
  for (let i = 0; i < b.count; i++) if (b.x[i] > x0 && b.x[i] < x1 && b.y[i] > y0 && b.y[i] < y1) return true;
  return false;
}
