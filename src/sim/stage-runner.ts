import { Ev } from '../core/events';
import { ENEMIES } from '../data/enemies';
import { MOMENTS } from '../data/moments';
import type { StageDef, StageEvent } from './defs';
import { spawnEnemy } from './enemies';
import { startMoment } from './moments';
import { BANNER_TICKS, secToTicks } from './tuning';
import type { World } from './world';

interface Compiled {
  tick: number;
  ev: StageEvent;
  member: number;
}

/** Expands spawn groups into single entries and sorts by time. Runs once at stage start. */
export function compileStage(def: StageDef): Compiled[] {
  const out: Compiled[] = [];
  for (const ev of def.events) {
    if ('spawn' in ev) {
      const ed = ENEMIES[ev.spawn];
      if (!ed) throw new Error(`Stage ${def.id}: unknown enemy '${ev.spawn}'`);
      if (ed.split && !ENEMIES[ed.split.spawn]) throw new Error(`Enemy ${ed.id}: unknown split enemy '${ed.split.spawn}'`);
      const n = ev.n ?? 1;
      for (let m = 0; m < n; m++) out.push({ tick: secToTicks(ev.t + m * (ev.every ?? 0.3)), ev, member: m });
    } else {
      if ('moment' in ev && !MOMENTS[ev.moment]) throw new Error(`Stage ${def.id}: unknown moment '${ev.moment}'`);
      if ('boss' in ev && !ENEMIES[ev.boss]) throw new Error(`Stage ${def.id}: unknown boss '${ev.boss}'`);
      out.push({ tick: secToTicks(ev.t), ev, member: 0 });
    }
  }
  return out.sort((a, b) => a.tick - b.tick);
}

/** Plays a stage timeline. The clock stops while a blocking boss lives. */
export class StageRunner {
  tick = 0;
  ended = false;
  private next = 0;
  private blockUid = 0;
  private readonly evs: Compiled[];

  /** `startS` > 0 jumps into the timeline (debug `?t=`): earlier spawns are skipped, bg/music still apply. */
  constructor(readonly def: StageDef, w: World, startS = 0) {
    this.evs = compileStage(def);
    w.bg = def.bg;
    w.music = def.music;
    this.tick = secToTicks(startS);
    while (this.next < this.evs.length && this.evs[this.next].tick < this.tick) {
      const ev = this.evs[this.next++].ev;
      if ('bg' in ev) w.bg = ev.bg;
      else if ('music' in ev) w.music = ev.music;
    }
  }

  /** Seconds on the stage clock. */
  get seconds(): number {
    return this.tick / 120;
  }

  update(w: World): void {
    if (w.moment) return; // the clock waits for the moment to pass
    if (this.blockUid !== 0) {
      let alive = false;
      for (let i = 0; i < w.enemies.length; i++) {
        const e = w.enemies[i];
        if (e.active && e.uid === this.blockUid) alive = true;
      }
      if (alive) return;
      this.blockUid = 0;
    }
    this.tick++;
    while (this.next < this.evs.length && this.evs[this.next].tick <= this.tick) {
      const c = this.evs[this.next++];
      this.run(w, c.ev, c.member);
      if (this.blockUid !== 0 || w.moment) return;
    }
  }

  private run(w: World, ev: StageEvent, member: number): void {
    if ('spawn' in ev) spawnEnemy(w, ENEMIES[ev.spawn], ev, member);
    else if ('boss' in ev) {
      const e = spawnEnemy(w, ENEMIES[ev.boss], null, 0);
      if (e) {
        w.events.push(Ev.BossEnter, e.x, e.y, e.def.radius);
        if (ev.blocking) this.blockUid = e.uid;
      }
    } else if ('warning' in ev) {
      w.banner = ev.warning;
      w.bannerTicks = BANNER_TICKS;
      w.bannerWarning = true;
      w.events.push(Ev.Warning, 0, 0);
    } else if ('banner' in ev) {
      w.banner = ev.banner;
      w.bannerTicks = BANNER_TICKS;
      w.bannerWarning = false;
    } else if ('bg' in ev) w.bg = ev.bg;
    else if ('music' in ev) w.music = ev.music;
    else if ('scenery' in ev) {
      w.scenery = ev.scenery;
      w.sceneryY = ev.y ?? 0.5;
      w.scenerySeq++;
    } else if ('moment' in ev) startMoment(w, MOMENTS[ev.moment]);
    else if ('end' in ev) this.ended = true;
  }
}
