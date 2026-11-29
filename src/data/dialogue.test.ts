import { expect, it } from 'vitest';
import { ALL_SCRIPTS } from './dialogue';
import { wrap } from '../ui/font';

it('keeps every localized dialogue line within the three visible rows', () => {
  for (const [lang, scripts] of Object.entries(ALL_SCRIPTS)) {
    for (const script of [...scripts.cls, scripts.common]) {
      for (const [slot, lines] of Object.entries(script)) {
        for (const line of lines ?? []) {
          const rows = wrap(line.text, 48);
          expect(rows.length, `${lang} ${slot}: ${line.text}`).toBeLessThanOrEqual(3);
          expect(rows.every((row) => row.length <= 48), `${lang} ${slot}: ${line.text}`).toBe(true);
        }
      }
    }
  }
});
