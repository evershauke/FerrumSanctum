// "Copy result": a few lines of plain text for chats and social media, plus a selectable fallback.
import { SHIP_CLASSES } from '../data/ships';
import { lang, t, tf, tk, type Key } from '../i18n';
import { dayOf, dayText } from './daily';

const VOW_NAMES: readonly Key[] = ['card.vow.0', 'card.vow.1', 'card.vow.2'];
export const GAME_URL = 'evershauke.github.io/FerrumSanctum';
/** Day number 1 of the daily rite (the day it shipped). */
const RITE_ONE = dayOf(Date.UTC(2026, 10, 29));

export interface Card {
  cls: number;
  /** Stage reached (1-based) out of `stages`. */
  stage: number;
  stages: number;
  bosses: number;
  bossTotal: number;
  score: number;
  maxMult: number;
  grazes: number;
  vows: number;
  loop: number;
  won: boolean;
  continues: number;
  rush: boolean;
  /** Day of the daily rite, or null. */
  day: number | null;
}

/** Pixel-font strings are all caps; single words read better capitalised in a chat. */
const word = (s: string): string => s.charAt(0) + s.slice(1).toLocaleLowerCase(lang);

export function scoreText(c: Card): string {
  const num = (n: number): string => Math.round(n).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
  const mult = lang === 'de' ? c.maxMult.toFixed(1).replace('.', ',') : c.maxMult.toFixed(1);
  const done = c.won ? c.stages : c.stage;
  const bosses = tf('card.bosses', c.bosses, c.bossTotal);
  const where = (c.won ? word(t('ui.sc.win')) : tf('card.stage', c.stage)) + ' ' + '▰'.repeat(done) + '▱'.repeat(Math.max(0, c.stages - done));
  const lines = [`FERRUM SANCTUM · ${word(tk(SHIP_CLASSES[c.cls].name))}`];
  if (c.day !== null) lines.push(`${t('ui.menu.daily')} #${c.day - RITE_ONE + 1} · ${dayText(c.day)}`);
  if (c.rush) lines.push(`${t('ui.rush.title')} · ${bosses}`);
  else lines.push(`${where} · ${bosses}` + (c.loop > 1 ? ' · ' + tf('card.loop', c.loop) : ''));
  lines.push(tf('card.score', num(c.score), mult, num(c.grazes)));
  const vows = VOW_NAMES.filter((_, i) => c.vows & (1 << i)).map((k) => t(k));
  if (vows.length) lines.push(tf('card.vows', vows.join(', ')));
  // A continue zeroes the score: say so, or the numbers would not compare.
  if (c.continues > 0) lines.push(tf('ui.credits', c.continues));
  lines.push(GAME_URL);
  return lines.join('\n');
}

let box: HTMLElement | null = null;

export function closeCopyBox(): void {
  box?.remove();
  box = null;
}

/** Copies the text; where the clipboard is blocked it is shown ready selected instead (Esc or a tap outside closes). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    showCopyBox(text);
    return false;
  }
}

function showCopyBox(text: string): void {
  closeCopyBox();
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(11,8,16,.9);color:#d9ceb4;font:14px monospace';
  const label = document.createElement('label');
  label.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:8px';
  label.textContent = t('card.manual');
  const area = document.createElement('textarea');
  area.readOnly = true;
  area.value = text;
  area.rows = text.split('\n').length + 1;
  area.style.cssText = 'width:min(440px,90vw);padding:8px;background:#0b0810;color:inherit;border:1px solid #8a6a3a;font:inherit;resize:none;user-select:text';
  // The game must not see keys typed here (Ctrl+C, R = restart).
  area.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') closeCopyBox();
  });
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target === el) closeCopyBox();
  });
  label.appendChild(area);
  el.appendChild(label);
  document.body.appendChild(el);
  box = el;
  area.focus();
  area.select();
}
