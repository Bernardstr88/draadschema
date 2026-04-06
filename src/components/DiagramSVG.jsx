import React, { useState, useCallback } from 'react';
import { computeLayout, SH, SW } from '../utils/layout.js';

const F = 'Arial, Helvetica, sans-serif';

/* ── Symbols ─────────────────────────────────────────────── */

const SymSource = ({ cx, cy }) => (
  <g>
    <circle cx={cx} cy={cy} r={20} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
    <text x={cx} y={cy + 8} textAnchor="middle" fontSize={20} fontFamily={F} fill="#1a1a1a" fontWeight="bold">~</text>
  </g>
);

const SymMeter = ({ cx, cy }) => (
  <g>
    <circle cx={cx} cy={cy} r={18} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
    <text x={cx} y={cy + 4} textAnchor="middle" fontSize={9.5} fontFamily={F} fill="#444">kWh</text>
  </g>
);

const SymSwitch = ({ cx, cy }) => (
  <g>
    <rect x={cx - 12} y={cy - 24} width={24} height={48} fill="white" stroke="none" />
    <circle cx={cx} cy={cy - 12} r={3.5} fill="#1a1a1a" />
    <line x1={cx} y1={cy - 12} x2={cx + 14} y2={cy - 22} stroke="#1a1a1a" strokeWidth={1.5} />
    <circle cx={cx} cy={cy + 12} r={3.5} fill="#1a1a1a" />
  </g>
);

const SymTransformer = ({ cx, cy }) => (
  <g>
    <rect x={cx - 18} y={cy - 28} width={36} height={56} fill="white" stroke="none" />
    <circle cx={cx} cy={cy - 12} r={12} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
    <circle cx={cx} cy={cy + 12} r={12} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
  </g>
);

const MCBBody = ({ cx, cy }) => {
  const hw = SW / 2, hh = SH / 2;
  return (
    <g>
      <rect x={cx - hw} y={cy - hh} width={SW} height={SH} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
      <line x1={cx - hw + 5} y1={cy + hh - 5} x2={cx + hw - 5} y2={cy - hh + 5} stroke="#1a1a1a" strokeWidth={1.5} />
    </g>
  );
};

const SymRCBO = ({ cx, cy }) => (
  <g>
    <MCBBody cx={cx} cy={cy} />
    <circle cx={cx} cy={cy + SH / 2 + 9} r={6} stroke="#1565c0" fill="white" strokeWidth={1.4} />
  </g>
);

const Earth = ({ cx, cy }) => (
  <g>
    <line x1={cx} y1={cy} x2={cx} y2={cy + 8} stroke="#1a1a1a" strokeWidth={1.5} />
    <line x1={cx - 10} y1={cy + 8} x2={cx + 10} y2={cy + 8} stroke="#1a1a1a" strokeWidth={2} />
    <line x1={cx - 6} y1={cy + 12} x2={cx + 6} y2={cy + 12} stroke="#1a1a1a" strokeWidth={1.5} />
    <line x1={cx - 2} y1={cy + 15} x2={cx + 2} y2={cy + 15} stroke="#1a1a1a" strokeWidth={1.5} />
  </g>
);

const SymDiff = ({ cx, cy }) => (
  <g>
    <MCBBody cx={cx} cy={cy} />
    <Earth cx={cx} cy={cy + SH / 2 + 3} />
  </g>
);

const SymFuse = ({ cx, cy }) => {
  const fw = SW - 4, fh = SH - 6;
  return (
    <g>
      <rect x={cx - fw / 2} y={cy - fh / 2} width={fw} height={fh} stroke="#1a1a1a" fill="white" strokeWidth={1.5} />
      <line x1={cx} y1={cy - fh / 2} x2={cx} y2={cy + fh / 2} stroke="#1a1a1a" strokeWidth={1} />
    </g>
  );
};

/* ── Inline SVG input ─────────────────────────────────────── */

function SvgInput({ x, y, width = 130, value, onChange, onCommit }) {
  return (
    <foreignObject x={x} y={y} width={width} height={22}>
      <input
        // eslint-disable-next-line react/no-unknown-property
        xmlns="http://www.w3.org/1999/xhtml"
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={() => onCommit(false)}
        onKeyDown={e => {
          if (e.key === 'Enter') onCommit(false);
          if (e.key === 'Escape') onCommit(true);
        }}
        autoFocus
        style={{
          width: '100%', height: '100%', boxSizing: 'border-box',
          fontSize: '11px', fontFamily: 'Arial, sans-serif',
          border: '1px solid #1565c0', borderRadius: '3px',
          padding: '2px 5px', outline: 'none', background: 'white',
        }}
      />
    </foreignObject>
  );
}

/* ── Main-line item ───────────────────────────────────────── */

function MainItem({ item, isEditing, editValue, onStartEdit, onEditChange, onCommitEdit }) {
  const { comp, cx, cy } = item;
  const lx = cx + SW / 2 + 12;
  const lb = [comp.specs, comp.label].filter(Boolean).join(' ');

  const editableText = (x, y, anchor, size, color, displayText, bold) => (
    <g>
      {isEditing ? (
        <SvgInput
          x={anchor === 'middle' ? x - 65 : x}
          y={y - 14}
          value={editValue}
          onChange={onEditChange}
          onCommit={onCommitEdit}
        />
      ) : (
        <text
          x={x} y={y} textAnchor={anchor} fontSize={size}
          fontFamily={F} fill={color}
          fontWeight={bold ? 'bold' : undefined}
          style={{ cursor: 'text' }}
          onDoubleClick={() => onStartEdit(comp.id, comp.label)}
        >
          {displayText}
        </text>
      )}
    </g>
  );

  switch (comp.type) {
    case 'netwerk':
      return <g><SymSource cx={cx} cy={cy} />{lb && editableText(cx + 24, cy + 5, 'start', 11, '#333', lb, false)}</g>;
    case 'meter':
      return <g><SymMeter cx={cx} cy={cy} />{lb && editableText(cx + 22, cy + 4, 'start', 11, '#333', lb, false)}</g>;
    case 'hoofd':
      return <g><SymSwitch cx={cx} cy={cy} />{lb && editableText(lx + 6, cy + 4, 'start', 11, '#333', lb, false)}</g>;
    case 'diff':
      return <g><SymDiff cx={cx} cy={cy} />{lb && editableText(lx, cy + 4, 'start', 11, '#333', lb, false)}</g>;
    case 'transformator':
      return <g><SymTransformer cx={cx} cy={cy} />{lb && editableText(lx, cy + 4, 'start', 11, '#333', lb, false)}</g>;
    case 'bord':
      return (
        <g>
          <rect x={cx - 95} y={cy - 13} width={190} height={26} fill="white" stroke="none" />
          {editableText(cx, cy + 5, 'middle', 12, '#1565c0', comp.label || 'Verdeler', true)}
        </g>
      );
    default:
      return (
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize={10} fontFamily={F} fill="#888">
          [{comp.type}] {lb}
        </text>
      );
  }
}

/* ── Branch item ──────────────────────────────────────────── */

function BranchItem({ item, isEditing, editValue, onStartEdit, onEditChange, onCommitEdit }) {
  const { comp, cx, busY, footY } = item;
  const symY = busY + 62;
  const extraB = comp.type === 'aardlek' ? 15 : 0;
  const symTop = symY - SH / 2;
  const symBot = symY + SH / 2 + extraB;
  const loadY = footY - 22;

  return (
    <g>
      <line x1={cx} y1={busY} x2={cx} y2={symTop} stroke="#1a1a1a" strokeWidth={1.5} />
      {comp.type === 'automaat' && <MCBBody cx={cx} cy={symY} />}
      {comp.type === 'aardlek' && <SymRCBO cx={cx} cy={symY} />}
      {comp.type === 'zekering' && <SymFuse cx={cx} cy={symY} />}
      {comp.type === 'groep' && <circle cx={cx} cy={symY} r={5} fill="#1a1a1a" />}
      <line x1={cx} y1={symBot} x2={cx} y2={loadY} stroke="#1a1a1a" strokeWidth={1.5} />
      <line x1={cx - 10} y1={loadY} x2={cx + 10} y2={loadY} stroke="#1a1a1a" strokeWidth={2.5} />

      {comp.specs && (
        <text x={cx} y={symTop - 5} textAnchor="middle" fontSize={9} fontFamily={F}
          fill="#1565c0" fontWeight="bold">
          {comp.specs}
        </text>
      )}

      {isEditing ? (
        <SvgInput
          x={cx - 55} y={loadY + 6} width={110}
          value={editValue}
          onChange={onEditChange}
          onCommit={onCommitEdit}
        />
      ) : (
        <text
          transform={`translate(${cx + 5},${loadY + 6}) rotate(45)`}
          fontSize={9} fontFamily={F}
          fill={comp.label ? '#37474f' : '#c0c0c0'}
          style={{ cursor: 'text' }}
          onDoubleClick={() => onStartEdit(comp.id, comp.label)}
        >
          {comp.label || 'naam…'}
        </text>
      )}
    </g>
  );
}

/* ── Main component ───────────────────────────────────────── */

export default function DiagramSVG({ comps, onLabelChange }) {
  const [editing, setEditing] = useState(null); // { id, value, original }

  const startEdit = useCallback((id, value) => {
    setEditing({ id, value: value || '', original: value || '' });
  }, []);

  const commitEdit = useCallback((cancel) => {
    if (editing && !cancel) {
      onLabelChange(editing.id, editing.value);
    }
    setEditing(null);
  }, [editing, onLabelChange]);

  const changeEdit = useCallback((v) => {
    setEditing(e => ({ ...e, value: v }));
  }, []);

  const layout = computeLayout(comps);

  if (!comps.length) {
    return (
      <p style={{ color: '#90a4ae', fontSize: 14, padding: 20 }}>
        Voeg componenten toe om een schema te zien.
      </p>
    );
  }

  return (
    <svg
      width={layout.svgW} height={layout.svgH}
      style={{ borderRadius: 5, boxShadow: '0 2px 12px rgba(0,0,0,.12)', display: 'block' }}
    >
      <rect width={layout.svgW} height={layout.svgH} fill="white" />

      {layout.mainItems.length > 0 && (
        <line x1={layout.cx} y1={40} x2={layout.cx} y2={layout.mainH} stroke="#1a1a1a" strokeWidth={1.5} />
      )}

      {layout.mainItems.map(item => (
        <MainItem
          key={item.comp.id} item={item}
          isEditing={editing?.id === item.comp.id}
          editValue={editing?.id === item.comp.id ? editing.value : ''}
          onStartEdit={startEdit}
          onEditChange={changeEdit}
          onCommitEdit={commitEdit}
        />
      ))}

      {layout.nBr > 0 && (
        <line
          x1={layout.busStart} y1={layout.busY} x2={layout.busEnd} y2={layout.busY}
          stroke="#1a1a1a" strokeWidth={4}
        />
      )}

      {layout.branchItems.map(item => (
        <BranchItem
          key={item.comp.id} item={item}
          isEditing={editing?.id === item.comp.id}
          editValue={editing?.id === item.comp.id ? editing.value : ''}
          onStartEdit={startEdit}
          onEditChange={changeEdit}
          onCommitEdit={commitEdit}
        />
      ))}
    </svg>
  );
}
