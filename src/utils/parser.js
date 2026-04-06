const SPEC_RE = /^((?:\d+x)?\d+(?:\.\d+)?(?:kVA|kW|A|V|Hz|W|mA)(?:\/\d+(?:mA|A))?)/i;
let _id = 0;
const uid = () => String(++_id);

export function parseText(src) {
  return src.split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'))
    .map(l => {
      const sp = l.indexOf(' ');
      const type = (sp < 0 ? l : l.slice(0, sp)).toLowerCase();
      const rest = sp < 0 ? '' : l.slice(sp + 1).trim();
      const m = rest.match(SPEC_RE);
      const specs = m ? m[1] : '';
      const label = m ? rest.slice(m[0].length).trim() : rest;
      return { id: uid(), type, specs, label };
    });
}

export function serializeComponents(comps) {
  return comps.map(c => {
    const parts = [c.type];
    if (c.specs) parts.push(c.specs);
    if (c.label) parts.push(c.label);
    return parts.join(' ');
  }).join('\n');
}

export function makeComp(type = 'automaat') {
  return { id: uid(), type, specs: '', label: '' };
}
