/* ───────────────────────────────────────────
   StampGallery
   ─────────────────────────────────────────
   Renders the stamp grid or an empty-state
   message when no stamps exist yet.
   ─────────────────────────────────────────── */

import React from 'react';
import StampCard from './StampCard';
import { EmptyGalleryIcon } from '../icons/Icons';
import { downloadStamp } from '../utils/galleryStorage';

export default function StampGallery({ gallery, onDeleteStamp }) {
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
    <div style={styles.grid}>
      {gallery.map((stamp) => (
        <StampCard
          key={stamp.id}
          stamp={stamp}
          onDelete={onDeleteStamp}
          onDownload={downloadStamp}
        />
      ))}
    </div>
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
};
