// A tiny drawing kit for the idea illustrations: friendly line drawings in one consistent style.
// Every drawing is 120 x 90, floor line at y = 80, same colours and line weight as the first two ideas.

export const C = {
  line: "#7c4a1d",
  skin: "#fde2c0",
  shirt: "#fbbf24",
  floor: "#d6a86b",
  gray: "#94a3b8",
  grayLine: "#475569",
  wood: "#b45309",
  accent: "#f59e0b",
  blue: "#7dd3fc",
  blueLine: "#0369a1",
  green: "#86efac",
  greenLine: "#15803d",
  red: "#fca5a5",
  redLine: "#b91c1c",
  cream: "#fff7ed",
  tan: "#c4a484",
  white: "#f8fafc",
  hair: "#92400e",
};

const f = (n) => Math.round(n * 10) / 10;
const st = (color = C.line, w = 2) => `stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const svg = (...parts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">${parts.flat().join("")}</svg>\n`;

export const floor = () => `<line x1="5" y1="80" x2="115" y2="80" stroke="${C.floor}" stroke-width="3" stroke-linecap="round"/>`;

// ---- people -------------------------------------------------------------------------------

function face(cx, cy, mood = "smile") {
  const eyes = `<circle cx="${cx - 4}" cy="${cy - 2}" r="1.5" fill="${C.line}"/><circle cx="${cx + 4}" cy="${cy - 2}" r="1.5" fill="${C.line}"/>`;
  const mouths = {
    smile: `<path d="M${cx - 5} ${cy + 4} Q${cx} ${cy + 8} ${cx + 5} ${cy + 4}" fill="none" ${st(C.line, 1.5)}/>`,
    open: `<path d="M${cx - 6} ${cy + 3} Q${cx} ${cy + 12} ${cx + 6} ${cy + 3}" fill="${C.line}" ${st(C.line, 1.5)}/>`,
    o: `<ellipse cx="${cx}" cy="${cy + 6}" rx="2" ry="2.5" fill="${C.line}"/>`,
    calm: `<line x1="${cx - 3}" y1="${cy + 5}" x2="${cx + 3}" y2="${cy + 5}" ${st(C.line, 1.5)}/>`,
  };
  return eyes + (mouths[mood] ?? mouths.smile);
}

/** An arm drawn as an outlined line from the shoulder to the hand. */
const limb = (x1, y1, x2, y2, color = C.skin) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;

/** Arm positions (hand ends) for the baby, in the baby's own coordinates, facing right. */
export const ARMS = {
  down: [[-16, 63], [16, 63]],
  up: [[-21, 26], [21, 26]],
  fwd: [[20, 54], [26, 58]],
  reachFar: [[28, 46], [32, 50]],
  clap: [[8, 46], [12, 46]],
  lap: [[-8, 62], [8, 62]],
  out: [[-24, 50], [24, 50]],
};

/** A baby sitting on the floor. x is the middle of the body. dir: 1 faces right, -1 faces left. */
export function babySit(x, { mood = "smile", arms = ARMS.down, dir = 1 } = {}) {
  return `<g transform="translate(${x} 0) scale(${dir} 1)">
<ellipse cx="14" cy="74" rx="14" ry="5" fill="${C.skin}" ${st()}/>
${limb(-10, 48, arms[0][0], arms[0][1])}
<ellipse cx="0" cy="58" rx="14" ry="17" fill="${C.shirt}" ${st()}/>
<circle cx="0" cy="30" r="12" fill="${C.skin}" ${st()}/>
${face(0, 30, mood)}
${limb(10, 48, arms[1][0], arms[1][1])}
</g>`;
}

/** A baby on their tummy, head up, facing right. */
export function babyTummy(x, { mood = "smile", dir = 1 } = {}) {
  return `<g transform="translate(${x} 0) scale(${dir} 1)">
<line x1="-18" y1="72" x2="-34" y2="78" ${st(C.line, 6)}/><line x1="-18" y1="72" x2="-34" y2="78" ${st(C.skin, 3)}/>
<ellipse cx="0" cy="70" rx="22" ry="9" fill="${C.shirt}" ${st()}/>
<circle cx="26" cy="58" r="11" fill="${C.skin}" ${st()}/>
${face(27, 58, mood)}
${limb(14, 72, 20, 79)}
</g>`;
}

/** A baby on hands and knees, facing right. */
export function babyCrawl(x, { mood = "smile", dir = 1 } = {}) {
  return `<g transform="translate(${x} 0) scale(${dir} 1)">
${limb(-14, 66, -18, 79)}
${limb(-8, 66, -6, 79)}
<ellipse cx="0" cy="62" rx="19" ry="9" fill="${C.shirt}" ${st()}/>
${limb(10, 66, 12, 79)}
${limb(15, 66, 20, 79)}
<circle cx="24" cy="50" r="11" fill="${C.skin}" ${st()}/>
${face(25, 50, mood)}
</g>`;
}

/** A baby standing (holding on, or on their own). hands: where the hands go, in local coordinates. */
export function babyStand(x, { mood = "smile", hands = [[-22, 30], [22, 30]], dir = 1, step = 0 } = {}) {
  const l = step ? [-9, 80] : [-6, 80];
  const r = step ? [11, 76] : [6, 80];
  return `<g transform="translate(${x} 0) scale(${dir} 1)">
${limb(-4, 64, l[0], l[1])}
${limb(4, 64, r[0], r[1])}
${limb(-9, 42, hands[0][0], hands[0][1])}
<ellipse cx="0" cy="52" rx="11" ry="16" fill="${C.shirt}" ${st()}/>
<circle cx="0" cy="28" r="11" fill="${C.skin}" ${st()}/>
${face(0, 28, mood)}
${limb(9, 42, hands[1][0], hands[1][1])}
</g>`;
}

/** The grown-up: head and shoulders at the edge of the drawing. dir -1 faces left. */
export function adult(x, { mood = "smile", dir = -1 } = {}) {
  return `<g transform="translate(${x} 0) scale(${dir} 1)">
<ellipse cx="0" cy="70" rx="19" ry="24" fill="${C.blue}" ${st(C.blueLine)}/>
<circle cx="0" cy="34" r="13" fill="${C.skin}" ${st()}/>
<path d="M-13 33 Q-13 19 0 19 Q13 19 13 33 Q6 26 -13 33 Z" fill="${C.hair}" ${st()}/>
${face(0, 36, mood)}
</g>`;
}

/** A grown-up hand (and a bit of sleeve). */
export const hand = (x, y) =>
  `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="${C.skin}" ${st()}/><line x1="${x + 5}" y1="${y}" x2="${x + 15}" y2="${y}" ${st(C.blueLine, 7)}/>`;

// ---- things -------------------------------------------------------------------------------

export const pot = (x, y = 78) =>
  `<rect x="${x - 14}" y="${y - 20}" width="28" height="20" rx="4" fill="${C.gray}" ${st(C.grayLine)}/><line x1="${x - 14}" y1="${y - 14}" x2="${x - 18}" y2="${y - 14}" ${st(C.grayLine)}/><line x1="${x + 14}" y1="${y - 14}" x2="${x + 18}" y2="${y - 14}" ${st(C.grayLine)}/>`;

export const lid = (x, y = 78, w = 30) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="4" fill="${C.gray}" ${st(C.grayLine)}/><circle cx="${x}" cy="${y - 4}" r="2.5" fill="${C.gray}" ${st(C.grayLine)}/>`;

export const bowl = (x, y = 78, r = 14, color = C.blue, lineColor = C.blueLine) =>
  `<path d="M${x - r} ${y - r * 0.8} L${x + r} ${y - r * 0.8} Q${x + r} ${y} ${x} ${y} Q${x - r} ${y} ${x - r} ${y - r * 0.8} Z" fill="${color}" ${st(lineColor)}/>`;

export const spoon = (x1, y1, x2, y2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(C.wood, 4)}/><ellipse cx="${x2}" cy="${y2}" rx="4.5" ry="3" fill="${C.wood}" transform="rotate(${f((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI)} ${x2} ${y2})"/>`;

export const cup = (x, y = 78, color = C.red, lineColor = C.redLine, s = 1) =>
  `<path d="M${x - 7 * s} ${y - 14 * s} L${x + 7 * s} ${y - 14 * s} L${x + 5 * s} ${y} L${x - 5 * s} ${y} Z" fill="${color}" ${st(lineColor)}/>`;

export const ball = (x, y = 72, r = 7, color = C.red, lineColor = C.redLine) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${st(lineColor)}/><path d="M${x - r + 1} ${y - 1} Q${x} ${y + r * 0.6} ${x + r - 1} ${y - 1}" fill="none" ${st(lineColor, 1.2)}/>`;

export const box = (x, y = 78, w = 30, h = 22, open = true) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${C.floor}" ${st(C.wood)}/>${
    open
      ? `<path d="M${x - w / 2} ${y - h} L${x - w / 2 - 4} ${y - h - 5} M${x + w / 2} ${y - h} L${x + w / 2 + 4} ${y - h - 5}" fill="none" ${st(C.wood)}/>`
      : `<line x1="${x - w / 2}" y1="${y - h + 5}" x2="${x + w / 2}" y2="${y - h + 5}" ${st(C.wood, 1.2)}/>`
  }`;

export const cushion = (x, y = 78, w = 34, h = 14, color = C.green, lineColor = C.greenLine) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="${h / 2.2}" fill="${color}" ${st(lineColor)}/>`;

export const sofa = (x = 88) =>
  `<rect x="${x - 26}" y="38" width="52" height="42" rx="6" fill="${C.blue}" ${st(C.blueLine)}/><rect x="${x - 26}" y="56" width="52" height="14" fill="${C.cream}" ${st(C.blueLine)}/>`;

export const tealtowel = (x, y = 78, w = 30) =>
  `<path d="M${x - w / 2} ${y} L${x + w / 2} ${y} L${x + w / 2 - 2} ${y - 5} L${x - w / 2 + 2} ${y - 5} Z" fill="${C.blue}" ${st(C.blueLine)}/><line x1="${x - w / 4}" y1="${y - 5}" x2="${x - w / 4 - 1}" y2="${y}" ${st(C.blueLine, 1)}/><line x1="${x + w / 4}" y1="${y - 5}" x2="${x + w / 4 + 1}" y2="${y}" ${st(C.blueLine, 1)}/>`;

export const cloth = (x, y, w = 26, h = 22) =>
  `<path d="M${x - w / 2} ${y} Q${x - w / 4} ${y - 3} ${x} ${y} Q${x + w / 4} ${y + 3} ${x + w / 2} ${y} L${x + w / 2 - 1} ${y + h} Q${x + w / 4} ${y + h + 3} ${x} ${y + h} Q${x - w / 4} ${y + h - 3} ${x - w / 2 + 1} ${y + h} Z" fill="${C.white}" ${st(C.gray)}/>`;

export const mirror = (x, y = 50, w = 26, h = 32) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="#e0f2fe" ${st(C.blueLine, 2.5)}/><path d="M${x - w / 4} ${y - h / 4} L${x} ${y - h / 2 + 5}" fill="none" ${st("#ffffff", 2)}/>`;

export const book = (x, y = 78, w = 30) =>
  `<path d="M${x - w / 2} ${y} L${x} ${y - 4} L${x + w / 2} ${y} L${x + w / 2} ${y - 14} L${x} ${y - 18} L${x - w / 2} ${y - 14} Z" fill="${C.cream}" ${st(C.wood)}/><line x1="${x}" y1="${y - 18}" x2="${x}" y2="${y - 4}" ${st(C.wood, 1.5)}/><circle cx="${x - w / 4}" cy="${y - 9}" r="3" fill="${C.red}"/><rect x="${x + w / 8}" y="${y - 12}" width="6" height="6" fill="${C.green}"/>`;

export const teddy = (x, y = 78, color = C.tan) =>
  `<circle cx="${x - 6}" cy="${y - 25}" r="3.5" fill="${color}" ${st()}/><circle cx="${x + 6}" cy="${y - 25}" r="3.5" fill="${color}" ${st()}/><ellipse cx="${x}" cy="${y - 9}" rx="9" ry="9" fill="${color}" ${st()}/><circle cx="${x}" cy="${y - 21}" r="7" fill="${color}" ${st()}/><circle cx="${x - 2.5}" cy="${y - 22}" r="1" fill="${C.line}"/><circle cx="${x + 2.5}" cy="${y - 22}" r="1" fill="${C.line}"/><ellipse cx="${x}" cy="${y - 19}" rx="2" ry="1.5" fill="${C.line}"/>`;

export const basket = (x, y = 78, w = 30, h = 24) =>
  `<path d="M${x - w / 2} ${y - h} L${x + w / 2} ${y - h} L${x + w / 2 - 3} ${y} L${x - w / 2 + 3} ${y} Z" fill="${C.cream}" ${st(C.wood)}/><line x1="${x - w / 2 + 1}" y1="${y - h * 0.66}" x2="${x + w / 2 - 1}" y2="${y - h * 0.66}" ${st(C.wood, 1.2)}/><line x1="${x - w / 2 + 2}" y1="${y - h * 0.33}" x2="${x + w / 2 - 2}" y2="${y - h * 0.33}" ${st(C.wood, 1.2)}/>`;

export const tube = (x, y = 78, w = 8, h = 26, color = C.floor) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${color}" ${st(C.wood)}/>`;

export const sock = (x, y) =>
  `<path d="M${x - 5} ${y} L${x - 5} ${y - 16} Q${x} ${y - 24} ${x + 7} ${y - 18} Q${x + 12} ${y - 10} ${x + 5} ${y - 4} L${x + 5} ${y} Z" fill="${C.red}" ${st(C.redLine)}/><circle cx="${x}" cy="${y - 16}" r="1.3" fill="${C.line}"/><circle cx="${x + 6}" cy="${y - 15}" r="1.3" fill="${C.line}"/>`;

export const tub = (x, y = 78, color = C.green, lineColor = C.greenLine, w = 22, h = 14, lidOn = false) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="${color}" ${st(lineColor)}/>${
    lidOn ? `<rect x="${x - w / 2 - 1}" y="${y - h - 3}" width="${w + 2}" height="4" rx="2" fill="${C.white}" ${st(lineColor)}/>` : ""
  }`;

export const window_ = (x = 90, y = 40) =>
  `<rect x="${x - 18}" y="${y - 22}" width="36" height="44" rx="3" fill="#e0f2fe" ${st(C.blueLine, 2.5)}/><line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y + 22}" ${st(C.blueLine, 1.5)}/><line x1="${x - 18}" y1="${y}" x2="${x + 18}" y2="${y}" ${st(C.blueLine, 1.5)}/><circle cx="${x + 8}" cy="${y - 10}" r="4" fill="${C.shirt}"/>`;

export const bird = (x, y) =>
  `<path d="M${x - 7} ${y} Q${x - 3} ${y - 5} ${x} ${y} Q${x + 3} ${y - 5} ${x + 7} ${y}" fill="none" ${st(C.grayLine, 2)}/>`;

export const note = (x, y, s = 12) => `<text x="${x}" y="${y}" font-size="${s}" fill="${C.accent}">&#9835;</text>`;
export const sparkle = (x, y) =>
  `<path d="M${x} ${y - 5} L${x} ${y + 5} M${x - 5} ${y} L${x + 5} ${y} M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x + 3} ${y - 3} L${x - 3} ${y + 3}" fill="none" ${st(C.accent, 2)}/>`;
export const heart = (x, y) =>
  `<path d="M${x} ${y + 5} L${x - 6} ${y - 1} Q${x - 8} ${y - 7} ${x - 3} ${y - 6} Q${x} ${y - 5} ${x} ${y - 3} Q${x} ${y - 5} ${x + 3} ${y - 6} Q${x + 8} ${y - 7} ${x + 6} ${y - 1} Z" fill="${C.red}" ${st(C.redLine, 1.5)}/>`;
export const label = (x, y, text, s = 9) => `<text x="${x}" y="${y}" font-size="${s}" fill="${C.wood}" font-weight="bold">${text}</text>`;
export const arrow = (x1, y, x2) =>
  `<path d="M${x1} ${y} L${x2} ${y} M${x2 - 5} ${y - 4} L${x2} ${y} L${x2 - 5} ${y + 4}" fill="none" ${st(C.accent, 2.5)}/>`;
export const dots = (x, y, n = 3) =>
  Array.from({ length: n }, (_, i) => `<circle cx="${x + i * 6}" cy="${y}" r="1.4" fill="${C.accent}"/>`).join("");
export const sun = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="5" fill="${C.shirt}" ${st(C.accent, 1.5)}/>`;

/** A big box lying on its side, open at both ends, seen from the side. */
export const tunnel = (x, y = 78, w = 56, h = 32) =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${C.floor}" ${st(C.wood)}/><ellipse cx="${x - w / 2}" cy="${y - h / 2}" rx="6" ry="${h / 2 - 1}" fill="#8a5a2b" ${st(C.wood)}/><ellipse cx="${x + w / 2}" cy="${y - h / 2}" rx="4" ry="${h / 2 - 1}" fill="#8a5a2b" ${st(C.wood)}/>`;
