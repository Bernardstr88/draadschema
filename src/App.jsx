import React, { useState, useCallback } from 'react';
import { parseText } from './utils/parser.js';
import { buildExportSVG } from './utils/exportSVG.js';
import Sidebar from './components/Sidebar.jsx';
import DiagramSVG from './components/DiagramSVG.jsx';

const EXAMPLE = `netwerk 3x400V
meter
hoofd 3x40A
diff 40A/30mA
bord Meterkast
automaat 10A Verlichting BG
automaat 10A Verlichting 1e etage
automaat 16A Stopcontacten woonkamer
automaat 16A Stopcontacten slaapkamers
automaat 16A Keuken
aardlek 16A/30mA Badkamer
automaat 16A Wasmachine
automaat 3x16A Fornuis`;

export default function App() {
  const [comps, setComps] = useState(() => parseText(EXAMPLE));

  const handleLabelChange = useCallback((id, label) => {
    setComps(prev => prev.map(c => c.id === id ? { ...c, label } : c));
  }, []);

  const exportSVG = () => {
    const svg = buildExportSVG(comps);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: 'eendraadschema.svg',
    });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="app">
      <header className="header">
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <rect x="1" y="2" width="18" height="13" rx="1.5" />
          <line x1="7" y1="19" x2="13" y2="19" />
          <line x1="10" y1="15" x2="10" y2="19" />
        </svg>
        <h1>Eendraadschema</h1>
        <button className="export-btn" onClick={exportSVG}>↓ SVG</button>
      </header>
      <div className="workspace">
        <Sidebar comps={comps} setComps={setComps} />
        <main className="canvas">
          <DiagramSVG comps={comps} onLabelChange={handleLabelChange} />
        </main>
      </div>
    </div>
  );
}
