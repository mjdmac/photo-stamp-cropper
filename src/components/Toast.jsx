/* ───────────────────────────────────────────
   Toast
   ─────────────────────────────────────────── */

import React from 'react';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div style={styles.toast}>
      {message}
    </div>
  );
}

const styles = {
  toast: {
    position: 'fixed',
    bottom: 28,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
    color: '#fff',
    padding: '10px 24px',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    fontWeight: 600,
    boxShadow: '0 8px 32px rgba(233,69,96,.4)',
    animation: 'toastIn .3s ease',
    zIndex: 200,
    fontFamily: 'var(--font-body)',
  },
};
