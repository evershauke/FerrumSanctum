import { Application, Container, Particle, ParticleContainer, Sprite, Texture } from 'pixi.js';
import type { EventQueue } from '../core/events';
import { ENEMY_BULLET_CAP, ENEMY_FLASH_TICKS, GRAZE_R, H, ITEM_CAP, LASER_HALF, MAX_EMITTERS, PLAYER_SHOT_CAP, SHIELD_DX, SHIELD_HALF, SHIELD_MAX, TRICK_PULSE_TICKS, W } from '../sim/tuning';
import { orbitAngle } from '../sim/enemies';
import { Trick } from '../sim/tricks';
import { ITEM_REPAIR, type World } from '../sim/world';
import { buildAtlas, type Atlas } from './atlas';
import { BeamLayer } from './beams';
import { Effects } from './effects';
import { MomentLayer } from './moments';
import { num, PAL } from './palette';
import { Parallax } from './parallax';
import { Scenery } from './scenery';
import { LAMP, SHIP_RX } from './sprites';
import { ShardLayer } from './shards';
import { WreckLayer } from './wrecks';
import type { EnemyDef } from '../sim/defs';

const OFFSCREEN = -1000;
/** Spawn-grow: bullets are drawn smaller during their first ticks. */
const GROW = [0.4, 0.55, 0.75, 0.9];
const PINK = num(PAL.pinkCore);
const RED_TINT = 0xff6060;
const BONE = num(PAL.boneLight);
const GREEN = num(PAL.greenLight);
const FIRE_LIGHT = num(PAL.fireLight);
const TILT_THRESHOLD = 0.35;
const EMBER = num(PAL.ember);
// Boss body darkens with every phase lost (soot and scorch).
const WEAR = [0xffffff, 0xece0d6, 0xd8c4b6, 0xc2a898];
// Idle animation per sprite: 1 wing flap, 2 slow turn, 3 glowing heat pulse.
/** Ashen, so it is not mistaken for the own ship. */
const HEIR_TINT = 0xb09a8c;
const HEIR_SCALE = 1.5;
const NO_LAMPS: readonly number[] = [];
const LAMP_CAP = 128;
const LAMP_GREEN = num(PAL.greenLight);

const ANIM: Record<string, number> = { gargoyle: 1, core: 2, pontifex: 3, sentinel: 3, chorister: 3, mine: 3, cherub: 1 };

/** A ParticleContainer with one pre-created Particle per store slot; unused slots sit off-screen. */
class Slots {
  readonly layer: ParticleContainer;
  readonly parts: Particle[] = [];
  last = 0;

  constructor(cap: number, tex: Texture, rotation: boolean) {
    this.layer = new ParticleContainer({
      dynamicProperties: { position: true, uvs: true, vertex: true, rotation, color: false },
    });
    for (let i = 0; i < cap; i++) {
      const p = new Particle({ texture: tex, x: OFFSCREEN, y: OFFSCREEN, anchorX: 0.5, anchorY: 0.5 });
      this.parts.push(p);
      this.layer.addParticle(p);
    }
  }

  /** Hides slots that were visible last frame but are beyond `count` now. */
  trim(count: number): void {
    for (let i = count; i < this.last; i++) this.parts[i].x = OFFSCREEN;
    this.last = count;
  }
}

/** Squared speed (px/s) above which a score item turns into a streak: only homing items get this fast. */
const ITEM_STREAK_SPEED2 = 120 * 120;

/** Hit recoil: duration, push away from the player's fire (logical px), squash share. */
const KICK_S = 0.09;
const BOSS_BLINK_S = 0.25;
const KICK_PX = 3;
const KICK_SQUASH = 0.22;
/** Kill burst: the white silhouette of a destroyed enemy swells and tears apart. */
const BURST_S = 0.16;
const BURST_GROW = 0.9;
const BURSTS = 12;
/** Tough enemies below this share of their hp trail smoke and sparks; popcorn dies too fast to need it. */
const WOUND_SHARE = 0.4;
const WOUND_MIN_HP = 10;
const BURST_TINT = num(PAL.fireLight);

export class Renderer {
  /** Top layer in game pixels (384×216); never shaken. */
  readonly ui = new Container();
  /** In-game HUD: inside the world so enemy bullets stay above it; counter-shaken so it never moves. */
  readonly hud = new Container();
  /** Radio/dialogue box: in the world below enemy bullets, so it never covers them. */
  readonly radio = new Container();

  private readonly world = new Container();
  readonly atlas: Atlas;
  private readonly fx: Effects;
  private readonly parallax = new Parallax();
  private readonly scenery = new Scenery();
  readonly wrecks: WreckLayer;

  private readonly enemyLayer = new Container();
  private readonly burstLayer = new Container();
  private readonly shards: ShardLayer;
  private readonly burstSprites: Sprite[] = [];
  private readonly burstAge = new Float32Array(BURSTS).fill(BURST_S);
  private readonly burstSx = new Float32Array(BURSTS);
  private readonly burstSy = new Float32Array(BURSTS);
  private readonly burstAlpha = new Float32Array(BURSTS);
  private burstHead = 0;
  private readonly pods: Sprite[] = [];
  /** Engine flames and pulsing hearts of the enemies on screen. */
  private readonly lampLayer = new Container();
  /** Aegis shields: a soft wide glow and a thin bright core per shield. */
  private readonly shields: Sprite[] = [];
  private readonly lamps: Sprite[] = [];
  private readonly slotLamps: (readonly number[])[] = [];
  private lampN = 0;
  private readonly beams = new BeamLayer();
  private readonly moments = new MomentLayer();
  private readonly bodies: Sprite[] = [];
  private readonly overlays: Sprite[] = [];
  private readonly slotDef: (EnemyDef | null)[] = [];
  private readonly slotAnim: number[] = [];
  /** Hit recoil per enemy slot: undistorted scale, last seen hp, time of the running kick. */
  private readonly slotScale: number[] = [];
  private readonly slotHp: number[] = [];
  private readonly slotKick: number[] = [];
  private readonly shots: Slots;
  private readonly items: Slots;
  private readonly bullets: Slots;

  private readonly playerLayer = new Container();
  /** Player laser: rim, body, core (stretched white texture). */
  private readonly laserLayer = new Container();
  /** Filled by the UI (best-run ghost): under own shots, ship and every bullet. */
  readonly ghost = new Container();
  private readonly aura: Sprite;
  private readonly flame: Sprite;
  private readonly ship: Sprite;
  private readonly drones: Sprite[] = [];
  private readonly hitbox: Sprite;
  private readonly focusRing: Sprite;

  private scale = 1;
  private time = 0;
  private tiltS = 0;
  private lastWorld: World | null = null;

  constructor(private readonly app: Application) {
    this.atlas = buildAtlas();
    const a = this.atlas;
    this.fx = new Effects(a);
    this.wrecks = new WreckLayer(a);
    this.shards = new ShardLayer(a);

    this.shots = new Slots(PLAYER_SHOT_CAP, a.shots[0], true);
    // Normal blend, half opacity: stacked own shots must never glow brighter than enemy bullets (grayscale, colour-blind).
    this.shots.layer.alpha = 0.5;
    this.items = new Slots(ITEM_CAP, a.items[0], true);
    for (const c of [PAL.ember, PAL.fire, PAL.white]) {
      const s = new Sprite(Texture.WHITE);
      s.anchor.set(0, 0.5);
      s.tint = num(c);
      this.laserLayer.addChild(s);
    }
    // Same rule as the shots: never brighter than an enemy bullet.
    this.laserLayer.alpha = 0.6;
    this.bullets = new Slots(ENEMY_BULLET_CAP, a.bullets[0], false);

    this.aura = new Sprite(a.glow);
    this.aura.anchor.set(0.5);
    this.aura.blendMode = 'add';
    this.flame = new Sprite(a.flame[0]);
    this.flame.anchor.set(1, 0.5);
    this.flame.blendMode = 'add';
    this.ship = new Sprite(a.ship[0][1]);
    this.ship.anchor.set(0.5);
    this.playerLayer.addChild(this.aura, this.flame, this.ship);
    for (let d = 0; d < 2; d++) {
      const s = new Sprite(a.drone[0]);
      s.anchor.set(0.5);
      s.visible = false;
      this.drones.push(s);
      this.playerLayer.addChild(s);
    }

    this.focusRing = new Sprite(a.ring);
    this.focusRing.anchor.set(0.5);
    this.focusRing.blendMode = 'add';
    this.focusRing.tint = num(PAL.hitbox);
    this.focusRing.scale.set((GRAZE_R * 2) / 64);
    this.hitbox = new Sprite(a.hitbox);
    this.hitbox.anchor.set(0.5);

    // Layers, bottom → top: parallax, wrecks, enemies, ghost, own shots, explosions/particles, items, player, flash,
    // popups, HUD, radio box, enemy bullets, hitbox. Enemy bullets are always above everything in the world.
    for (let i = 0; i < BURSTS; i++) {
      const s = new Sprite(this.atlas.enemy('generic').white);
      s.anchor.set(0.5);
      s.visible = false;
      s.tint = BURST_TINT;
      this.burstSprites.push(this.burstLayer.addChild(s));
    }
    for (let i = 0; i < SHIELD_MAX * 2; i++) {
      const s = new Sprite(this.atlas.glow);
      s.anchor.set(0.5);
      s.blendMode = 'add';
      s.tint = num(PAL.hitbox);
      s.visible = false;
      this.shields.push(this.lampLayer.addChild(s));
    }
    this.world.addChild(
      this.parallax.container, this.scenery.container, this.wrecks.container, this.moments.container, this.enemyLayer, this.lampLayer, this.shards.container, this.ghost, this.laserLayer, this.shots.layer, this.fx.norm.layer,
      this.fx.add.layer, this.burstLayer, this.fx.waveSprite, this.items.layer, this.playerLayer, this.fx.flashSprite, this.fx.popLayer,
      this.hud, this.radio, this.beams.container, this.bullets.layer, this.focusRing, this.hitbox, this.fx.mark.layer,
    );
    app.stage.addChild(this.world, this.ui);

    this.fit();
    window.addEventListener('resize', () => this.fit());
  }

  /** Background while no run is drawn ('' = default); the prologue sets it. */
  idleBg = '';

  /** Accessibility: darker background and set pieces so bullets stand out more. */
  dimBg = false;

  get options(): { shake: boolean; reduceFlash: boolean } {
    return this.fx.options;
  }
  set options(o: { shake: boolean; reduceFlash: boolean }) {
    this.fx.options = o;
  }

  /** Largest integer scale in device pixels; the canvas is the letterboxed play area itself. */
  fit(): void {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / W, (innerHeight * dpr) / H)));
    this.app.renderer.resize((W * scale) / dpr, (H * scale) / dpr, dpr);
    // Pixi skips the CSS update when only the DPR changes (same pixel size), so set it ourselves.
    this.app.canvas.style.width = `${(W * scale) / dpr}px`;
    this.app.canvas.style.height = `${(H * scale) / dpr}px`;
    this.scale = scale / dpr;
    this.world.scale.set(this.scale);
    this.ui.scale.set(this.scale);
  }

  consume(ev: EventQueue): void {
    this.fx.consume(ev);
  }

  draw(w: World | null, alpha: number, dtMs = 1000 / 60): void {
    const dt = Math.min(dtMs, 100) / 1000;
    this.time += dt;
    if (w !== this.lastWorld) {
      this.fx.clear();
      this.clearEnemies();
      this.lastWorld = w;
    }
    const bg = w?.bg || this.idleBg || 'forge';
    this.parallax.update(bg, dt);
    this.scenery.update(w, bg, dt);
    this.parallax.container.alpha = this.scenery.container.alpha = this.dimBg ? 0.45 : 1;
    this.fx.update(dt, w);
    this.wrecks.container.alpha = this.dimBg ? 0.7 : 1;

    this.ghost.visible = w !== null;
    if (w) {
      this.wrecks.update(w, dt);
      // During hitstop the sim does not advance px/x, so interpolating would jitter: show the latest state.
      const a = w.freezeTicks > 0 ? 1 : alpha;
      this.syncEnemies(w, a, dt);
      this.syncBursts(dt);
      this.shards.update(dt);
      this.syncPods(w, a);
      this.syncShields(w, a);
      this.beams.sync(w, a, this.time);
      this.moments.sync(w, a, this.time, this.fx.options.reduceFlash);
      this.syncBullets(w, a);
      this.syncShots(w, a);
      this.syncLaser(w, a);
      this.syncItems(w, a);
      this.syncPlayer(w, a, dt);
    } else {
      this.hideAll();
    }

    this.world.position.set(this.fx.shakeX * this.scale, this.fx.shakeY * this.scale);
    this.hud.position.set(-this.fx.shakeX, -this.fx.shakeY);
    this.app.render();
  }

  private hideAll(): void {
    this.wrecks.clear();
    this.beams.container.visible = false;
    this.moments.container.visible = false;
    this.bullets.trim(0);
    this.shots.trim(0);
    this.laserLayer.visible = false;
    this.items.trim(0);
    this.clearEnemies();
    for (let i = 0; i < this.shields.length; i++) this.shields[i].visible = false;
    for (let i = 0; i < this.pods.length; i++) this.pods[i].visible = false;
    this.playerLayer.visible = false;
    this.hitbox.visible = this.focusRing.visible = false;
  }

  private clearEnemies(): void {
    for (let i = 0; i < this.bodies.length; i++) this.bodies[i].visible = this.overlays[i].visible = false;
    for (let i = 0; i < this.lamps.length; i++) this.lamps[i].visible = false;
    this.burstAge.fill(BURST_S);
    this.shards.clear();
    for (let i = 0; i < BURSTS; i++) this.burstSprites[i].visible = false;
  }

  /** Takes over the silhouette of an enemy that was on screen last frame and has just been destroyed. */
  private burst(o: Sprite, boss: boolean): void {
    const i = this.burstHead;
    this.burstHead = (i + 1) % BURSTS;
    const s = this.burstSprites[i];
    s.texture = o.texture;
    s.position.copyFrom(o.position);
    s.rotation = o.rotation;
    this.burstSx[i] = o.scale.x;
    this.burstSy[i] = o.scale.y;
    this.burstAlpha[i] = (this.fx.options.reduceFlash ? 0.25 : 0.75) * (boss ? 0.6 : 1);
    this.burstAge[i] = 0;
  }

  private syncBursts(dt: number): void {
    for (let i = 0; i < BURSTS; i++) {
      const s = this.burstSprites[i];
      const k = this.burstAge[i] / BURST_S;
      s.visible = k < 1;
      if (k >= 1) continue;
      const grow = 1 + BURST_GROW * k * (2 - k);
      s.scale.set(this.burstSx[i] * grow, this.burstSy[i] * grow);
      s.alpha = this.burstAlpha[i] * (1 - k * k);
      this.burstAge[i] += dt;
    }
  }

  /** Gun pods circling a boss (emitters with `orbit`). */
  private syncPods(w: World, a: number): void {
    if (this.pods.length === 0) {
      const art = this.atlas.enemy('turret');
      for (let i = 0; i < MAX_EMITTERS; i++) {
        const s = new Sprite(art.tex);
        s.anchor.set(0.5);
        s.scale.set(7 / art.R);
        s.visible = false;
        this.pods.push(s);
      }
      this.enemyLayer.addChild(...this.pods);
    }
    const e = w.boss;
    for (let i = 0; i < this.pods.length; i++) {
      const s = this.pods[i];
      const o = e && !e.fleeing ? e.emit[i]?.orbit : undefined;
      s.visible = o !== undefined;
      if (!e || !o) continue;
      const ang = orbitAngle(o, Math.max(0, e.phaseTicks - 1 + a));
      s.position.set(e.px + (e.x - e.px) * a + Math.cos(ang) * o.r, e.py + (e.y - e.py) * a + Math.sin(ang) * o.r);
      s.rotation = ang + Math.PI; // the turret art faces left
    }
  }

  private syncEnemies(w: World, a: number, dt: number): void {
    const fx = this.fx;
    const flashA = fx.options.reduceFlash ? 0.45 : 0.9;
    while (this.bodies.length < w.enemies.length) {
      const b = new Sprite(this.atlas.enemy('generic').tex);
      b.anchor.set(0.5);
      const o = new Sprite(this.atlas.enemy('generic').white);
      o.anchor.set(0.5);
      b.visible = o.visible = false;
      this.bodies.push(b);
      this.overlays.push(o);
      this.slotDef.push(null);
      this.slotAnim.push(0);
      this.slotScale.push(1);
      this.slotHp.push(0);
      this.slotKick.push(-1);
      this.slotLamps.push(NO_LAMPS);
      this.enemyLayer.addChild(b, o);
    }
    this.lampN = 0;
    for (let i = 0; i < w.enemies.length; i++) {
      const e = w.enemies[i];
      const b = this.bodies[i];
      const o = this.overlays[i];
      if (!e.active) {
        // Gone with no hp left means destroyed; enemies that merely fly off keep theirs.
        if (b.visible && e.hp <= 0) {
          this.burst(o, !!e.def.boss);
          this.shards.spawn(b, !!e.def.boss);
        }
        b.visible = o.visible = false;
        continue;
      }
      if (this.slotDef[i] !== e.def) {
        this.slotDef[i] = e.def;
        const s = this.atlas.enemy(e.def.sprite);
        b.texture = s.tex;
        o.texture = s.white;
        this.slotLamps[i] = s.lamps;
        this.slotScale[i] = e.def.radius / s.R;
        this.slotHp[i] = e.hp;
        this.slotKick[i] = -1;
        b.rotation = o.rotation = 0;
        this.slotAnim[i] = ANIM[e.def.sprite] ?? 0;
        o.blendMode = 'normal';
      }
      // The predecessor wears the winner's ship, turned to face the player.
      const heir = e.def.id === 'heir' ? w.heir : null;
      if (heir) {
        b.texture = o.texture = this.atlas.ship[heir.cls * 4 + heir.lv][1];
        o.blendMode = 'add';
      }
      const anim = this.slotAnim[i];
      // A hit shoves the sprite back and squashes it. Not restarted before it is mostly over, so constant fire pulses.
      if (e.hp < this.slotHp[i] && this.time - this.slotKick[i] > KICK_S * 0.6) this.slotKick[i] = this.time;
      this.slotHp[i] = e.hp;
      const since = this.time - this.slotKick[i];
      const kick = this.slotKick[i] >= 0 && since < KICK_S ? (1 - since / KICK_S) * (e.def.boss ? 0.25 : 1) : 0;
      const sx = heir ? -HEIR_SCALE : this.slotScale[i];
      let sy = heir ? HEIR_SCALE : sx;
      if (anim === 1) sy *= 1 + 0.12 * Math.sin(this.time * 9 + i);
      b.scale.set(sx * (1 - KICK_SQUASH * kick), sy * (1 + KICK_SQUASH * 0.8 * kick));
      o.scale.copyFrom(b.scale);
      if (anim === 2) o.rotation = b.rotation = this.time * 0.35;
      const lid = e.def.shutter;
      if (lid) {
        const s = this.atlas.enemy(e.invuln ? e.def.sprite : lid.sprite);
        b.texture = s.tex;
        o.texture = s.white;
      }
      b.tint = heir ? HEIR_TINT : e.def.boss ? WEAR[Math.min(3, e.phase)] : 0xffffff;
      let x = e.px + (e.x - e.px) * a + KICK_PX * kick;
      let y = e.py + (e.y - e.py) * a;
      if (e.flash > 0) {
        x += (Math.random() - 0.5) * 1.2;
        y += (Math.random() - 0.5) * 1.2;
      }
      const left = e.hp / e.maxHp;
      if (e.maxHp >= WOUND_MIN_HP && left < WOUND_SHARE && !e.invuln) fx.wounded(x, y, e.def.radius, 1 - left / WOUND_SHARE, dt);
      b.visible = true;
      b.position.set(x, y);
      o.position.set(x, y);
      if (e.flash > 0) {
        o.visible = true;
        o.tint = 0xffffff;
        // Fade with the remaining flash ticks and flicker, so constant fire never paints the enemy solid white.
        // Bosses under constant fire would stay washed out: they blink white only 50 ms in every 250 ms.
        o.alpha = e.def.boss ? (this.time % BOSS_BLINK_S < 0.05 ? flashA * 0.55 : 0) : flashA * (e.flash / ENEMY_FLASH_TICKS) * ((w.tick & 2) ? 0.35 : 1);
      } else if (e.glow > 0) {
        // Telegraph: pulsing pink-white glow growing with the charge.
        o.visible = true;
        o.tint = PINK;
        o.alpha = e.glow * (0.4 + 0.3 * Math.sin(this.time * 38));
      } else if (anim === 3) {
        o.visible = true;
        o.tint = EMBER;
        o.alpha = 0.1 + 0.08 * Math.sin(this.time * 3 + i);
      } else o.visible = false;
      if (!heir) this.syncLamps(this.slotLamps[i], b, i);
    }
    for (let i = this.lampN; i < this.lamps.length; i++) this.lamps[i].visible = false;
  }

  /** Draws the shield line of every aegis bearer on screen. */
  private syncShields(w: World, a: number): void {
    let n = 0;
    for (let k = 0; k < w.enemies.length && n < SHIELD_MAX; k++) {
      const e = w.enemies[k];
      if (!e.active || !e.def.shield || e.onScreen < 0) continue;
      const x = e.px + (e.x - e.px) * a + SHIELD_DX;
      const y = e.py + (e.y - e.py) * a;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 7 + k);
      const soft = this.shields[n * 2];
      const core = this.shields[n * 2 + 1];
      soft.visible = core.visible = true;
      soft.position.set(x, y);
      core.position.set(x, y);
      soft.scale.set(0.5, (SHIELD_HALF * 2 + 8) / 32);
      core.scale.set(0.09, (SHIELD_HALF * 2) / 32);
      soft.alpha = 0.3 + 0.12 * pulse;
      core.alpha = 0.7 + 0.2 * pulse;
      n++;
    }
    for (let i = n * 2; i < this.shields.length; i++) this.shields[i].visible = false;
  }

  /** Places this enemy's engine flames and pulsing lights on top of its sprite. */
  private syncLamps(list: readonly number[], body: Sprite, slot: number): void {
    const cos = Math.cos(body.rotation);
    const sin = Math.sin(body.rotation);
    for (let k = 0; k < list.length && this.lampN < LAMP_CAP; k += 4) {
      const n = this.lampN++;
      if (n === this.lamps.length) {
        const made = new Sprite(this.atlas.glow);
        made.blendMode = 'add';
        this.lamps.push(this.lampLayer.addChild(made));
      }
      const s = this.lamps[n];
      const x = list[k] * body.scale.x;
      const y = list[k + 1] * body.scale.y;
      s.visible = true;
      s.position.set(body.x + x * cos - y * sin, body.y + x * sin + y * cos);
      const t = this.time + slot * 0.37 + k * 0.11;
      if (list[k + 2] === LAMP.thrust) {
        // The ship's flame mirrored: enemies fly left, so theirs trails to the right.
        s.texture = this.atlas.flame[(t * 22) & 1 ? 1 : (t * 7) & 1 ? 2 : 0];
        s.anchor.set(1, 0.5);
        s.rotation = body.rotation;
        s.scale.set(-body.scale.x * 0.8, body.scale.y * 0.8);
        s.tint = 0xffffff;
        s.alpha = 0.85;
      } else {
        const green = list[k + 2] === LAMP.green;
        const beat = 0.5 + 0.5 * Math.sin(t * (green ? 2.4 : 3.8));
        s.texture = this.atlas.glow;
        s.anchor.set(0.5);
        s.rotation = 0;
        s.scale.set(((list[k + 3] * (1.6 + beat)) / 32) * Math.abs(body.scale.x));
        s.tint = green ? LAMP_GREEN : EMBER;
        s.alpha = 0.12 + 0.38 * beat;
      }
    }
  }

  private syncBullets(w: World, a: number): void {
    const b = w.enemyBullets;
    const parts = this.bullets.parts;
    const tex = this.atlas.bullets;
    for (let i = 0; i < b.count; i++) {
      const p = parts[i];
      p.x = b.px[i] + (b.x[i] - b.px[i]) * a;
      p.y = b.py[i] + (b.y[i] - b.py[i]) * a;
      const t = tex[b.kind[i]];
      if (p.texture !== t) p.texture = t;
      let g = b.age[i] < 4 ? GROW[b.age[i]] : 1;
      // Slag shells and dormant wreckage pulse shortly before they split or wake.
      const tr = b.trick[i];
      if ((tr === Trick.Burst || tr === Trick.Wake) && b.fuse[i] < TRICK_PULSE_TICKS && ((b.fuse[i] >> 3) & 1) === 0) g = 1.45;
      if (p.scaleX !== g) p.scaleX = p.scaleY = g;
    }
    this.bullets.trim(b.count);
  }

  private syncShots(w: World, a: number): void {
    const s = w.playerShots;
    const parts = this.shots.parts;
    const tex = this.atlas.shots;
    for (let i = 0; i < s.count; i++) {
      const p = parts[i];
      p.x = s.px[i] + (s.x[i] - s.px[i]) * a;
      p.y = s.py[i] + (s.y[i] - s.py[i]) * a;
      p.rotation = Math.atan2(s.vy[i], s.vx[i]);
      const t = tex[s.kind[i]];
      if (p.texture !== t) p.texture = t;
    }
    this.shots.trim(s.count);
  }

  private syncLaser(w: World, a: number): void {
    const p = w.player;
    this.laserLayer.visible = w.laserEnd > 0;
    if (!this.laserLayer.visible) return;
    const x = p.px + (p.x - p.px) * a + 8;
    const y = p.py + (p.y - p.py) * a;
    const half = LASER_HALF[p.laser];
    const flicker = 1 + 0.2 * Math.sin(this.time * 90);
    for (let k = 0; k < 3; k++) {
      const s = this.laserLayer.children[k] as Sprite;
      s.position.set(x, y);
      s.width = Math.max(0, w.laserEnd - x);
      s.height = (k === 0 ? 2 * half + 2 : k === 1 ? 2 * half : Math.max(1, half * 0.6)) * flicker;
    }
  }

  private syncItems(w: World, a: number): void {
    const it = w.items;
    const parts = this.items.parts;
    const tex = this.atlas.items;
    const beat = w.tick >> 4;
    for (let i = 0; i < it.count; i++) {
      const p = parts[i];
      p.x = it.px[i] + (it.x[i] - it.px[i]) * a;
      p.y = it.py[i] + (it.y[i] - it.py[i]) * a;
      // A fast score item is drawn as a streak: a chain of round bright things reads as a wall of bullets.
      const vx = it.vx[i];
      const vy = it.vy[i];
      const fly = it.kind[i] !== ITEM_REPAIR && vx * vx + vy * vy > ITEM_STREAK_SPEED2;
      const t = it.kind[i] === ITEM_REPAIR ? tex[2] : fly ? tex[3] : tex[(beat + i) & 1];
      if (p.texture !== t) p.texture = t;
      p.rotation = fly ? Math.atan2(vy, vx) : 0;
    }
    this.items.trim(it.count);
  }

  private syncPlayer(w: World, a: number, dt: number): void {
    const pl = w.player;
    const show = !pl.dead;
    this.playerLayer.visible = show;
    this.hitbox.visible = show && pl.respawn === 0;
    this.focusRing.visible = this.hitbox.visible && pl.focusT > 0.05;
    if (!show) return;

    const x = pl.px + (pl.x - pl.px) * a;
    const y = pl.py + (pl.y - pl.py) * a;
    const lv = Math.min(3, pl.level);
    this.tiltS += (pl.tilt - this.tiltS) * Math.min(1, dt * 18);
    const frame = this.tiltS < -TILT_THRESHOLD ? 0 : this.tiltS > TILT_THRESHOLD ? 2 : 1;
    const tex = this.atlas.ship[pl.cls * 4 + lv][frame];
    if (this.ship.texture !== tex) this.ship.texture = tex;
    this.ship.position.set(x, y);

    // Blink while invulnerable, ghostly while flying back in, red-white flicker in the death-bomb window.
    let alpha = 1;
    if (pl.invuln > 0) alpha = (pl.invuln >> 2) & 1 ? 0.3 : 1;
    if (pl.respawn > 0) alpha = 0.55;
    this.ship.alpha = alpha;
    this.ship.tint = pl.hitTimer > 0 && ((this.time * 40) | 0) & 1 ? RED_TINT : 0xffffff;

    const flame = this.flame;
    flame.texture = this.atlas.flame[(this.time * 40) % 3 | 0];
    flame.position.set(x - SHIP_RX[lv] + 2, y);
    flame.scale.set((pl.firing ? 1.15 : 0.9) * (1 - 0.25 * pl.focusT), 1);
    flame.alpha = alpha;

    for (let d = 0; d < 2; d++) {
      const s = this.drones[d];
      s.visible = pl.drones > d;
      if (!s.visible) continue;
      const side = d === 0 ? 1 : -1;
      s.position.set(x - 2 + Math.sin(this.time * 3 + d * 3) * 1.2, y + side * 13 + Math.sin(this.time * 4 + d * 2) * 0.8);
      s.texture = this.atlas.drone[(this.time * 6) & 1];
    }

    // Aura: bomb light beats shield glow.
    const aura = this.aura;
    if (pl.bombTicks > 0) {
      aura.visible = true;
      aura.tint = FIRE_LIGHT;
      aura.alpha = 0.55 + 0.2 * Math.sin(this.time * 30);
      aura.scale.set(2.4 + 0.3 * Math.sin(this.time * 20));
    } else if (pl.shield > 0) {
      aura.visible = true;
      aura.tint = pl.shield > 1 ? BONE : GREEN;
      aura.alpha = 0.14 + 0.05 * Math.sin(this.time * 8); // faint: a bright cloud would swallow the silhouette
      aura.scale.set(1.7);
    } else aura.visible = false;
    aura.position.set(x, y);

    this.hitbox.position.set(x, y);
    this.hitbox.alpha = 0.35 + 0.65 * pl.focusT;
    this.focusRing.position.set(x, y);
    this.focusRing.alpha = 0.22 * pl.focusT;
  }
}
