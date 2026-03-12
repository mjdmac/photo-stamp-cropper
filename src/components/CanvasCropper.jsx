/* ───────────────────────────────────────────
   CanvasCropper
   ─────────────────────────────────────────
   Full-screen canvas cropper with toolbar.
   All heavy lifting is in useCanvasCropper.
   ─────────────────────────────────────────── */

import React, { useState } from 'react';
import useCanvasCropper from '../hooks/useCanvasCropper';
import { ArrowLeftIcon, LayersIcon } from '../icons/Icons';

export default function CanvasCropper({ image, onStampCreated, onCancel }) {
  const [shape, setShape] = useState('square');
  const [borderWidth, setBorderWidth] = useState(6);
  const [shadowIntensity, setShadowIntensity] = useState(0.5);

  const { wrapRef, canvasRef, handlers, createStamp } = useCanvasCropper({
    image,
    shape,
    borderWidth,
    shadowIntensity,
    onStampCreated,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* ── Toolbar ── */}
      <div style={styles.toolbar}>
        <button onClick={onCancel} style={{ ...styles.btn, background: 'rgba(255,255,255,.06)' }}>
          <ArrowLeftIcon /> Back
        </button>

        <Divider />

        <Label>Shape</Label>
        <div style={styles.toggleGroup}>
          {['square', 'oval'].map((v) => (
            <button
              key={v}
              onClick={() => setShape(v)}
              style={{
                ...styles.btn,
                borderRadius: 0,
                padding: '5px 14px',
                fontSize: 12,
                textTransform: 'capitalize',
                background: shape === v ? 'var(--color-accent)' : 'transparent',
              }}
            >
              {v}
            </button>
          ))}
        </div>

        <Divider />

        <Label>Border</Label>
        <input
          type="range" min="0" max="16" value={borderWidth}
          onChange={(e) => setBorderWidth(+e.target.value)}
          style={styles.slider}
        />

        <Label>Shadow</Label>
        <input
          type="range" min="0" max="1" step="0.05" value={shadowIntensity}
          onChange={(e) => setShadowIntensity(+e.target.value)}
          style={styles.slider}
        />

        <div style={{ flex: 1 }} />

        <button onClick={createStamp} style={styles.createBtn}>
          <LayersIcon /> Create Stamp
        </button>
      </div>

      {/* ── Canvas ── */}
      <div ref={wrapRef} style={styles.canvasWrap}>
        <canvas
          ref={canvasRef}
          onMouseDown={handlers.onPointerDown}
          onMouseMove={handlers.onPointerMove}
          onMouseUp={handlers.onPointerUp}
          onMouseLeave={handlers.onPointerUp}
          onTouchStart={handlers.onPointerDown}
          onTouchMove={handlers.onPointerMove}
          onTouchEnd={handlers.onPointerUp}
          onWheel={handlers.onWheel}
          style={{ display: 'block', touchAction: 'none' }}
        />
        {/* <div style={styles.hints}>
          <span>Scroll to zoom</span>
          <span>·</span>
          <span>Drag outside crop to pan</span>
          <span>·</span>
          <span>Drag crop to move</span>
        </div> */}
      </div>
    </div>
  );
}

/* ── tiny helpers ── */
const Divider = () => (
  <div style={{ height: 24, width: 1, background: 'rgba(255,255,255,.1)' }} />
);
const Label = ({ children }) => (
  <label style={{
    fontSize: 11, color: 'rgba(255,255,255,.4)',
    fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px',
  }}>
    {children}
  </label>
);

/* ── styles ── */
const styles = {
  toolbar: {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12,
    padding: '12px 16px',
    background: 'rgba(15,15,35,.8)',
    borderBottom: '1px solid rgba(255,255,255,.06)',
    backdropFilter: 'blur(10px)',
    zIndex: 2,
  },
  btn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'transparent', color: '#ddd', border: 'none',
    borderRadius: 'var(--radius-sm)', padding: '6px 12px',
    fontSize: 13, fontWeight: 500, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'all .2s',
  },
  toggleGroup: {
    display: 'flex', borderRadius: 'var(--radius-sm)',
    overflow: 'hidden', border: '1px solid rgba(255,255,255,.1)',
  },
  slider: { width: 80, accentColor: 'var(--color-accent)' },
  createBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
    color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)',
    padding: '8px 20px', fontSize: 13, fontWeight: 700,
    cursor: 'pointer', fontFamily: 'inherit',
    boxShadow: '0 4px 16px rgba(233,69,96,.35)',
    transition: 'all .2s',
  },
  canvasWrap: {
    flex: 1, position: 'relative', overflow: 'hidden',
    background: '#0a0a1a', cursor: 'crosshair',
  },
  hints: {
    position: 'absolute', bottom: 12, left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex', gap: 6,
    background: 'rgba(0,0,0,.5)', borderRadius: 'var(--radius-sm)',
    padding: '6px 12px', fontSize: 11,
    color: 'rgba(255,255,255,.5)', pointerEvents: 'none',
  },
};
