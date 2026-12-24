// Les dessins du jeu, tous en SVG : le logo, les marionnettes-chaussettes des joueurs, les petites chaussettes et le dos des cartes.
export const INK = "#22203A";
export const COLORS = ["#FF7DB4", "#4FC3E8", "#FFC93C", "#5CCB7A", "#FF9A4D", "#A78BFA", "#FF6B5E", "#2EC4B6", "#C98BE0", "#9BD13D", "#F2A6C4", "#7FA8FF"];
const PATS = ["stripes", "dots", "zigzag", "checks"];
const S = `stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;
let ids = 0;

// Les motifs, un par équipe
function pattern(id, pat, c) {
  const W = "rgba(255,255,255,.62)", D = "rgba(34,32,58,.16)";
  const b = { stripes: `<rect width="20" height="20" fill="${c}"/><rect width="20" height="9" fill="${W}"/>`,
    dots: `<rect width="20" height="20" fill="${c}"/><circle cx="5" cy="5" r="3.6" fill="${W}"/><circle cx="15" cy="15" r="3.6" fill="${W}"/>`,
    zigzag: `<rect width="20" height="20" fill="${c}"/><path d="M-2 13L5 5l10 10 7-8" fill="none" stroke="${W}" stroke-width="5"/>`,
    checks: `<rect width="20" height="20" fill="${c}"/><rect width="10" height="20" fill="${W}" opacity=".7"/><rect width="20" height="10" fill="${D}"/>` }[pat];
  return `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">${b}</pattern>`;
}

// Ce que chaque marionnette porte sur la tête : c'est à ça qu'on reconnaît les joueurs d'une même équipe.
const HATS = [
  `<circle cx="50" cy="9" r="10" fill="#FF6B5E" ${S} stroke-width="3.5"/><path d="M45 6l3 3M52 4l1 4M55 11l-4 1" ${S} stroke-width="2.5" fill="none"/>`,
  `<path d="M50 15Q36 0 27 8q-3 8 23 9zM50 15Q64 0 73 8q3 8-23 9z" fill="#FFC93C" ${S} stroke-width="3.5"/><circle cx="50" cy="13" r="4.5" fill="#fff" ${S} stroke-width="3"/>`,
  `<path d="M27 18Q26 4 34 10q0-12 9-4 3-11 10-2 7-8 10 3 10-6 9 12" fill="#8A5A3B" ${S} stroke-width="3.5"/>`,
  `<path d="M30 18l-3-16 12 8 11-10 11 10 12-8-3 16z" fill="#FFC93C" ${S} stroke-width="3.5"/>`,
  `<path d="M22 22Q22 0 50 0t28 22z" fill="#2EC4B6" ${S} stroke-width="3.5"/><path d="M20 23h60" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M20 23h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M12 40Q-3 28 9 15q6 8 12 9zM88 40Q103 28 91 15q-6 8-12 9z" fill="#FF9A4D" ${S} stroke-width="3.5"/><path d="M34 13q16-9 32 0" ${S} stroke-width="7" fill="none"/>`,
  `<path d="M34 16L34 -1h32v17z" fill="${INK}"/><path d="M20 16h60" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M36 10h28" stroke="#FF6B5E" stroke-width="5"/>`,
  `<g ${S} stroke-width="3"><circle cx="61" cy="10" r="6" fill="#fff"/><circle cx="71" cy="14" r="6" fill="#fff"/><circle cx="68" cy="24" r="6" fill="#fff"/><circle cx="58" cy="22" r="6" fill="#fff"/><circle cx="64.500" cy="17" r="5" fill="#FFC93C"/></g>`,
  `<path d="M38 13V-2M50 11V-6M62 13V-2" ${S} stroke-width="4.500"/><circle cx="38" cy="-3" r="4" fill="#A78BFA" ${S} stroke-width="3"/><circle cx="50" cy="-6" r="4" fill="#FF6B5E" ${S} stroke-width="3"/><circle cx="62" cy="-3" r="4" fill="#5CCB7A" ${S} stroke-width="3"/>`,
  `<path d="M22 19Q50 4 78 19l3 8Q50 12 19 27z" fill="#FF6B5E" ${S} stroke-width="3.500"/><path d="M80 24l12 8-13 3" fill="#FF6B5E" ${S} stroke-width="3.500"/>`,
  `<path d="M23 21Q30 -8 58 -4 72 0 80 13q-9-3-12 1Q74 18 77 22 50 9 23 21z" fill="#5B8DEF" ${S} stroke-width="3.500"/><circle cx="81" cy="14" r="6" fill="#fff" ${S} stroke-width="3"/>`,
  `<path d="M30 17q-9-14 4-15 6 0 9 9M70 17q9-14-4-15-6 0-9 9" fill="#C98BE0" ${S} stroke-width="3.500"/>`,
];
const eye = (x, y, px, py, r = 11) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${S} stroke-width="3.5"/><g class="pu"><circle cx="${x + px}" cy="${y + py}" r="4.900" fill="${INK}"/><circle cx="${x + px + 1.6}" cy="${y + py - 1.8}" r="1.500" fill="#fff"/></g></g>`;
const STAR = "M0-11l3.300 6.900 7.500 1-5.500 5.200 1.400 7.500L0 6l-6.700 3.600 1.400-7.500-5.500-5.200 7.500-1z";
// wait : réfléchit · done : a répondu, bouche cousue · happy : la paire · alone : dépareillé · wow : a gagné
const MOOD = {
  wait: eye(36, 37, 2, -4) + eye(64, 37, 2, -4) + `<path d="M40 62q10-4 20 1" fill="none" ${S} stroke-width="4"/>`,
  done: `<path d="M26 38q10-9 20 0M54 38q10-9 20 0" fill="none" ${S} stroke-width="4.500"/><path d="M34 62h32M40 58v8M50 58v8M60 58v8" fill="none" ${S} stroke-width="3.500"/>`,
  happy: eye(36, 36, 1, 1) + eye(64, 36, -1, 1) + `<path d="M27 55q23 9 46 0-3 21-23 21T27 55z" fill="#8E2337" ${S} stroke-width="3.500"/><path d="M37 71q13-10 26 0-5 5-13 5t-13-5z" fill="#FF8FA3"/>`,
  alone: eye(36, 39, -1, 4) + eye(64, 39, 1, 4) + `<path d="M23 26l17-5M77 26l-17-5" ${S} stroke-width="4"/><path d="M38 67q12-11 24 0" fill="none" ${S} stroke-width="4"/>`,
  wow: [36, 64].map((x) => `<path d="${STAR}" transform="translate(${x} 38) scale(1.150)" fill="#FFF3B0" ${S} stroke-width="3"/>`).join("") + `<path d="M25 55q25 9 50 0-2 24-25 24T25 55z" fill="#8E2337" ${S} stroke-width="3.500"/><path d="M36 73q14-11 28 0-6 6-14 6t-14-6z" fill="#FF8FA3"/>`,
};
const BODY = "M20 112V80C9 72 7 58 9 43 12 21 29 13 50 13s38 8 41 30c2 15 0 29-11 37v32z"; // une main dans une chaussette
export function puppet({ c, pat, hat = 0, mood = "wait" }) {
  const id = "s" + ++ids, m = MOOD[mood] ? mood : "wait";
  return `<svg class="pup m-${m}" style="--d:-${((hat * 1.37) % 5).toFixed(1)}s" viewBox="-4 -13 108 127" aria-hidden="true"><defs>${pattern(id, pat, c)}</defs><path d="${BODY}" fill="url(#${id})" ${S} stroke-width="4"/>`
    + `<rect x="15" y="99" width="70" height="18" rx="6" fill="#fff" ${S} stroke-width="4"/><path d="M27 103v10M38.500 103v10M50 103v10M61.500 103v10M73 103v10" ${S} stroke-width="2.500" opacity=".5"/>${HATS[hat % HATS.length]}${MOOD[m]}</svg>`;
}
export const solo = (i, mood) => puppet({ c: COLORS[i % COLORS.length], pat: PATS[i % 4], hat: i, mood }); // sans équipe

// Une chaussette à plat (points gagnés, confettis, corde à linge)
export const SOCK = "M11 3h17v21l12 9q7 6 2 12t-13 2L15 37q-6-4-5-11z";
export function sock(c, pat, cls = "") {
  const id = "k" + ++ids;
  return `<svg class="sock ${cls}" viewBox="4 0 46 52" aria-hidden="true">${pat ? `<defs>${pattern(id, pat, c)}</defs>` : ""}<path d="${SOCK}" fill="${pat ? `url(#${id})` : c}" ${S} stroke-width="3.500"/><path d="M10 11h18" ${S} stroke-width="3"/></svg>`;
}

// Une chips ondulée (dans la pluie de confettis), et ses trois vagues
export const CRISP = "M5 24Q7 5 27 6q19 1 19 18 0 21-21 21Q3 44 5 24z", WAVES = "M13 17q6-5 11 0t11 0M11 27q7-5 13 0t14 0M15 37q5-4 9 0t9 0";

// Le logo : « Chips ! » crié dans une bulle, avec une pointe vers chacun des deux qui l'ont dit. Les lettres (Lilita One) sont des
// tracés : il s'affiche tout de suite, partout pareil. Le même dessin sert à l'accueil, dans l'icône et quand une réponse est gagnée.
const LETTERS = [
  [0, 3, -6, "M44.9-49.5Q44.4-49.5 43.8-50 43.1-50.6 40.8-51.2 38.4-51.9 36.7-51.9 30.9-51.9 27.4-47.8 23.8-43.7 23.8-35.2 23.8-26.8 27.5-22.7 31.1-18.6 36.7-18.6 39-18.6 41.9-19.2 44.7-19.9 45.9-21.1 46.1-21.3 46.7-21.3 47.3-21.3 49-19.1 50.6-16.8 52-13.2 53.4-9.5 53.4-7.5 53.4-3.6 47.4-1.3 41.4 1 33.2 1 20 1 11.5-8.3 3-17.6 3-34.5 3-51.5 11.8-61.2 20.5-70.9 33.6-70.9 40.9-70.9 46.5-68.8 52-66.8 52-63.3 52-59.8 49.4-54.7 46.7-49.5 44.9-49.5Z"],
  [59, -3, 3, "M21.2-.7Q21.2.2 12.9.2 4.5.2 4.5-1.2V-69.7Q4.5-70.4 7.6-70.7 10.7-71 12.8-71 21.2-71 21.2-69.2V-49.2Q26.8-50.9 29.7-50.9 37.3-50.9 41.7-46.9 46.1-42.8 46.1-31.8V-.8Q46.1.1 38.3.1 29.5-.2 29.5-.9V-30.3Q29.5-35.2 26.3-35.2 24.1-35.2 21.2-33.1Z"],
  [112, 2, -4, "M22.8-.6Q22.8.2 13.7.2 4.5.2 4.5-.5V-49.6Q4.5-50.3 13.7-50.3 22.8-50.3 22.8-49.7ZM22.8-55.6Q22.8-54.9 13.7-54.9 4.5-54.9 4.5-55.5V-69.9Q4.5-70.9 13.7-70.9 22.8-70.9 22.8-70.3Z"],
  [141, -4, 4, "M26 18.2Q26 18.9 17.4 18.9 8.9 18.9 8.9 18.2V-33.3H5.5Q3.1-33.3 2.2-37.7 1.9-39.1 1.9-41.3 1.9-43.5 3.3-46.5 5.3-50.9 9.7-50.9 12.6-50.9 15.1-49.6 17.5-48.2 18.5-47.1 19.4-45.9 19.4-45.7 26.1-50.9 33.9-50.9 41.7-50.9 47.3-44.9 52.9-38.8 52.9-26.2 52.9-13.5 47.3-6.5 41.7.4 33.1.4 29.2.4 26 0ZM30.1-33.4Q28.4-33.4 26.8-32.3V-14.6Q28.5-14.4 29.6-14.4 30.6-14.4 31.2-14.4 35.3-14.8 35.3-24.9 35.3-33.4 30.1-33.4Z"],
  [198, 3, -5, "M6.6-18Q14.7-13.1 19.4-13.1 22.4-13.1 22.4-15.2 22.4-16.7 17.2-19.1 4.7-24.2 4.7-35.8 4.7-43.2 10.1-47.1 15.5-51 23.1-51 30.6-51 35.9-49.4 41.1-47.8 41.1-45.2 41.1-43 39-39.4 36.8-35.8 36-35.5 31.7-37.9 26.7-37.9 24-37.9 24-36 24-34.8 25.1-34 26.1-33.1 28.9-31.9 31.7-30.6 33.5-29.6 35.4-28.6 37.7-26.8 42.5-23 42.5-16.9 42.5-8.9 37.2-4 31.9 1 21.2 1 14.1 1 8.3-1.4 2.5-3.8 2.5-8 2.5-10.8 3.9-13.9 5.2-17 6.6-18Z"],
  [246, 0, 9, "M21-21Q21-20.4 13.8-20.4 6.7-20.4 6.7-20.9L4.7-70.2Q4.7-71 13.8-71 23-71 23-70.3ZM4.5-15Q4.5-15.7 13.8-15.7 23-15.7 23-15.1V-.7Q23 .3 13.8.3 4.5.3 4.5-.3Z"],
];
const BUBBLE = "M-34-34Q-34-90 0-97q136-18 276-1 34 6 34 62 0 60-36 66-136 16-272 1-36-6-36-65zM60 14L104 26 48 70zM172 26L216 14 228 70z";
export function logo(cls = "") {
  const id = "l" + ++ids, w = LETTERS.map(([x, y, a, d]) => `<path d="${d}" transform="translate(${x} ${y}) rotate(${a} 24 -34)"/>`).join("");
  return `<svg class="logo ${cls}" viewBox="-42 -112 360 194" role="img" aria-label="Chips !"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".16" y2="1"><stop offset=".56" stop-color="#FFD23F"/><stop offset=".565" stop-color="#FF9F43"/></linearGradient></defs>
  <g ${S} stroke-width="11" fill="${INK}"><path d="${BUBBLE}" transform="translate(0 6)"/><path d="${BUBBLE}"/></g><path d="${BUBBLE}" fill="#FFFEFA"/>
  <g ${S} stroke-width="13" fill="${INK}"><g transform="translate(0 6)">${w}</g>${w}</g><g fill="url(#${id})">${w}</g></svg>`;
}

// Les petites icônes des boutons
const I = { menu: "M4 7h16M4 12h16M4 17h16", help: "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18v.2", back: "M15 5l-7 7 7 7", tv: "M4 5h16v11H4zM9 20h6M12 16v4", one: "M7 3h10v18H7zM11 18h2", games: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z", full: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", share: "M12 15V4M8 8l4-4 4 4M5 13v7h14v-7" };
export const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Les symboles des cartes (servent quand les adversaires choisissent la phrase)
export const SYM = [`<path d="M12 2l3 6.500 7 .9-5.200 4.900 1.300 7L12 18l-6.100 3.300 1.300-7L2 9.400l7-.9z"/>`, `<path d="M12 21Q2 14 2 8.500 2 3 7 3q3.500 0 5 3 1.500-3 5-3 5 0 5 5.500Q22 14 12 21z"/>`, `<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>`];
export const sym = (i) => `<svg class="sym" viewBox="0 0 24 24" aria-hidden="true">${SYM[i % 3]}</svg>`;
export const BOLT = "M58 4L18 62h26L34 108l48-64H54z";
// Dos de carte : autant de chaussettes que de points, ou un éclair
export function back(c, cls = "") {
  const v = c.flash ? "f" : c.v, n = c.flash ? "" : c.v;
  const art = c.flash ? `<path d="${BOLT}" fill="#FFD23F" ${S} stroke-width="5"/>` : { 1: [[25, 26, 1]], 2: [[8, 16, 0.9], [48, 50, 0.9]], 3: [[2, 6, 0.8], [30, 38, 0.8], [58, 70, 0.8]] }[c.v].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="${SOCK}" fill="#FFFEFA" ${S} stroke-width="4"/><path d="M10 11h18" ${S} stroke-width="3.500"/></g>`).join("");
  return `<span class="back v${v} ${cls}"><i>${n}</i><svg viewBox="0 0 100 112" aria-hidden="true">${art}</svg><i>${n}</i></span>`;
}
