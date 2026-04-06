// Generates a clean SVG string for download (no React, no interactive elements)
const F = 'Arial, Helvetica, sans-serif';
const MH = 84, BW = 112, BH = 190, MAR = 40, SH = 30, SW = 46;
const BRANCH_TYPES = new Set(['automaat', 'aardlek', 'zekering', 'groep']);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ln = (x1, y1, x2, y2, sw = 1.5, c = '#1a1a1a') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"/>`;
const rc = (x, y, w, h, strk = '#1a1a1a', fill = 'white', sw = 1.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${strk}" fill="${fill}" stroke-width="${sw}"/>`;
const ci = (cx, cy, r, strk = '#1a1a1a', fill = 'white', sw = 1.5) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${strk}" fill="${fill}" stroke-width="${sw}"/>`;
const tx = (x, y, anchor, size, color, content, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-family="${F}" fill="${color}" ${extra}>${esc(content)}</text>`;
const whiteBg = (cx, cy, w, h) => rc(cx - w / 2, cy - h / 2, w, h, 'none', 'white', 0);

function symSource(cx, cy) {
  return ci(cx, cy, 20) + tx(cx, cy + 8, 'middle', 20, '#1a1a1a', '~', 'font-weight="bold"');
}
function symMeter(cx, cy) {
  return ci(cx, cy, 18) + tx(cx, cy + 4, 'middle', 9.5, '#444', 'kWh');
}
function symSwitch(cx, cy) {
  return whiteBg(cx, cy, SW + 4, SH + 14) +
    ci(cx, cy - 12, 3.5, '#1a1a1a', '#1a1a1a') +
    ln(cx, cy - 12, cx + 14, cy - 22) +
    ci(cx, cy + 12, 3.5, '#1a1a1a', '#1a1a1a');
}
function symTransformer(cx, cy) {
  return whiteBg(cx, cy, SW + 4, SH + 20) + ci(cx, cy - 12, 12) + ci(cx, cy + 12, 12);
}
function mcbBody(cx, cy) {
  const hw = SW / 2, hh = SH / 2;
  return rc(cx - hw, cy - hh, SW, SH) + ln(cx - hw + 5, cy + hh - 5, cx + hw - 5, cy - hh + 5);
}
function symRCBO(cx, cy) {
  return mcbBody(cx, cy) + ci(cx, cy + SH / 2 + 9, 6, '#1565c0', 'white', 1.4);
}
function earth(cx, cy) {
  return ln(cx, cy, cx, cy + 8) + ln(cx - 10, cy + 8, cx + 10, cy + 8, 2) +
    ln(cx - 6, cy + 12, cx + 6, cy + 12) + ln(cx - 2, cy + 15, cx + 2, cy + 15);
}
function symDiff(cx, cy) {
  return mcbBody(cx, cy) + earth(cx, cy + SH / 2 + 3);
}
function symFuse(cx, cy) {
  const fw = SW - 4, fh = SH - 6;
  return rc(cx - fw / 2, cy - fh / 2, fw, fh) + ln(cx, cy - fh / 2, cx, cy + fh / 2, 1);
}

function renderMain(c, cx, cy) {
  const lb = [c.specs, c.label].filter(Boolean).join(' ');
  const lx = cx + SW / 2 + 12;
  switch (c.type) {
    case 'netwerk':
      return symSource(cx, cy) + (lb ? tx(cx + 24, cy + 5, 'start', 11, '#333', lb) : '');
    case 'meter':
      return symMeter(cx, cy) + (lb ? tx(cx + 22, cy + 4, 'start', 11, '#333', lb) : '');
    case 'hoofd':
      return symSwitch(cx, cy) + (lb ? tx(lx + 6, cy + 4, 'start', 11, '#333', lb) : '');
    case 'diff':
      return symDiff(cx, cy) + (lb ? tx(lx, cy + 4, 'start', 11, '#333', lb) : '');
    case 'transformator':
      return symTransformer(cx, cy) + (lb ? tx(lx, cy + 4, 'start', 11, '#333', lb) : '');
    case 'bord':
      return whiteBg(cx, cy, 190, 26) +
        tx(cx, cy + 5, 'middle', 12, '#1565c0', c.label || 'Verdeler', 'font-weight="bold"');
    default:
      return tx(cx, cy + 4, 'middle', 10, '#888', `[${c.type}] ${lb}`);
  }
}

function renderBranch(c, cx, busY, footY) {
  const symY = busY + 62;
  const extraB = c.type === 'aardlek' ? 15 : 0;
  const symTop = symY - SH / 2;
  const symBot = symY + SH / 2 + extraB;
  const loadY = footY - 22;

  let sym = '';
  if (c.type === 'automaat') sym = mcbBody(cx, symY);
  else if (c.type === 'aardlek') sym = symRCBO(cx, symY);
  else if (c.type === 'zekering') sym = symFuse(cx, symY);
  else if (c.type === 'groep') sym = ci(cx, symY, 5, '#1a1a1a', '#1a1a1a');

  return [
    ln(cx, busY, cx, symTop),
    sym,
    ln(cx, symBot, cx, loadY),
    ln(cx - 10, loadY, cx + 10, loadY, 2.5),
    c.specs ? tx(cx, symTop - 5, 'middle', 9, '#1565c0', c.specs, 'font-weight="600"') : '',
    c.label
      ? `<text transform="translate(${cx + 5},${loadY + 6}) rotate(45)" font-size="9" font-family="${F}" fill="#37474f">${esc(c.label)}</text>`
      : '',
  ].join('');
}

export function buildExportSVG(comps) {
  const main = comps.filter(c => !BRANCH_TYPES.has(c.type));
  const branches = comps.filter(c => BRANCH_TYPES.has(c.type));
  const nBr = branches.length;

  const svgW = nBr > 0 ? Math.max(nBr * BW + MAR * 2, 320) : 360;
  const mainH = MAR + main.length * MH + MAR / 2;
  const svgH = mainH + (nBr > 0 ? BH + MAR * 2 : MAR);
  const cx = svgW / 2;

  let o = `<svg width="${svgW}" height="${svgH}" xmlns="http://www.w3.org/2000/svg">`;
  o += `<rect width="${svgW}" height="${svgH}" fill="white"/>`;

  if (main.length > 0) o += ln(cx, MAR, cx, mainH);

  main.forEach((c, i) => {
    o += renderMain(c, cx, MAR + (i + 0.5) * MH);
  });

  if (nBr > 0) {
    const busY = mainH;
    const busStart = cx - nBr * BW / 2;
    const busEnd = cx + nBr * BW / 2;
    o += ln(busStart, busY, busEnd, busY, 4);
    branches.forEach((c, i) => {
      o += renderBranch(c, busStart + (i + 0.5) * BW, busY, busY + BH);
    });
  }

  o += '</svg>';
  return o;
}
