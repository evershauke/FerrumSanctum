import { Container, Sprite } from 'pixi.js';
import type { AudioEngine } from '../audio/audio';
import type { Line, Speaker } from '../data/dialogue/types';
import { lang, t, tk, type Key } from '../i18n';
import type { Atlas } from '../render/atlas';
import { COL, GLYPH_H, Label, rect, wrap } from './font';
import { covered } from './hud';
import type { World } from '../sim/world';

const CPS = 42; // typewriter characters per second
const HOLD_MS = 2600; // radio lines stay this long once fully typed
const LINE_CHARS = 48;
const MAX_LINES = 3;
const BOX_X = 44; // leaves the HUD column (shield, bombs, lives) at the left free
const BOX_Y = 172;
const BOX_W = 332;
const BOX_H = 38;
const PORTRAIT = 24;
/** Radio lines run during combat: no frame, see-through, only as high as their text (at least the portrait). */
const RADIO_ALPHA = 0.6;
const RADIO_MIN_H = PORTRAIT + 7;
/** Player below this y would sit under the box: radio fades, a boss dialogue moves to the top. */
const COVER_Y = BOX_Y - 12;
const TOP_SHIFT = 40 - BOX_Y;

/** Voice pitch per speaker, so each one is recognizable without the portrait. */
const RATE: Record<Speaker, number> = { ysolde: 1.3, hask: 0.85, oren: 1.0, choir: 0.55, boss: 0.7 };
const NAME: Record<Exclude<Speaker, 'boss'>, Key> = { ysolde: 'who.ysolde', hask: 'who.hask', oren: 'who.oren', choir: 'who.choir' };

export function roleKey(who: Speaker, bossName: string): Key {
  if (who !== 'boss') return `role.${who}`;
  return bossName === 'boss.pontifex.name' ? 'role.pontifex' : 'role.boss';
}

/**
 * Radio and boss dialogue box (text only, UI side). Radio lines run on their own while the game goes on;
 * blocking dialogues wait for the player (fire = next line, bomb = skip) while the UI holds the sim.
 */
export class Dialogue {
  readonly root = new Container();
  active = false;
  blocking = false;

  private lines: readonly Line[] = [];
  private idx = 0;
  private shown = 0;
  private len = 0;
  private hold = 0;
  private bossTex = '';
  private bossName = '';
  private py = -1;
  private drop = 0;
  /** Speakers already introduced in this run: only their first line names the role. */
  private readonly met = new Set<string>();
  private readonly portrait = new Sprite();
  private readonly border: Sprite;
  private readonly fill: Sprite;
  private readonly name: Label;
  private readonly text: Label[] = [];
  private readonly starts = new Int32Array(MAX_LINES);
  private readonly more: Label;
  private readonly help: Label;
  /** Key hint shown on blocking dialogues ('' on touch). */
  keyHelp = '';

  constructor(private readonly atlas: Atlas, private readonly audio: AudioEngine) {
    this.border = rect(this.root, COL.bronze, BOX_X - 1, BOX_Y - 1, BOX_W + 2, BOX_H + 2);
    this.fill = rect(this.root, COL.void, BOX_X, BOX_Y, BOX_W, BOX_H, 0.92);
    rect(this.root, COL.boneDark, BOX_X + 4, BOX_Y + 3, PORTRAIT + 2, PORTRAIT + 2);
    this.portrait.anchor.set(0.5);
    this.portrait.position.set(BOX_X + 5 + PORTRAIT / 2, BOX_Y + 4 + PORTRAIT / 2);
    this.root.addChild(this.portrait);
    const tx = BOX_X + PORTRAIT + 12;
    this.name = new Label(this.root);
    this.name.position.set(tx, BOX_Y + 3);
    for (let i = 0; i < MAX_LINES; i++) {
      const l = new Label(this.root);
      l.position.set(tx, BOX_Y + 3 + (i + 1) * (GLYPH_H + 1));
      this.text.push(l);
    }
    this.help = new Label(this.root);
    this.help.position.set(BOX_X + BOX_W - 14, BOX_Y + BOX_H - GLYPH_H - 1);
    this.more = new Label(this.root);
    this.more.position.set(BOX_X + BOX_W - 4, BOX_Y + BOX_H - GLYPH_H - 1);
    this.root.visible = false;
  }

  /** `bossId` / `bossName` (text key) are used for lines spoken by 'boss'. */
  open(lines: readonly Line[], blocking: boolean, bossId = '', bossName = ''): void {
    this.lines = lines;
    this.blocking = blocking;
    this.bossTex = bossId;
    this.bossName = bossName;
    this.active = lines.length > 0;
    this.root.visible = this.active;
    this.idx = 0;
    if (this.active) this.show();
  }

  reset(): void {
    this.met.clear();
  }

  close(): void {
    this.audio.stopVoice();
    this.active = false;
    this.blocking = false;
    this.root.visible = false;
  }

  /** Per frame. `ok` / `skip` are fresh presses; they only count in blocking dialogues. */
  update(dtMs: number, ok: boolean, skip: boolean, playerY = -1, w: World | null = null): void {
    this.py = playerY;
    if (!this.active) return;
    if (this.blocking) this.root.y = playerY > COVER_Y ? TOP_SHIFT : this.drop;
    else {
      // The radio box also steps back for enemies under it; their bullets are drawn above it anyway.
      const hide = playerY > COVER_Y || (w !== null && covered(w, BOX_X, BOX_Y + this.drop, BOX_X + BOX_W, BOX_Y + BOX_H, false));
      this.root.alpha += ((hide ? 0.3 : 1) - this.root.alpha) * Math.min(1, dtMs / 120);
    }
    if (this.blocking && skip) return this.close();
    const typed = this.shown >= this.len;
    if (this.blocking && ok) {
      if (typed) this.next();
      else this.shown = this.len;
    } else if (typed) {
      this.hold += dtMs;
      if (!this.blocking && this.hold > HOLD_MS) this.next();
    } else {
      const before = this.shown | 0;
      this.shown = Math.min(this.len, this.shown + (dtMs * CPS) / 1000);
      const now = this.shown | 0;
      if (now !== before && now % 2 === 0 && !this.lines[this.idx].audio) this.audio.voice(RATE[this.lines[this.idx].who]);
    }
    if (!this.active) return;
    for (let i = 0; i < MAX_LINES; i++) this.text[i].reveal(this.shown - this.starts[i]);
    this.more.visible = this.blocking && this.shown >= this.len && ((performance.now() / 300) | 0) % 2 === 0;
  }

  private next(): void {
    if (++this.idx >= this.lines.length) return this.close();
    this.show();
  }

  /** Sets up the current line (allocates once per line, not per frame). */
  private show(): void {
    const line = this.lines[this.idx];
    this.root.alpha = 1;
    const boss = line.who === 'boss';
    // Recordings per language only (public/assets/voice/<lang>/…), so voice and subtitles never differ.
    if (line.audio) this.audio.speak(import.meta.env.BASE_URL + 'assets/voice/' + lang + '/' + line.audio, line.who === 'choir');
    else this.audio.stopVoice();
    const who = boss ? this.bossName : line.who;
    let name = boss ? tk(this.bossName) : t(NAME[line.who as Exclude<Speaker, 'boss'>]);
    if (!this.met.has(who)) {
      this.met.add(who);
      name += ' · ' + t(roleKey(line.who, this.bossName));
    }
    this.name.set(name, boss ? COL.fireLight : COL.bronzeLight);
    const tex = boss ? this.atlas.enemy(this.bossTex).tex : this.atlas.portrait(line.who);
    this.portrait.texture = tex;
    this.portrait.scale.set(Math.min(1, PORTRAIT / Math.max(tex.width, tex.height)));
    const rows = wrap(line.text, LINE_CHARS);
    let at = 0;
    for (let i = 0; i < MAX_LINES; i++) {
      this.starts[i] = at;
      // shortcut: words stay intact and rows past three are dropped; paginate if dialogue needs more than 48 chars per word or 144 total.
      this.text[i].set(rows[i] ?? '', COL.bone);
      at += (rows[i] ?? '').length;
    }
    this.len = at;
    const h = this.blocking ? BOX_H : Math.max(RADIO_MIN_H, (Math.min(rows.length, MAX_LINES) + 1) * (GLYPH_H + 1) + 5);
    // Everything is laid out for the full box; the shorter radio box slides down to the same bottom edge.
    this.drop = BOX_H - h;
    this.border.visible = this.blocking;
    this.fill.alpha = this.blocking ? 0.92 : RADIO_ALPHA;
    this.fill.height = h;
    this.root.y = this.blocking && this.py > COVER_Y ? TOP_SHIFT : this.drop;
    this.name.setShadow(COL.void);
    for (const l of this.text) l.setShadow(COL.void);
    this.shown = 0;
    this.hold = 0;
    // Shares the bottom row with a third line of text; boss names are too long for the name row.
    this.help.set(this.blocking && rows.length < MAX_LINES ? this.keyHelp : '', COL.boneDark, 'right');
    this.more.set(this.idx < this.lines.length - 1 ? '>' : '\x06', COL.bronzeLight, 'right');
    for (let i = 0; i < MAX_LINES; i++) this.text[i].reveal(0);
  }
}
