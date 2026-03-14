/* ───────────────────────────────────────────
   StampGallery
   ─────────────────────────────────────────── */

import React, { useState, useEffect } from 'react';
import StampCard from './StampCard';
import { EmptyGalleryIcon } from '../icons/Icons';
import { downloadStamp } from '../utils/galleryStorage';

export default function StampGallery({ gallery, onDeleteStamp }) {
  const [preview, setPreview] = useState(null);

  // Close on Escape
  useEffect(() => {
    if (!preview) return;
    const handler = (e) => { if (e.key === 'Escape') setPreview(null); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [preview]);

  if (!gallery.length) {
    return (
      <div style={styles.empty}>
        <EmptyGalleryIcon />
        <p style={{ fontSize: 15, fontWeight: 500, margin: '12px 0 0' }}>No stamps yet</p>
        <p style={{ fontSize: 13, margin: '6px 0 0', opacity: 0.6 }}>
          Upload a photo and create your first stamp
        </p>
      </div>
    );
  }

  return (
    <>
      <div style={styles.grid}>
        {gallery.map((stamp) => (
          <StampCard
            key={stamp.cloudinaryId}
            stamp={stamp}
            onDelete={onDeleteStamp}
            onDownload={downloadStamp}
            onPreview={setPreview}
          />
        ))}
      </div>

      {/* Lightbox */}
      {preview && (
        <div
          onClick={() => setPreview(null)}
          style={styles.lightbox}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={styles.lightboxContent}
          >
            <img
              src={preview.dataUrl}
              alt={`Stamp ${preview.id}`}
              style={styles.lightboxImg}
            />
            <div style={styles.lightboxActions}>
              <button onClick={() => downloadStamp(preview)} style={styles.lightboxBtn}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download
              </button>
              <button onClick={() => setPreview(null)} style={{ ...styles.lightboxBtn, background: 'rgba(255,255,255,.1)' }}>
                Close
              </button>
            </div>
          </div>

          {/* Close X */}
          <button
            onClick={() => setPreview(null)}
            style={styles.closeBtn}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}
    </>
  );
}

const styles = {
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#555',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 16,
    padding: '0 4px',
  },
  lightbox: {
    position: 'fixed', inset: 0, zIndex: 300,
    background: 'rgba(0,0,0,.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
    animation: 'fadeIn .2s ease',
  },
  lightboxContent: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 20,
    maxWidth: '90vw', maxHeight: '90vh',
  },
  lightboxImg: {
    maxWidth: '100%', maxHeight: '75vh',
    borderRadius: 8,
    filter: 'drop-shadow(0 8px 32px rgba(0,0,0,.5))',
  },
  lightboxActions: {
    display: 'flex', gap: 12,
  },
  lightboxBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    background: 'linear-gradient(135deg, #e94560, #c23152)',
    color: '#fff', border: 'none', borderRadius: 10,
    padding: '10px 24px', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    transition: 'all .2s',
  },
  closeBtn: {
    position: 'absolute', top: 20, right: 20,
    background: 'rgba(255,255,255,.1)',
    border: 'none', borderRadius: '50%',
    width: 44, height: 44,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background .2s',
  },
};