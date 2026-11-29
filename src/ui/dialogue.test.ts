import { expect, it } from 'vitest';
import { Dialogue } from './dialogue';

it('moves a newly opened blocking dialogue above a player at the lower edge', () => {
  const dlg = {
    py: -1, active: true, blocking: true, root: { y: 0, alpha: 1 },
    lines: [], idx: 0, shown: 0, len: 1, hold: 0, starts: new Int32Array(3),
    text: Array.from({ length: 3 }, () => ({ reveal() {} })), more: { visible: false },
  };

  Dialogue.prototype.update.call(dlg as unknown as Dialogue, 16, false, false, 200);

  expect(dlg.root.y).toBe(-132);
});
