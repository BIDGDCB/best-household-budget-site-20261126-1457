// Hearth & Ledger — small canvas charts, drawn by hand (no chart library).
// Every chart is drawn from the household's real figures and redrawn whenever
// the month or the data changes.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '12px system-ui, sans-serif';
  return { ctx, width, height };
}

function moneyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + 'k';
  return '$' + Math.round(n);
}

// Horizontal bars: one row per category, value + budget marker.
export function drawCategoryBars(canvas, rows) {
  const rowH = 30;
  const top = 8;
  const height = top + rows.length * rowH + 8;
  const { ctx, width } = setupCanvas(canvas, height);
  const labelW = 118;
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const barW = width - labelW - 112;

  rows.forEach((r, i) => {
    const y = top + i * rowH;
    ctx.fillStyle = '#1e2b23';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.name, labelW - 10, y + 9);
    // budget track
    ctx.fillStyle = '#eee5d2';
    ctx.beginPath();
    ctx.roundRect(labelW, y, (r.budget / max) * barW, 18, 5);
    ctx.fill();
    // spent bar
    ctx.fillStyle = r.spent > r.budget ? '#b3402e' : r.color;
    ctx.beginPath();
    ctx.roundRect(labelW, y, Math.max(2, (r.spent / max) * barW), 18, 5);
    ctx.fill();
    // value label
    ctx.fillStyle = '#55635a';
    ctx.textAlign = 'left';
    ctx.fillText(moneyShort(r.spent) + ' / ' + moneyShort(r.budget), labelW + (Math.max(r.spent, r.budget) / max) * barW + 8, y + 9);
  });
}

// Donut: share of spending per category.
export function drawDonut(canvas, slices) {
  const height = 240;
  const { ctx, width } = setupCanvas(canvas, height);
  const cx = 120;
  const cy = height / 2;
  const rOuter = 92;
  const rInner = 58;
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#1e2b23';
  ctx.textAlign = 'center';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('SPENT', cx, cy - 8);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(moneyShort(total), cx, cy + 14);
  // legend
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let ly = 26;
  for (const s of slices) {
    if (s.value <= 0) continue;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(232, ly - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e2b23';
    ctx.fillText(s.name + '  ' + Math.round((s.value / total) * 100) + '%', 244, ly);
    ly += 22;
    if (ly > height - 8) break;
  }
}

// Line chart: monthly income vs spending over the months given.
export function drawTrend(canvas, months) {
  const height = 220;
  const { ctx, width } = setupCanvas(canvas, height);
  const padL = 46;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1) * 1.08;

  const x = (i) => padL + (months.length === 1 ? plotW / 2 : (i / (months.length - 1)) * plotW);
  const y = (v) => padT + plotH - (v / max) * plotH;

  // gridlines
  ctx.strokeStyle = '#e3dac7';
  ctx.fillStyle = '#55635a';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const v = (max / 1.08 / 4) * g;
    const gy = y(v);
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(width - padR, gy);
    ctx.stroke();
    ctx.fillText(moneyShort(v), padL - 8, gy + 4);
  }
  // month labels
  ctx.textAlign = 'center';
  months.forEach((m, i) => ctx.fillText(m.label, x(i), height - 8));

  function line(key, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    months.forEach((m, i) => {
      if (i === 0) ctx.moveTo(x(i), y(m[key]));
      else ctx.lineTo(x(i), y(m[key]));
    });
    ctx.stroke();
    ctx.fillStyle = color;
    months.forEach((m, i) => {
      ctx.beginPath();
      ctx.arc(x(i), y(m[key]), 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.lineWidth = 1;
  }
  line('income', '#1f5138');
  line('spent', '#b3402e');

  // legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f5138';
  ctx.fillText('— Income', padL + 4, padT + 2);
  ctx.fillStyle = '#b3402e';
  ctx.fillText('— Spending', padL + 86, padT + 2);
}
