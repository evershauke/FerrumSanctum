import { Ev, type EventQueue } from '../core/events';
import type { World } from '../sim/world';

export interface Achievement {
  id: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'blood', name: 'ERSTES BLUT', desc: 'EINEN GEGNER ZERSTÖREN' },
  { id: 'boss', name: 'KOLOSS GESTÜRZT', desc: 'EINEN BOSS BESIEGEN' },
  { id: 'st1', name: 'FABRIKWELT', desc: 'STAGE 1 ABSCHLIESSEN' },
  { id: 'st2', name: 'FLOTTENGRAB', desc: 'STAGE 2 ABSCHLIESSEN' },
  { id: 'st3', name: 'FESTUNGSBRECHER', desc: 'STAGE 3 ABSCHLIESSEN' },
  { id: 'win', name: 'FERRUM SANCTUM', desc: 'DAS SPIEL GEWINNEN' },
  { id: 'onecredit', name: 'EIN LEBEN LANG', desc: 'OHNE CONTINUE GEWINNEN' },
  { id: 'loop2', name: 'NOCH EINMAL', desc: 'DEN 2. DURCHLAUF ERREICHEN' },
  { id: 'win2', name: 'UNERBITTLICH', desc: 'DEN 2. DURCHLAUF GEWINNEN' },
  { id: 'winP', name: 'PILGERFAHRT', desc: 'MIT DEM PILGER GEWINNEN' },
  { id: 'winB', name: 'UNERSCHÜTTERLICH', desc: 'MIT DER BASTION GEWINNEN' },
  { id: 'flawless', name: 'MAKELLOS', desc: 'STAGE OHNE TREFFER/BOMBE' },
  { id: 'rankS', name: 'HEILIGER RANG', desc: 'RANG S IN EINER STAGE' },
  { id: 'deathbomb', name: 'LETZTE RETTUNG', desc: 'BOMBE IM LETZTEN MOMENT' },
  { id: 'graze100', name: 'STREIFSCHUSS', desc: '100 GRAZES IN EINEM LAUF' },
  { id: 'graze500', name: 'KLINGENTANZ', desc: '500 GRAZES IN EINEM LAUF' },
  { id: 'mult5', name: 'KETTENREAKTION', desc: 'MULTIPLIKATOR ×5' },
  { id: 'mult8', name: 'ENTFESSELT', desc: 'MULTIPLIKATOR ×8' },
  { id: 'million', name: 'MILLIONÄR', desc: '1.000.000 PUNKTE' },
  { id: 'fivemil', name: 'RELIQUIENSCHATZ', desc: '5.000.000 PUNKTE' },
  { id: 'frigate', name: 'KATHEDRALE', desc: 'VOLLE AUSBAUSTUFE' },
  { id: 'collector', name: 'ZEHNTEINTREIBER', desc: '1000 ITEMS IN EINEM LAUF' },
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
