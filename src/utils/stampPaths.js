/* ───────────────────────────────────────────
   Stamp edge path builders
   ─────────────────────────────────────────
   Teeth have flat/square tops.
   Gaps are U-shaped semicircular notches
   that scoop INWARD into the stamp body.
   ─────────────────────────────────────────── */

function drawEdgeTeeth(ctx, sx, sy, ex, ey, tH, nx, ny, toothSize) {
  const edgeLen = Math.hypot(ex - sx, ey - sy);
  const dx = (ex - sx) / edgeLen;
  const dy = (ey - sy) / edgeLen;

  const notchDiameter = toothSize * 0.5;
  const notchR = notchDiameter / 2;
  const toothW = toothSize * 0.35;
  const unitLen = toothW + notchDiameter;

  const cornerClear = notchR + 2;
  const usable = edgeLen - cornerClear * 2;
  if (usable < unitLen) return;

  const n = Math.max(1, Math.round(usable / unitLen));
  const actualUnit = usable / n;
  const actualToothW = actualUnit - notchDiameter;

  for (let i = 0; i < n; i++) {
    const unitStart = cornerClear + i * actualUnit;
    const t0 = unitStart;
    const t1 = unitStart + actualToothW;

    const bx0 = sx + dx * t0, by0 = sy + dy * t0;
    const bx1 = sx + dx * t1, by1 = sy + dy * t1;
    const ox0 = bx0 + nx * tH, oy0 = by0 + ny * tH;
    const ox1 = bx1 + nx * tH, oy1 = by1 + ny * tH;

    // Square tooth
    ctx.lineTo(bx0, by0);
    ctx.lineTo(ox0, oy0);
    ctx.lineTo(ox1, oy1);
    ctx.lineTo(bx1, by1);

    // U-notch scooping INWARD
    const nCenterT = t1 + notchR;
    const ncx = sx + dx * nCenterT;
    const ncy = sy + dy * nCenterT;

    const startAngle = Math.atan2(by1 - ncy, bx1 - ncx);
    const endAngle = Math.atan2(
      (sy + dy * (t1 + notchDiameter)) - ncy,
      (sx + dx * (t1 + notchDiameter)) - ncx
    );
    // Flipped: notch curves inward (into the body)
    const cross = dx * ny - dy * nx;
    ctx.arc(ncx, ncy, notchR, startAngle, endAngle, cross < 0);
  }
}

export function drawScallopRect(ctx, x, y, w, h, toothSize) {
  const tH = toothSize * 0.02;
  ctx.moveTo(x, y);
  drawEdgeTeeth(ctx, x, y, x + w, y, tH, 0, -1, toothSize);
  ctx.lineTo(x + w, y);
  drawEdgeTeeth(ctx, x + w, y, x + w, y + h, tH, 1, 0, toothSize);
  ctx.lineTo(x + w, y + h);
  drawEdgeTeeth(ctx, x + w, y + h, x, y + h, tH, 0, 1, toothSize);
  ctx.lineTo(x, y + h);
  drawEdgeTeeth(ctx, x, y + h, x, y, tH, -1, 0, toothSize);
  ctx.closePath();
}

export function drawScallopEllipse(ctx, cx, cy, rx, ry, toothSize) {
  const tH = toothSize * 0.26;
  const circ = Math.PI * 2 * Math.max(rx, ry);
  const notchDiameter = toothSize * 0.5;
  const toothW = toothSize * 0.35;
  const unitLen = toothW + notchDiameter;
  const n = Math.max(12, Math.round(circ / unitLen));
  const aStep = (Math.PI * 2) / n;
  const toothFrac = toothW / unitLen;
  const notchFrac = 1 - toothFrac;

  const pt = (angle, r_x, r_y) => [
    cx + Math.cos(angle) * r_x,
    cy + Math.sin(angle) * r_y,
  ];

  ctx.moveTo(...pt(0, rx + tH, ry + tH));

  for (let i = 0; i < n; i++) {
    const a0 = aStep * i;
    const aToothEnd = a0 + aStep * toothFrac;
    const aNotchMid = aToothEnd + aStep * notchFrac / 2;
    const aNext = a0 + aStep;

    // Square tooth along outer radius
    for (let j = 1; j <= 3; j++) {
      const a = a0 + (aToothEnd - a0) * j / 3;
      ctx.lineTo(...pt(a, rx + tH, ry + tH));
    }

    // U-notch scooping inward
    const pInnerStart = pt(aToothEnd, rx - tH * 0.1, ry - tH * 0.1);
    const pNotchBottom = pt(aNotchMid, rx - tH * 0.4, ry - tH * 0.4);
    const pInnerEnd = pt(aNext, rx - tH * 0.1, ry - tH * 0.1);
    const pOuterNext = pt(aNext, rx + tH, ry + tH);

    ctx.quadraticCurveTo(...pInnerStart, ...pNotchBottom);
    ctx.quadraticCurveTo(...pInnerEnd, ...pOuterNext);
  }

  ctx.closePath();
}