// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.
// A theme sets: id, label, mood, fonts, margin {top, x, bottom} in mm, contact ('top' or 'end'),
// pageText (the style of the running header and footer), and css (every rule starts with .theme-<id>).

import wire from './wire.mjs';
import launch from './launch.mjs';
import civic from './civic.mjs';
import gallery from './gallery.mjs';
import gov from './gov.mjs';

export const THEMES = Object.fromEntries([wire, launch, civic, gallery, gov].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'wire';
