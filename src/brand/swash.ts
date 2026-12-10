// src/brand/swash.ts
// Single source for the APT Infosoft signature motif: the calligraphic swash "i"
// traced from public/main_logo2.png (26 nodes: 6 dot + 20 stem).
// Coordinates live in the TRACED_I_VIEWBOX space.

export const TRACED_I_VIEWBOX = '80 90 380 530';

/** Teardrop dot of the swash "i" — used as the brand "spark". */
export const TRACED_I_DOT =
  'M 367.0,177.0 C 363.5,173.3 361.7,176.2 366.0,169.0 C 370.3,161.8 384.6,139.6 392.6,133.9 C 400.6,128.2 408.6,130.8 414.0,135.0 C 419.4,139.2 429.5,149.7 425.0,159.0 C 420.5,168.3 396.7,188.0 387.0,191.0 C 377.3,194.0 370.5,180.7 367.0,177.0 Z';

/** Curved, leaning stem of the swash "i". */
export const TRACED_I_STEM =
  'M 243.0,333.0 C 243.0,333.0 162.3,398.2 144.0,411.0 C 125.7,423.8 133.0,410.0 133.0,410.0 C 133.0,410.0 171.7,368.2 192.0,351.0 C 212.3,333.8 239.8,316.5 255.0,307.0 C 270.2,297.5 268.7,295.5 283.0,294.0 C 297.3,292.5 341.0,298.0 341.0,298.0 C 341.0,298.0 186.7,475.0 153.0,516.0 C 119.3,557.0 139.0,544.0 139.0,544.0 C 139.0,544.0 140.0,562.3 158.0,557.0 C 176.0,551.7 210.3,537.3 247.0,512.0 C 283.7,486.7 378.0,405.0 378.0,405.0 L 382.0,413.0 C 382.0,413.0 319.7,473.0 292.5,496.0 C 265.3,519.0 244.6,537.6 219.0,551.0 C 193.4,564.4 154.2,572.4 138.7,576.1 C 123.2,579.8 130.1,579.9 126.0,573.0 C 121.9,566.1 113.4,548.7 114.0,535.0 C 114.6,521.3 121.2,508.8 129.7,490.6 C 138.2,472.4 146.1,452.3 165.0,426.0 C 183.9,399.7 243.0,333.0 243.0,333.0 Z';

/**
 * The "Swash Line": a single open stroke abstracted from the stem's gesture
 * (rise, lean, sweeping return). Used as underline, connector and progress line.
 * viewBox 0 0 200 16.
 */
export const SWASH_UNDERLINE = 'M 2,12 C 40,13 92,4 132,3.5 C 160,3 184,5 198,8';
