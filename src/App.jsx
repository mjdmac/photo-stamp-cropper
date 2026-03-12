/* ───────────────────────────────────────────
   App  — root component
   ─────────────────────────────────────────
   Manages view routing (home ↔ cropper),
   gallery state, and toast notifications.
   ─────────────────────────────────────────── */

import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import CanvasCropper from './components/CanvasCropper';
import StampGallery from './components/StampGallery';
import Toast from './components/Toast';
import { ImageIcon } from './icons/Icons';
import { loadGallery, saveGallery } from './utils/galleryStorage';

export default function App() {
  const [view, setView] = useState('home');     // 'home' | 'cropper'
  const [image, setImage] = useState(null);      // HTMLImageElement
  const [gallery, setGallery] = useState(loadGallery);
  const [toast, setToast] = useState(null);

  /* ── helpers ── */
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const persist = (next) => { setGallery(next); saveGallery(next); };

  /* ── callbacks ── */
  const handleImageLoad = (img) => {
    setImage(img);
    setView('cropper');
  };

  const handleStampCreated = (stamp) => {
    persist([stamp, ...gallery]);
    setView('home');
    showToast('Stamp created!');
  };

  const handleDeleteStamp = (id) => {
    persist(gallery.filter((s) => s.id !== id));
  };

  const handleClearAll = () => {
    persist([]);
    showToast('Gallery cleared');
  };

  /* ── Cropper view (full-screen overlay) ── */
  if (view === 'cropper' && image) {
    return (
      <div style={styles.cropperOverlay}>
        <CanvasCropper
          image={image}
          onStampCreated={handleStampCreated}
          onCancel={() => setView('home')}
        />
        <Toast message={toast} />
      </div>
    );
  }

  /* ── Home view ── */
  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}><ImageIcon stroke="#fff" /></div>
          <div>
            <h1 style={styles.title}>Helena's Photo Stamps</h1>
            <p style={styles.subtitle}>Crop, style, and collect beautiful stamps around the world</p>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* Upload */}
        <section style={{ marginBottom: 40 }}>
          <ImageUploader onImageLoad={handleImageLoad} />
        </section>

        {/* Gallery */}
        <section>
          <div style={styles.galleryHeader}>
            <h2 style={styles.galleryTitle}>Your Stamps</h2>
            <span style={styles.badge}>{gallery.length}</span>
            {gallery.length > 0 && (
              <button onClick={handleClearAll} style={styles.clearBtn}>Clear All</button>
            )}
          </div>
          <StampGallery gallery={gallery} onDeleteStamp={handleDeleteStamp} />
        </section>
      </main>

      <Toast message={toast} />
    </div>
  );
}

/* ── styles ── */
const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(170deg, #0a0a1a 0%, #10102a 40%, #0e0e20 100%)',
  },
  cropperOverlay: {
    position: 'fixed', inset: 0, zIndex: 100,
    background: '#0a0a1a',
  },
  header: {
    padding: '32px 24px 0',
    maxWidth: 960, margin: '0 auto',
  },
  headerInner: {
    display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8,
  },
  logo: {
    width: 44, height: 44, borderRadius: 'var(--radius-md)',
    background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 20px rgba(233,69,96,.3)',
  },
  title: {
    margin: 0, fontSize: 26,
    fontFamily: 'var(--font-display)', fontWeight: 800,
    background: 'linear-gradient(90deg, #e94560, #ff8a80)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    margin: 0, fontSize: 13,
    color: 'var(--color-text-muted)', fontWeight: 500,
  },
  main: {
    maxWidth: 960, margin: '0 auto', padding: '28px 24px 60px',
  },
  galleryHeader: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18,
  },
  galleryTitle: {
    margin: 0, fontSize: 18, fontWeight: 700,
    fontFamily: 'var(--font-display)',
  },
  badge: {
    fontSize: 12,
    background: 'rgba(233,69,96,.15)', color: 'var(--color-accent)',
    padding: '2px 10px', borderRadius: 20, fontWeight: 600,
  },
  clearBtn: {
    marginLeft: 'auto',
    background: 'none',
    border: '1px solid var(--color-border)',
    color: '#666', borderRadius: 'var(--radius-sm)',
    padding: '4px 12px', fontSize: 11, fontWeight: 600,
  },
};
