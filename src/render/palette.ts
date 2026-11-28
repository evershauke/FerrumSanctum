// The fixed palette. Every color in the game comes from here.
export const PAL = {
  void: '#0b0810', night: '#1a1222', dusk: '#2a1b30', smoke: '#3d2a3f',
  rustDark: '#5a2018', rust: '#8a3324', rustLight: '#b5502f',
  bronzeDark: '#6b4a22', bronze: '#a0702e', bronzeLight: '#d09a4a',
  boneDark: '#7c7160', bone: '#b8aa8c', boneLight: '#e8dcc0',
  greenDark: '#1f3326', green: '#35553a', greenLight: '#5f8a5a',
  fire: '#ffb030', fireLight: '#ffe080', ember: '#ff6a20', white: '#ffffff',
  // Enemy bullets: rim, body, core. Red / pink / violet only.
  redRim: '#5c0818', red: '#ff2848', redCore: '#ffd0d8',
  pinkRim: '#5a0c40', pink: '#ff4fb4', pinkCore: '#ffd8f0',
  violetRim: '#2a0f58', violet: '#a85cff', violetCore: '#eadcff',
  // Player hitbox: deliberately not a bullet color.
  hitbox: '#6fe8f0',
} as const;

export const BULLET_COLORS = [
  [PAL.redRim, PAL.red, PAL.redCore],
  [PAL.pinkRim, PAL.pink, PAL.pinkCore],
  [PAL.violetRim, PAL.violet, PAL.violetCore],
] as const;

/** '#rrggbb' → 0xrrggbb (for tints; call at init, not per frame). */
export const num = (c: string): number => parseInt(c.slice(1), 16);
