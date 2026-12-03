import { it } from 'vitest';
import { dialogue } from '../data/dialogue';
import { Bot } from './bot';
import type { PackageId } from './defs';
import { World } from './world';

// Run length probe (Z1) and boss timeouts (B1): VITE_RUNTIME=<seeds> npx vitest run src/sim/runtime.test.ts --silent=false
// VITE_NORATE=1 never takes the package with the fire rate. VITE_PACK=<id> compares packages: exactly that one, before stage 2.
// A vulnerable bot (15 ticks reaction) plays the whole campaign.
// Sim time is measured. Everything on the UI side is estimated with the constants below (German texts).
const SEEDS = Number(import.meta.env.VITE_RUNTIME);
const NORATE = !!import.meta.env.VITE_NORATE;
const PACK = import.meta.env.VITE_PACK as PackageId | undefined;
const READ_CPS = 17; // reading speed in blocking dialogues
const LINE_S = 0.4; // key press per line
const POST_S = 1.9; // DLG_POST_MS, then the item shower is collected (about 1.9 s after the kill)
const CLEAR_S = 1.2; // ui.ts: end of stage until the results screen
const RESULTS_S = 4.5; // rows animate for about 2.5 s, then a key press
const UPGRADE_S = 6; // reading three cards

const dlgSeconds = (cls: number, stage: number): number => {
  let s = 0;
  for (const slot of ['mid.pre', 'mid.post', 'end.pre', 'end.post']) {
    const lines = dialogue('de', cls, `s${stage + 1}.${slot}`);
    if (!lines) continue;
    for (const l of lines) s += l.text.length / READ_CPS + LINE_S;
    if (slot.endsWith('post')) s += POST_S;
  }
  return s;
};

const median = (a: number[]): number => [...a].sort((x, y) => x - y)[a.length >> 1];
const min = (s: number): string => (s / 60).toFixed(1);

it.skipIf(!SEEDS)('run length', { timeout: 3_600_000 }, () => {
  for (let cls = 0; cls < 3; cls++) {
    const total: number[] = [], sim: number[] = [], stageS: number[] = [], bossS: number[] = [], conts: number[] = [];
    const boss = new Map<string, { s: number[]; phases: number; timeouts: number; escapes: number }>();
    let dlg = 0, menu = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const w = new World(seed);
      const held = new Uint8Array(7), pressed = new Uint8Array(7);
      const bot = new Bot(15);
      const offer: PackageId[] = [];
      let ticks = 0, bossTicks = 0, c = 0;
      w.player.setClass(cls);
      dlg = 0;
      for (let s = 0; s < 4; s++) {
        if (s > 0) {
          w.offerUpgrades(offer);
          const pick = PACK ? (s === 1 ? PACK : undefined) : (offer.find((u) => !(NORATE && u === 'martyr')) ?? offer[0]);
          if (pick) w.chooseUpgrade(pick);
        }
        w.startStage(s);
        const here = new Map<string, number>();
        for (let t = 0; t < 900 * 120 && w.state !== 'clear'; t++) {
          if (w.state === 'gameover') { w.continueRun(); c++; }
          bot.update(w, held, pressed);
          const b = w.boss;
          const id = b?.def.id ?? '';
          const ph = b?.phase ?? 0;
          const expiring = b !== null && !b.fleeing && b.phaseTimeLeft < 0.009;
          const wasFleeing = b?.fleeing ?? false;
          w.step({ held, pressed });
          w.events.clear();
          ticks++;
          if (b) {
            bossTicks++;
            here.set(id, (here.get(id) ?? 0) + 1);
            let r = boss.get(id);
            if (!r) boss.set(id, (r = { s: [], phases: 0, timeouts: 0, escapes: 0 }));
            const changed = b.def.id === id && (b.phase !== ph || (b.fleeing && !wasFleeing));
            const died = !b.active || b.def.id !== id;
            if (changed || (died && !wasFleeing)) {
              r.phases++;
              if (changed && expiring) r.timeouts++;
              if (b.fleeing && !wasFleeing) r.escapes++;
            }
          }
        }
        if (w.state !== 'clear') throw new Error(`stage ${s + 1} did not end (class ${cls}, seed ${seed})`);
        for (const [id, n] of here) boss.get(id)!.s.push(n / 120);
        dlg += dlgSeconds(cls, s);
      }
      menu = 4 * CLEAR_S + 3 * (RESULTS_S + UPGRADE_S);
      const simS = ticks / 120;
      sim.push(simS);
      bossS.push(bossTicks / 120);
      stageS.push(simS - bossTicks / 120);
      total.push(simS + dlg + menu);
      conts.push(c);
    }
    console.log(`CLASS ${cls}: total median ${min(median(total))} min (min ${min(Math.min(...total))}, max ${min(Math.max(...total))}) · without dialogue ${min(median(total) - dlg)} · stage ${min(median(stageS))} · boss ${min(median(bossS))} · dialogue ${min(dlg)} · menus ${min(menu)} · continues median ${median(conts)}`);
    for (const [id, r] of boss) console.log(`  ${id}: ${median(r.s).toFixed(0)} s · phases ended ${r.phases}, timed out ${r.timeouts} (${((100 * r.timeouts) / Math.max(1, r.phases)).toFixed(0)} %), escaped ${r.escapes}/${r.s.length}`);
  }
});
