/** Who speaks: the class's radio partner, the Iron Choir, or the current boss (name and sprite from its def). */
export type Speaker = 'ysolde' | 'hask' | 'oren' | 'choir' | 'boss';

export interface Line {
  who: Speaker;
  text: string;
  /** Optional voice file (public/assets/voice/<lang>/<file>, e.g. 's1-hask.ogg'); without it only the text runs. */
  audio?: string;
}

/**
 * Dialogue slots of one class in one language. Ids: `s<N>.start` (radio at stage start), `s<N>.<name>` (radio from a
 * `{ t, say }` stage event, which names the full id), `s<N>.mid.pre|post`, `s<N>.end.pre|post` (blocking, before/after the mid-/end-boss).
 */
export type Script = Partial<Record<string, Line[]>>;
