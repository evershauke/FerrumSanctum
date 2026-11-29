import { Container, Sprite } from 'pixi.js';
import { t, tf } from '../i18n';
import type { Atlas } from '../render/atlas';
import type { World } from '../sim/world';
import { COL, Label } from './font';
import { fmt } from './hud';
import type { GhostTrack } from './ghost';

/** Cold grey-blue and mostly see-through: neither the own ship nor anything that hurts. */
const TINT = 0x6f9db8;
const ALPHA = 0.34;
/** Near the own ship the ghost almost vanishes, so it never covers the hitbox. */
const NEAR_R = 28;
const NEAR_ALPHA = 0.1;

/** The ghost ship (below shots, ship and every bullet) and the score gap in the HUD. */
export class GhostView {
  private readonly body = new Container();
  private readonly ship: Sprite;
  private readonly tag: Label;
  private readonly gap: Label;
  private shown = NaN;

  constructor(layer: Container, hud: Container, private readonly atlas: Atlas) {
    this.ship = this.body.addChild(new Sprite());
    this.ship.anchor.set(0.5);
    this.ship.tint = TINT;
    this.tag = new Label(this.body);
    this.tag.position.set(0, -17);
    layer.addChild(this.body);
    this.gap = new Label(hud);
    this.gap.position.set(6, 33);
    this.body.visible = this.gap.visible = false;
  }

  draw(track: GhostTrack, w: World | null, alpha: number, enabled: boolean): void {
    const ref = track.ref;
    const on = enabled && w !== null && ref !== null;
    this.gap.visible = on;
    this.body.visible = on && track.pose(w, alpha);
    if (!on) {
      this.shown = NaN;
      return;
    }
    const gap = w.scoring.score - track.score(w);
    if (gap !== this.shown) {
      this.shown = gap;
      this.gap.set(tf('hud.ghost.gap', (gap < 0 ? '-' : '+') + fmt(Math.abs(gap))), gap < 0 ? COL.rustLight : COL.boneDark);
    }
    if (!this.body.visible) return;
    const tex = this.atlas.ship[ref.cls * 4 + (track.seg()?.lv ?? 0)][1];
    if (this.ship.texture !== tex) {
      this.ship.texture = tex;
      this.tag.set(t('hud.ghost'), TINT, 'center');
    }
    this.body.position.set(track.x, track.y);
    this.body.alpha = Math.hypot(track.x - w.player.x, track.y - w.player.y) < NEAR_R ? NEAR_ALPHA : ALPHA;
  }
}
