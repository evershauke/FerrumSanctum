import type { de } from './de';
import { en_data } from './parts/data.en';
import { en_hud } from './parts/hud.en';
import { en_ui } from './parts/ui.en';

export const en: Record<keyof typeof de, string> = { 'lang.name': 'ENGLISH', ...en_ui, ...en_hud, ...en_data };
