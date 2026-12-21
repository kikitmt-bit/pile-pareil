// Les petites têtes rondes des joueurs, dessinées en SVG : une couleur et une coiffure par place, une humeur selon le moment.
export const COLORS = ["#FF6B57", "#22B8A0", "#7B61FF", "#FFB627", "#3A86FF", "#FF4FA3", "#7CC242", "#FF8E3C", "#9C6B4E", "#13A3C4"];
const INK = "#2B1E3F";
// coiffures : un petit dessin au sommet de la tête
const HAIR = [
  `<path d="M38 14c4-8 14-10 18-3" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M28 20c6-10 30-12 40 0-12-4-28-4-40 0z" fill="${INK}"/>`,
  `<circle cx="50" cy="9" r="6" fill="${INK}"/>`,
  `<path d="M34 18l6-11 5 9 5-10 5 10 5-9 6 11" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M50 14V4m0 0l-5 4m5-4l5 4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M26 26c2-14 16-20 30-17 10 2 16 9 18 17-8-7-20-10-48 0z" fill="${INK}"/>`,
  `<path d="M42 15c-6-4-6-10 0-11 4 0 6 4 8 8 2-4 4-8 8-8 6 1 6 7 0 11z" fill="${INK}"/>`,
  `<path d="M30 20c4-6 8-6 10-1 2-6 8-6 10 0 2-6 8-6 10 0 3-5 7-4 10 1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  `<rect x="34" y="4" width="32" height="12" rx="3" fill="${INK}"/><rect x="26" y="14" width="48" height="5" rx="2.5" fill="${INK}"/>`,
  `<path d="M50 15c0-8 6-12 12-10" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="64" cy="5" r="4" fill="${INK}"/>`,
];
// humeurs : wait (réfléchit), done (a répondu), happy (a des jumeaux), alone (tout seul), wow (tout le monde pareil)
const EYES = {
  wait: `<circle cx="39" cy="50" r="7" fill="#fff"/><circle cx="61" cy="50" r="7" fill="#fff"/><circle cx="41" cy="46" r="3.5" fill="${INK}"/><circle cx="63" cy="46" r="3.5" fill="${INK}"/>`,
  done: `<path d="M32 50q7-7 14 0M54 50q7-7 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  happy: `<path d="M32 50q7-8 14 0M54 50q7-8 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  alone: `<circle cx="39" cy="51" r="6" fill="#fff"/><circle cx="61" cy="51" r="6" fill="#fff"/><circle cx="39" cy="53" r="3" fill="${INK}"/><circle cx="61" cy="53" r="3" fill="${INK}"/><path d="M31 41l12 4M69 41l-12 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  wow: `<path d="M39 42l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8zM61 42l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
};
const MOUTH = {
  wait: `<path d="M44 67h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  done: `<path d="M42 65q8 6 16 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  happy: `<path d="M38 62q12 16 24 0z" fill="${INK}"/>`,
  alone: `<ellipse cx="50" cy="68" rx="4" ry="5" fill="${INK}"/>`,
  wow: `<path d="M36 61q14 20 28 0z" fill="${INK}"/><path d="M42 66q8 5 16 0" fill="#FF8FA3"/>`,
};
export function head(i, mood = "wait") {
  const c = COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length], m = EYES[mood] ? mood : "wait";
  return `<svg class="head h-${m}" viewBox="0 0 100 100" aria-hidden="true">${HAIR[i % HAIR.length]}<circle cx="50" cy="55" r="36" fill="${c}" stroke="${INK}" stroke-width="4"/>`
    + `<circle cx="27" cy="63" r="5" fill="#fff" opacity=".35"/><circle cx="73" cy="63" r="5" fill="#fff" opacity=".35"/>${EYES[m]}${MOUTH[m]}</svg>`;
}
