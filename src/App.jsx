/* ───────────────────────────────────────────
   App  — root component
   ─────────────────────────────────────────
   Manages view routing (home ↔ cropper),
   gallery state, and toast notifications.
   Stamps are persisted to Cloudinary via backend
   with localStorage as offline fallback.
   ─────────────────────────────────────────── */

import React, { useState, useCallback, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import CanvasCropper from './components/CanvasCropper';
import StampGallery from './components/StampGallery';
import Toast from './components/Toast';
import { ImageIcon } from './icons/Icons';
import { loadGallery, saveGallery } from './utils/galleryStorage';
import { uploadStamp, fetchStamps, deleteStamp } from './utils/api';

export default function App() {
  const [view, setView] = useState('home');
  const [image, setImage] = useState(null);
  const [gallery, setGallery] = useState(loadGallery);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  /* ── helpers ── */
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const persistLocal = (next) => { setGallery(next); saveGallery(next); };

  /* ── Load stamps from backend on mount ── */
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchStamps();
        const stamps = (data.files || []).map((file) => ({
          id: file.cloudinaryId || file._id || file.id,
          dataUrl: file.url || file.secure_url,
          originalName: file.originalName || '',
          size: file.size || 0,
          createdAt: file.uploadedAt || file.created_at || new Date().toISOString(),
          cloudinaryId: file.cloudinaryId || file.public_id,
        }));
        if (!cancelled) {
          setGallery(stamps);
          saveGallery(stamps);
        }
      } catch (err) {
        console.warn('Failed to fetch from backend, using local gallery:', err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  /* ── callbacks ── */
  const handleImageLoad = (img) => {
    setImage(img);
    setView('cropper');
  };

  const handleStampCreated = async (stamp) => {
    const localStamp = { ...stamp, uploading: true };
    persistLocal([localStamp, ...gallery]);
    setView('home');
    setUploading(true);

    try {
      const result = await uploadStamp(stamp.dataUrl, {
        shape: stamp.shape,
      });

      const data = await fetchStamps();
      const stamps = (data.files || []).map((file) => ({
        id: file.cloudinaryId || file._id || file.id,
        dataUrl: file.url || file.secure_url,
        originalName: file.originalName || '',
        size: file.size || 0,
        createdAt: file.uploadedAt || file.created_at || new Date().toISOString(),
        cloudinaryId: file.cloudinaryId || file.public_id,
      }));

      persistLocal(stamps);
      showToast('Stamp uploaded!');
    } catch (err) {
      console.error('Upload failed:', err.message);
      const fallback = [{ ...stamp, uploading: false }, ...gallery];
      persistLocal(fallback);
      showToast('Saved locally (upload failed)');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteStamp = async (id) => {
    const stamp = gallery.find((s) => s.id === id || s.cloudinaryId === id);
    persistLocal(gallery.filter((s) => s.id !== id && s.cloudinaryId !== id));

    if (stamp?.cloudinaryId) {
      try {
        await deleteStamp(stamp.cloudinaryId);
      } catch (err) {
        console.warn('Backend delete failed:', err.message);
      }
    }
  };

  const handleClearAll = () => {
    gallery.forEach((s) => {
      if (s.cloudinaryId) deleteStamp(s.cloudinaryId).catch(() => {});
    });
    persistLocal([]);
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
        <section style={{ marginBottom: 40 }}>
          <ImageUploader onImageLoad={handleImageLoad} />
        </section>

        <section>
          <div style={styles.galleryHeader}>
            <h2 style={styles.galleryTitle}>Your Stamps</h2>
            <span style={styles.badge}>{gallery.length}</span>
            {uploading && (
              <span style={styles.uploadingBadge}>Uploading…</span>
            )}
            {loading && (
              <span style={styles.uploadingBadge}>Loading…</span>
            )}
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
  uploadingBadge: {
    fontSize: 11,
    background: 'rgba(255,180,50,.15)', color: '#ffb432',
    padding: '2px 10px', borderRadius: 20, fontWeight: 600,
    animation: 'fadeIn .3s ease',
  },
};