import type { Input } from '../core/input';
import { Rng } from '../core/rng';
import { BulletStore, updateEnemyBullets, type BulletHitResult } from './bullets';
import { Player } from './player';
import { stressStep } from './stress';
import { DT, ENEMY_BULLET_CAP, GRAZE_R, NO_SPAWN_R, PLAYER_HITBOX_R } from './tuning';

export class World {
  tick = 0;
  readonly rng: Rng;
  readonly player = new Player();
  readonly enemyBullets = new BulletStore(ENEMY_BULLET_CAP);
  /** Ticks the simulation stays frozen (hitstop). */
  freezeTicks = 0;

  /** Stress test: number of active emitters. */
  stressLevel = 3;
  totalHits = 0;
  totalGrazes = 0;

  private readonly hitResult: BulletHitResult = { hits: 0, grazes: 0 };

  constructor(seed: number) {
    this.rng = new Rng(seed);
  }

  /** Spawns an enemy bullet unless it would appear right on top of the player (fairness rule). */
  spawnEnemyBullet(x: number, y: number, vx: number, vy: number, kind: number): void {
    const dx = x - this.player.x;
    const dy = y - this.player.y;
    if (dx * dx + dy * dy < NO_SPAWN_R * NO_SPAWN_R) return;
    this.enemyBullets.spawn(x, y, vx, vy, kind);
  }

  step(input: Input): void {
    if (this.freezeTicks > 0) {
      this.freezeTicks--;
      return;
    }
    this.tick++;
    this.player.update(input);
    stressStep(this);
    updateEnemyBullets(
      this.enemyBullets, DT, this.player.x, this.player.y, PLAYER_HITBOX_R, GRAZE_R, this.hitResult,
    );
    this.totalHits += this.hitResult.hits;
    this.totalGrazes += this.hitResult.grazes;
  }
}
