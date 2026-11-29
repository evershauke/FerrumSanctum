import { Ev, type EventQueue } from '../core/events';
import type { World } from '../sim/world';

export interface Achievement {
  id: string;
  /** i18n keys (resolve with tk()) */
  name: string;
  desc: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'blood', name: 'ach.blood.name', desc: 'ach.blood.desc' },
  { id: 'boss', name: 'ach.boss.name', desc: 'ach.boss.desc' },
  { id: 'st1', name: 'ach.st1.name', desc: 'ach.st1.desc' },
  { id: 'st2', name: 'ach.st2.name', desc: 'ach.st2.desc' },
  { id: 'st3', name: 'ach.st3.name', desc: 'ach.st3.desc' },
  { id: 'win', name: 'ach.win.name', desc: 'ach.win.desc' },
  { id: 'onecredit', name: 'ach.onecredit.name', desc: 'ach.onecredit.desc' },
  { id: 'loop2', name: 'ach.loop2.name', desc: 'ach.loop2.desc' },
  { id: 'win2', name: 'ach.win2.name', desc: 'ach.win2.desc' },
  { id: 'winP', name: 'ach.winP.name', desc: 'ach.winP.desc' },
  { id: 'winB', name: 'ach.winB.name', desc: 'ach.winB.desc' },
  { id: 'flawless', name: 'ach.flawless.name', desc: 'ach.flawless.desc' },
  { id: 'rankS', name: 'ach.rankS.name', desc: 'ach.rankS.desc' },
  { id: 'deathbomb', name: 'ach.deathbomb.name', desc: 'ach.deathbomb.desc' },
  { id: 'graze100', name: 'ach.graze100.name', desc: 'ach.graze100.desc' },
  { id: 'graze500', name: 'ach.graze500.name', desc: 'ach.graze500.desc' },
  { id: 'mult5', name: 'ach.mult5.name', desc: 'ach.mult5.desc' },
  { id: 'mult8', name: 'ach.mult8.name', desc: 'ach.mult8.desc' },
  { id: 'million', name: 'ach.million.name', desc: 'ach.million.desc' },
  { id: 'fivemil', name: 'ach.fivemil.name', desc: 'ach.fivemil.desc' },
  { id: 'frigate', name: 'ach.frigate.name', desc: 'ach.frigate.desc' },
  { id: 'collector', name: 'ach.collector.name', desc: 'ach.collector.desc' },
];

/** Watches a live, ranked run once per frame and unlocks achievements into `got` (no allocations). */
export class AchievementTracker {
  /** Ids unlocked since the UI last showed them. */
  readonly fresh: string[] = [];
  private hitOpen = false;
  private clearSeen = false;

  constructor(readonly got: Set<string>) {}

  reset(): void {
    this.hitOpen = false;
    this.clearSeen = false;
  }

  private give(id: string): void {
    if (this.got.has(id)) return;
    this.got.add(id);
    this.fresh.push(id);
  }

  update(w: World, ev: EventQueue): void {
    for (let i = 0; i < ev.count; i++) {
      const t = ev.type[i];
      if (t === Ev.EnemyKilled) this.give('blood');
      else if (t === Ev.BossKilled) this.give('boss');
      else if (t === Ev.PlayerHit) this.hitOpen = true;
      else if (t === Ev.PlayerDeath) this.hitOpen = false;
      else if (t === Ev.Bomb && this.hitOpen) {
        // a bomb inside the death-bomb window cancels the death
        this.hitOpen = false;
        this.give('deathbomb');
      }
    }
    const s = w.scoring;
    if (s.grazes >= 100) this.give('graze100');
    if (s.grazes >= 500) this.give('graze500');
    if (s.maxMult >= 5) this.give('mult5');
    if (s.maxMult >= 8) this.give('mult8');
    if (s.score >= 1_000_000) this.give('million');
    if (s.score >= 5_000_000) this.give('fivemil');
    if (s.items >= 1000) this.give('collector');
    if (w.player.level >= 3) this.give('frigate');
    if (w.loop >= 2) this.give('loop2');

    const r = w.result;
    if (w.state !== 'clear' || !r) this.clearSeen = false;
    else if (!this.clearSeen) {
      this.clearSeen = true;
      if (r.stage < 3) this.give('st' + (r.stage + 1));
      if (s.stageMisses === 0 && s.stageBombs === 0) this.give('flawless');
      if (r.rank === 'S') this.give('rankS');
    }
  }

  victory(w: World): void {
    this.give('win');
    if (w.continues === 0) this.give('onecredit');
    if (w.loop >= 2) this.give('win2');
    if (w.player.cls === 0) this.give('winP');
    if (w.player.cls === 2) this.give('winB');
  }
}
