/* ───────────────────────────────────────────
   StampCard
   ─────────────────────────────────────────── */

import React, { useState } from 'react';
import { DownloadIcon, TrashIcon } from '../icons/Icons';

export default function StampCard({ stamp, onDelete, onPreview }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: 'var(--color-bg-card)',
        boxShadow: hover
          ? '0 12px 40px rgba(233,69,96,.35), 0 0 0 2px rgba(233,69,96,.4)'
          : '0 4px 20px rgba(0,0,0,.3)',
        transition: 'all .3s cubic-bezier(.4,0,.2,1)',
        transform: hover ? 'translateY(-4px) scale(1.02)' : 'none',
      }}
    >
      {/* Preview — click/tap image */}
      <div
        onClick={() => onPreview(stamp)}
        style={{ ...styles.preview, cursor: 'pointer' }}
      >
        <img
          src={stamp.dataUrl}
          alt={`Stamp ${stamp.cloudinaryId}`}
          style={styles.img}
        />
        {hover && (
          <div style={styles.previewOverlay}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        <button onClick={() => z(stamp)} style={btnStyle('var(--color-accent)')}>
          <DownloadIcon /> Download
        </button>
        <button onClick={() => onDelete(stamp.cloudinaryId)} style={btnStyle('#333')}>
          <TrashIcon /> Delete
        </button>
      </div>
    </div>
  );
}

const btnStyle = (bg) => ({
  display: 'inline-flex', alignItems: 'center', gap: 5,
  background: bg, color: '#fff', border: 'none',
  borderRadius: 'var(--radius-sm)',
  padding: '6px 10px', fontSize: 11, fontWeight: 600,
  cursor: 'pointer', fontFamily: 'inherit',
  transition: 'opacity .2s',
});

const styles = {
  preview: {
    padding: 12,
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    minHeight: 180, position: 'relative',
    background: 'repeating-conic-gradient(#1e1e3a 0% 25%, #22223e 0% 50%) 50%/14px 14px',
  },
  img: {
    maxWidth: '100%', maxHeight: 220,
    borderRadius: 4, display: 'block',
    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.3))',
  },
  previewOverlay: {
    position: 'absolute', inset: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(0,0,0,.3)',
    transition: 'opacity .2s',
  },
  actions: {
    padding: '10px 12px',
    display: 'flex', gap: 6, justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: 10, right: 10,
    background: 'rgba(233,69,96,.85)', color: '#fff',
    fontSize: 10, fontWeight: 700,
    padding: '3px 8px', borderRadius: 6,
    letterSpacing: '.5px', textTransform: 'uppercase',
  },
};