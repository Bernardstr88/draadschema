export const MH = 84, BW = 112, BH = 190, MAR = 40, SH = 30, SW = 46;
export const BRANCH_TYPES = new Set(['automaat', 'aardlek', 'zekering', 'groep']);

export function computeLayout(comps) {
  const main = comps.filter(c => !BRANCH_TYPES.has(c.type));
  const branches = comps.filter(c => BRANCH_TYPES.has(c.type));
  const nBr = branches.length;

  const svgW = nBr > 0 ? Math.max(nBr * BW + MAR * 2, 320) : 360;
  const mainH = MAR + main.length * MH + MAR / 2;
  const svgH = mainH + (nBr > 0 ? BH + MAR * 2 : MAR);
  const cx = svgW / 2;
  const busY = mainH;
  const busStart = cx - nBr * BW / 2;
  const busEnd = cx + nBr * BW / 2;

  return {
    svgW, svgH, cx, mainH, nBr, busY, busStart, busEnd,
    mainItems: main.map((comp, i) => ({ comp, cx, cy: MAR + (i + 0.5) * MH })),
    branchItems: branches.map((comp, i) => ({
      comp,
      cx: busStart + (i + 0.5) * BW,
      busY,
      footY: busY + BH,
    })),
  };
}
