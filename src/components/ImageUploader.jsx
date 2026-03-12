/* ───────────────────────────────────────────
   ImageUploader
   ─────────────────────────────────────────
   Drop-zone / click-to-browse that loads a
   user image and hands back an HTMLImageElement.
   Supports HEIC/HEIF from iPhones.
   ─────────────────────────────────────────── */

import React, { useRef, useState } from 'react';
import { UploadIcon } from '../icons/Icons';
import { isImageFile, loadImageFile } from '../utils/imageLoader';

export default function ImageUploader({ onImageLoad }) {
  const inputRef = useRef();
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState(null); // null | 'Converting HEIC…' | 'Loading…'
  const [error, setError] = useState(null);

  const handleFile = async (file) => {
    if (!isImageFile(file)) {
      setError('Unsupported file type');
      setTimeout(() => setError(null), 3000);
      return;
    }

    setError(null);
    try {
      const img = await loadImageFile(file, setStatus);
      setStatus(null);
      onImageLoad(img);
    } catch (err) {
      console.error(err);
      setStatus(null);
      setError('Failed to load image. Please try another file.');
      setTimeout(() => setError(null), 4000);
    }
  };

  const isLoading = status !== null;

  return (
    <div
      onClick={() => !isLoading && inputRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
      style={{
        border: `2px dashed ${error ? '#ff4444' : dragOver ? 'var(--color-accent)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-xl)',
        padding: '60px 30px',
        textAlign: 'center',
        cursor: isLoading ? 'wait' : 'pointer',
        transition: 'all .3s',
        background: dragOver ? 'rgba(233,69,96,.06)' : 'var(--color-surface)',
        opacity: isLoading ? 0.7 : 1,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      <div style={{
        width: 72, height: 72,
        margin: '0 auto 16px',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(233,69,96,.3)',
      }}>
        {isLoading ? (
          <div style={{
            width: 28, height: 28,
            border: '3px solid rgba(255,255,255,.3)',
            borderTopColor: '#fff',
            borderRadius: '50%',
            animation: 'spin .8s linear infinite',
          }} />
        ) : (
          <UploadIcon size={32} stroke="#fff" />
        )}
      </div>

      {isLoading ? (
        <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-accent)', margin: 0 }}>
          {status}
        </p>
      ) : (
        <>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#ccc', margin: 0 }}>
            Drop your image here or click to browse
          </p>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: '8px 0 0' }}>
            JPG, PNG, HEIC — any resolution
          </p>
        </>
      )}

      {error && (
        <p style={{ fontSize: 13, color: '#ff6666', marginTop: 12, fontWeight: 500 }}>
          {error}
        </p>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
