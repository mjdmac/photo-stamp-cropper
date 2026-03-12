import { drawScallopRect, drawScallopEllipse } from './stampPaths';
import { STAMP_INNER_PAD, STAMP_OUTER_PAD } from './constants';

export function renderStamp({
  image,
  srcX, srcY, srcW, srcH,
  displayW, displayH,
  shape,
  borderWidth,
  shadowIntensity,
}) {
  const bw = borderWidth;
  const toothSize = 7 + bw;
  const tH = toothSize * 0.5;
  const innerPad = STAMP_INNER_PAD + bw * 0.5;
  const outerPad = tH + STAMP_OUTER_PAD;

  const baseW = displayW + innerPad * 2;
  const baseH = displayH + innerPad * 2;
  const outW = baseW + outerPad * 2;
  const outH = baseH + outerPad * 2;

  const cvs = document.createElement('canvas');
  cvs.width = Math.ceil(outW);
  cvs.height = Math.ceil(outH);
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, outW, outH);

  const bx = outerPad;
  const by = outerPad;

  ctx.shadowColor = `rgba(0,0,0,${shadowIntensity})`;
  ctx.shadowBlur = 12 + shadowIntensity * 24;
  ctx.shadowOffsetY = 3 + shadowIntensity * 5;

  ctx.fillStyle = '#f5efe0';
  ctx.beginPath();
  if (shape === 'oval') {
    drawScallopEllipse(ctx, outW / 2, outH / 2, baseW / 2, baseH / 2, toothSize);
  } else {
    drawScallopRect(ctx, bx, by, baseW, baseH, toothSize);
  }
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const imgX = bx + innerPad;
  const imgY = by + innerPad;

  ctx.save();
  if (shape === 'oval') {
    ctx.beginPath();
    ctx.ellipse(outW / 2, outH / 2, displayW / 2, displayH / 2, 0, 0, Math.PI * 2);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(imgX, imgY, displayW, displayH);
    ctx.clip();
  }
  ctx.drawImage(image, srcX, srcY, srcW, srcH, imgX, imgY, displayW, displayH);
  ctx.restore();

  ctx.save();
  if (shape === 'oval') {
    ctx.beginPath();
    ctx.ellipse(outW / 2, outH / 2, displayW / 2, displayH / 2, 0, 0, Math.PI * 2);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(imgX, imgY, displayW, displayH);
    ctx.clip();
  }
  const grad = ctx.createRadialGradient(
    outW / 2, outH / 2, Math.min(displayW, displayH) * 0.3,
    outW / 2, outH / 2, Math.max(displayW, displayH) * 0.7,
  );
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(imgX, imgY, displayW, displayH);
  ctx.restore();

  return cvs.toDataURL('image/png');
}