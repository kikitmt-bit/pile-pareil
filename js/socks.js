// Les dessins du jeu, tous en SVG : les marionnettes-chaussettes des joueurs, les petites chaussettes et le dos des cartes.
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
const BODY = "M29 112V83C12 77 7 60 9 43 12 21 29 13 50 13s38 8 41 30c2 17-3 34-20 40v29z";
export function puppet({ c, pat, hat = 0, mood = "wait" }) {
  const id = "s" + ++ids, m = MOOD[mood] ? mood : "wait";
  return `<svg class="pup m-${m}" style="--d:-${((hat * 1.37) % 5).toFixed(1)}s" viewBox="-4 -13 108 127" aria-hidden="true"><defs>${pattern(id, pat, c)}</defs><path d="${BODY}" fill="url(#${id})" ${S} stroke-width="4"/><path d="M50 82q12 0 21 1M29 83q8-1 14-1" fill="none" ${S} stroke-width="2.500" opacity=".5"/>`
    + `<rect x="24" y="99" width="52" height="18" rx="6" fill="#fff" ${S} stroke-width="4"/><path d="M36 102v10M45 102v10M55 102v10M64 102v10" ${S} stroke-width="2.500" opacity=".5"/>${HATS[hat % HATS.length]}${MOOD[m]}</svg>`;
}
export const solo = (i, mood) => puppet({ c: COLORS[i % COLORS.length], pat: PATS[i % 4], hat: i, mood }); // sans équipe

// Une chaussette à plat (points gagnés, confettis, corde à linge)
export const SOCK = "M11 3h17v21l12 9q7 6 2 12t-13 2L15 37q-6-4-5-11z";
export function sock(c, pat, cls = "") {
  const id = "k" + ++ids;
  return `<svg class="sock ${cls}" viewBox="4 0 46 52" aria-hidden="true">${pat ? `<defs>${pattern(id, pat, c)}</defs>` : ""}<path d="${SOCK}" fill="${pat ? `url(#${id})` : c}" ${S} stroke-width="3.500"/><path d="M10 11h18" ${S} stroke-width="3"/></svg>`;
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
