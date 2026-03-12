/* ───────────────────────────────────────────
   useCanvasCropper
   ─────────────────────────────────────────
   Encapsulates the mutable state, rAF draw
   loop, pointer / wheel / pinch handlers,
   and stamp-creation logic for the cropper.
   ─────────────────────────────────────────── */

import { useRef, useEffect, useCallback } from 'react';
import { clamp, dist } from '../utils/math';
import { renderStamp } from '../utils/stampRenderer';
import { MIN_CROP_SIZE, HANDLE_RADIUS, MAX_ZOOM } from '../utils/constants';

/**
 * @param {Object}            opts
 * @param {HTMLImageElement}   opts.image
 * @param {'square'|'oval'} opts.shape
 * @param {number}            opts.borderWidth
 * @param {number}            opts.shadowIntensity
 * @param {(stamp:object)=>void} opts.onStampCreated
 */
export default function useCanvasCropper({
  image,
  shape,
  borderWidth,
  shadowIntensity,
  onStampCreated,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  // All fast-changing state lives in a ref to avoid React re-renders.
  const s = useRef({
    zoom: 1, panX: 0, panY: 0,
    cropX: 0, cropY: 0, cropW: 200, cropH: 200,
    dragging: null,
    dragStart: { x: 0, y: 0 },
    dragCropStart: { x: 0, y: 0, w: 0, h: 0 },
    dragPanStart: { x: 0, y: 0 },
    cw: 0, ch: 0,
    minZoom: 1,
    pinchDist: 0, pinchZoom: 1,
    dirty: true,
  }).current;

  // ─── Sizing ───
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !image) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const cw = Math.floor(rect.width);
      const ch = Math.floor(rect.height);
      const cvs = canvasRef.current;
      const dpr = window.devicePixelRatio || 1;
      cvs.width = cw * dpr;
      cvs.height = ch * dpr;
      cvs.style.width = cw + 'px';
      cvs.style.height = ch + 'px';

      const fitScale = Math.min(cw / image.width, ch / image.height);
      s.cw = cw;
      s.ch = ch;
      s.minZoom = fitScale;
      s.zoom = fitScale;
      s.panX = (cw - image.width * fitScale) / 2;
      s.panY = (ch - image.height * fitScale) / 2;

      const cropSize = Math.min(cw, ch) * 0.5;
      s.cropW = cropSize;
      s.cropH = cropSize;
      s.cropX = (cw - cropSize) / 2;
      s.cropY = (ch - cropSize) / 2;
      s.dirty = true;
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [image, s]);

  // ─── Draw ───
  const draw = useCallback(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, s.cw, s.ch);

    // Image
    ctx.save();
    ctx.translate(s.panX, s.panY);
    ctx.scale(s.zoom, s.zoom);
    ctx.drawImage(image, 0, 0);
    ctx.restore();

    // Dark overlay
    ctx.fillStyle = 'rgba(8,8,24,.65)';
    ctx.fillRect(0, 0, s.cw, s.ch);

    // Cut out crop area & redraw image inside
    ctx.save();
    ctx.beginPath();
    if (shape === 'oval') {
      ctx.ellipse(
        s.cropX + s.cropW / 2, s.cropY + s.cropH / 2,
        s.cropW / 2, s.cropH / 2, 0, 0, Math.PI * 2,
      );
    } else {
      ctx.rect(s.cropX, s.cropY, s.cropW, s.cropH);
    }
    ctx.clip();
    ctx.translate(s.panX, s.panY);
    ctx.scale(s.zoom, s.zoom);
    ctx.drawImage(image, 0, 0);
    ctx.restore();

    // Crop border
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    if (shape === 'oval') {
      ctx.beginPath();
      ctx.ellipse(
        s.cropX + s.cropW / 2, s.cropY + s.cropH / 2,
        s.cropW / 2, s.cropH / 2, 0, 0, Math.PI * 2,
      );
      ctx.stroke();
    } else {
      ctx.strokeRect(s.cropX, s.cropY, s.cropW, s.cropH);
      // Rule-of-thirds
      ctx.strokeStyle = 'rgba(255,255,255,.2)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 3; i++) {
        const x = s.cropX + (s.cropW * i) / 3;
        const y = s.cropY + (s.cropH * i) / 3;
        ctx.beginPath(); ctx.moveTo(x, s.cropY); ctx.lineTo(x, s.cropY + s.cropH); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.cropX, y); ctx.lineTo(s.cropX + s.cropW, y); ctx.stroke();
      }
    }
    ctx.restore();

    const hr = HANDLE_RADIUS;
    const corners = [
      [s.cropX, s.cropY],
      [s.cropX + s.cropW, s.cropY],
      [s.cropX, s.cropY + s.cropH],
      [s.cropX + s.cropW, s.cropY + s.cropH],
    ];
    corners.forEach(([hx, hy]) => {
      ctx.fillStyle = '#e94560';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    s.dirty = false;
  }, [image, shape, s]);

  // ─── Animation loop ───
  useEffect(() => {
    let running = true;
    const loop = () => {
      if (!running) return;
      if (s.dirty) draw();
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { running = false; cancelAnimationFrame(rafRef.current); };
  }, [draw, s]);

  // Mark dirty when shape changes so canvas redraws immediately
  useEffect(() => {
  if (shape === 'oval' && s.cw > 0) {
      const baseSize = Math.min(s.cw, s.ch) * 0.5;
      s.cropW = baseSize;
      s.cropH = baseSize * 0.75;
      s.cropX = (s.cw - s.cropW) / 2;
      s.cropY = (s.ch - s.cropH) / 2;
    }
    s.dirty = true;
  }, [shape, s]);

  // ─── Pointer helpers ───
  const getPos = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - rect.left, y: t.clientY - rect.top };
  }, []);

  const hitTest = useCallback((x, y) => {
    const hr = HANDLE_RADIUS + 4; // generous touch target
    const corners = [
      { name: 'handle-tl', cx: s.cropX, cy: s.cropY },
      { name: 'handle-tr', cx: s.cropX + s.cropW, cy: s.cropY },
      { name: 'handle-bl', cx: s.cropX, cy: s.cropY + s.cropH },
      { name: 'handle-br', cx: s.cropX + s.cropW, cy: s.cropY + s.cropH },
    ];
    
    for (const c of corners) {
      if (Math.abs(x - c.cx) < hr && Math.abs(y - c.cy) < hr) return c.name;
    }
    // Inside crop?
    if (shape === 'oval') {
      const cx = s.cropX + s.cropW / 2;
      const cy = s.cropY + s.cropH / 2;
      const dx = (x - cx) / (s.cropW / 2);
      const dy = (y - cy) / (s.cropH / 2);
      if (dx * dx + dy * dy <= 1) return 'crop-move';
    } else {
      if (x >= s.cropX && x <= s.cropX + s.cropW &&
          y >= s.cropY && y <= s.cropY + s.cropH) return 'crop-move';
    }
    return 'pan';
  }, [shape, s]);

  const constrainCrop = useCallback(() => {
    s.cropW = clamp(s.cropW, MIN_CROP_SIZE, s.cw);
    s.cropH = clamp(s.cropH, MIN_CROP_SIZE, s.ch);
    s.cropX = clamp(s.cropX, 0, s.cw - s.cropW);
    s.cropY = clamp(s.cropY, 0, s.ch - s.cropH);
  }, [s]);

  // ─── Event handlers ───
  const onPointerDown = useCallback((e) => {
    if (e.touches && e.touches.length === 2) {
      const t = e.touches;
      s.pinchDist = dist(
        { x: t[0].clientX, y: t[0].clientY },
        { x: t[1].clientX, y: t[1].clientY },
      );
      s.pinchZoom = s.zoom;
      s.dragging = 'pinch';
      return;
    }
    const pos = getPos(e);
    const hit = hitTest(pos.x, pos.y);
    s.dragging = hit;
    s.dragStart = pos;
    s.dragCropStart = { x: s.cropX, y: s.cropY, w: s.cropW, h: s.cropH };
    s.dragPanStart = { x: s.panX, y: s.panY };
  }, [getPos, hitTest, s]);

  const onPointerMove = useCallback((e) => {
    if (!s.dragging) return;
    e.preventDefault();

    // Pinch zoom
    if (s.dragging === 'pinch' && e.touches && e.touches.length === 2) {
      const t = e.touches;
      const newDist = dist(
        { x: t[0].clientX, y: t[0].clientY },
        { x: t[1].clientX, y: t[1].clientY },
      );
      const scale = newDist / s.pinchDist;
      const newZoom = clamp(s.pinchZoom * scale, s.minZoom, MAX_ZOOM);
      const mid = {
        x: (t[0].clientX + t[1].clientX) / 2,
        y: (t[0].clientY + t[1].clientY) / 2,
      };
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = mid.x - rect.left;
      const cy = mid.y - rect.top;
      const ratio = newZoom / s.zoom;
      s.panX = cx - ratio * (cx - s.panX);
      s.panY = cy - ratio * (cy - s.panY);
      s.zoom = newZoom;
      s.dirty = true;
      return;
    }

    const pos = getPos(e);
    const dx = pos.x - s.dragStart.x;
    const dy = pos.y - s.dragStart.y;

    if (s.dragging === 'pan') {
      s.panX = s.dragPanStart.x + dx;
      s.panY = s.dragPanStart.y + dy;
    } else if (s.dragging === 'crop-move') {
      s.cropX = s.dragCropStart.x + dx;
      s.cropY = s.dragCropStart.y + dy;
      constrainCrop();
    } else if (s.dragging.startsWith('handle-')) {
      const d = s.dragging;
      const cs = s.dragCropStart;
      if (d === 'handle-br') {
        s.cropW = Math.max(MIN_CROP_SIZE, cs.w + dx);
        s.cropH = Math.max(MIN_CROP_SIZE, cs.h + dy);
      } else if (d === 'handle-bl') {
        s.cropX = cs.x + dx;
        s.cropW = Math.max(MIN_CROP_SIZE, cs.w - dx);
        s.cropH = Math.max(MIN_CROP_SIZE, cs.h + dy);
      } else if (d === 'handle-tr') {
        s.cropW = Math.max(MIN_CROP_SIZE, cs.w + dx);
        s.cropY = cs.y + dy;
        s.cropH = Math.max(MIN_CROP_SIZE, cs.h - dy);
      } else if (d === 'handle-tl') {
        s.cropX = cs.x + dx;
        s.cropW = Math.max(MIN_CROP_SIZE, cs.w - dx);
        s.cropY = cs.y + dy;
        s.cropH = Math.max(MIN_CROP_SIZE, cs.h - dy);
      }
      constrainCrop();
    }
    s.dirty = true;
  }, [getPos, constrainCrop, s]);

  const onPointerUp = useCallback(() => { s.dragging = null; }, [s]);

  const onWheel = useCallback((e) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
    const newZoom = clamp(s.zoom * factor, s.minZoom, MAX_ZOOM);
    const ratio = newZoom / s.zoom;
    s.panX = cx - ratio * (cx - s.panX);
    s.panY = cy - ratio * (cy - s.panY);
    s.zoom = newZoom;
    s.dirty = true;
  }, [s]);

  // ─── Stamp creation ───
  const createStamp = useCallback(() => {
    const dataUrl = renderStamp({
      image,
      srcX: (s.cropX - s.panX) / s.zoom,
      srcY: (s.cropY - s.panY) / s.zoom,
      srcW: s.cropW / s.zoom,
      srcH: s.cropH / s.zoom,
      displayW: s.cropW,
      displayH: s.cropH,
      shape,
      borderWidth,
      shadowIntensity,
    });
    onStampCreated({
      id: Date.now(),
      dataUrl,
      shape,
      createdAt: new Date().toISOString(),
    });
  }, [image, shape, borderWidth, shadowIntensity, onStampCreated, s]);

  return {
    wrapRef,
    canvasRef,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onWheel },
    createStamp,
  };
}
