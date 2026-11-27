// Hand-drawn canvas charts — no chart library, no network. Both charts size
// themselves to the canvas element's CSS box and scale for retina screens.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.style.height = `${heightCss}px`;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: widthCss, h: heightCss };
}

export function drawDonut(canvas, slices) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, w, h } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, w, h);
  if (total <= 0) {
    ctx.fillStyle = '#7a7264';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending this month yet.', w / 2, h / 2);
    return;
  }
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) / 2 - 14;
  const inner = radius * 0.62;
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and print the total in the middle.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#26221a';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}`, cx, cy - 2);
  ctx.fillStyle = '#7a7264';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('spent', cx, cy + 18);
}

export function drawBars(canvas, months) {
  // months: [{ key, label, income, expense }]
  const { ctx, w, h } = setupCanvas(canvas, 220);
  ctx.clearRect(0, 0, w, h);
  const pad = { top: 12, right: 8, bottom: 26, left: 46 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;

  // Gridlines and y labels.
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let v = 0; v <= top; v += step) {
    const y = pad.top + plotH - (v / top) * plotH;
    ctx.strokeStyle = '#e4dccb';
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#7a7264';
    ctx.fillText(v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`, pad.left - 6, y);
  }

  const groupW = plotW / months.length;
  const barW = Math.min(22, (groupW - 16) / 2);
  months.forEach((m, i) => {
    const gx = pad.left + i * groupW + groupW / 2;
    const incomeH = (m.income / top) * plotH;
    const expenseH = (m.expense / top) * plotH;
    ctx.fillStyle = '#2e7d5b';
    roundBar(ctx, gx - barW - 2, pad.top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#b3402e';
    roundBar(ctx, gx + 2, pad.top + plotH - expenseH, barW, expenseH);
    ctx.fillStyle = '#26221a';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, gx, h - 20);
  });

  // Legend, drawn in the top-right corner of the plot.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2e7d5b';
  ctx.fillRect(w - 150, 2, 10, 10);
  ctx.fillStyle = '#26221a';
  ctx.fillText('Income', w - 136, 7);
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(w - 82, 2, 10, 10);
  ctx.fillStyle = '#26221a';
  ctx.fillText('Spending', w - 68, 7);
}

function niceStep(max) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const pick = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return pick * mag;
}

function roundBar(ctx, x, y, bw, bh) {
  if (bh <= 0) return;
  const r = Math.min(4, bw / 2, bh);
  ctx.beginPath();
  ctx.moveTo(x, y + bh);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.lineTo(x + bw - r, y);
  ctx.arcTo(x + bw, y, x + bw, y + r, r);
  ctx.lineTo(x + bw, y + bh);
  ctx.closePath();
  ctx.fill();
}
