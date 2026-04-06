import React, { useState } from 'react';
import { makeComp, serializeComponents, parseText } from '../utils/parser.js';

const ALL_TYPES = [
  'netwerk', 'meter', 'hoofd', 'diff', 'transformator', 'bord',
  'automaat', 'aardlek', 'zekering', 'groep',
];

function ComponentCard({ comp, onChange, onDelete, isDragOver, onDragStart, onDragEnter, onDragEnd }) {
  return (
    <div
      className={`comp-card${isDragOver ? ' drag-over' : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnter={onDragEnter}
      onDragEnd={onDragEnd}
      onDragOver={e => e.preventDefault()}
    >
      <span className="drag-handle" title="Verslepen">⠿</span>
      <select value={comp.type} onChange={e => onChange({ ...comp, type: e.target.value })}>
        {ALL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
      <input
        className="specs-input"
        placeholder="specs"
        value={comp.specs}
        title="Specificatie bijv. 16A of 3x40A"
        onChange={e => onChange({ ...comp, specs: e.target.value })}
      />
      <input
        className="label-input"
        placeholder="naam"
        value={comp.label}
        onChange={e => onChange({ ...comp, label: e.target.value })}
      />
      <button className="del-btn" onClick={onDelete} title="Verwijder">×</button>
    </div>
  );
}

export default function Sidebar({ comps, setComps }) {
  const [mode, setMode] = useState('visual');
  const [textDraft, setTextDraft] = useState(() => serializeComponents(comps));
  const [dragFrom, setDragFrom] = useState(null);
  const [dragTo, setDragTo] = useState(null);

  const switchMode = (newMode) => {
    if (newMode === 'text') setTextDraft(serializeComponents(comps));
    else setComps(parseText(textDraft));
    setMode(newMode);
  };

  const handleDragStart = (i) => setDragFrom(i);
  const handleDragEnter = (i) => setDragTo(i);
  const handleDragEnd = () => {
    if (dragFrom !== null && dragTo !== null && dragFrom !== dragTo) {
      const next = [...comps];
      const [item] = next.splice(dragFrom, 1);
      next.splice(dragTo, 0, item);
      setComps(next);
    }
    setDragFrom(null);
    setDragTo(null);
  };

  const updateComp = (id, updated) => setComps(comps.map(c => c.id === id ? updated : c));
  const removeComp = (id) => setComps(comps.filter(c => c.id !== id));
  const applyText = () => setComps(parseText(textDraft));

  return (
    <aside className="sidebar">
      <div className="sidebar-label">
        <span>Invoer</span>
        <div className="mode-toggle">
          <button className={mode === 'visual' ? 'active' : ''} onClick={() => switchMode('visual')}>Visueel</button>
          <button className={mode === 'text' ? 'active' : ''} onClick={() => switchMode('text')}>Tekst</button>
        </div>
      </div>

      {mode === 'visual' ? (
        <div className="card-list">
          {comps.map((comp, i) => (
            <ComponentCard
              key={comp.id}
              comp={comp}
              isDragOver={dragFrom !== null && dragFrom !== i && dragTo === i}
              onDragStart={() => handleDragStart(i)}
              onDragEnter={() => handleDragEnter(i)}
              onDragEnd={handleDragEnd}
              onChange={updated => updateComp(comp.id, updated)}
              onDelete={() => removeComp(comp.id)}
            />
          ))}
          <button className="add-btn" onClick={() => setComps([...comps, makeComp('automaat')])}>
            + Component toevoegen
          </button>
        </div>
      ) : (
        <div className="text-mode">
          <textarea
            value={textDraft}
            onChange={e => setTextDraft(e.target.value)}
            onKeyDown={e => { if (e.ctrlKey && e.key === 'Enter') applyText(); }}
            spellCheck={false}
          />
          <div className="text-actions">
            <button className="btn-gen" onClick={applyText}>▶ Genereer</button>
          </div>
          <div className="hint">
            <strong>netwerk</strong> 3x400V<br />
            <strong>meter</strong><br />
            <strong>hoofd</strong> 3x40A<br />
            <strong>diff</strong> 40A/30mA <em>[naam]</em><br />
            <strong>transformator</strong> 10kVA<br />
            <strong>bord</strong> <em>[naam]</em><br />
            <strong>automaat</strong> 16A <em>[naam]</em><br />
            <strong>aardlek</strong> 16A/30mA <em>[naam]</em><br />
            <strong>zekering</strong> 16A <em>[naam]</em><br />
            <em style={{ color: '#90a4ae' }}>Ctrl+Enter = genereer</em>
          </div>
        </div>
      )}
    </aside>
  );
}
