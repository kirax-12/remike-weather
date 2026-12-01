/**
 * Grafik garis suhu per jam, digambar manual sebagai SVG.
 * Tanpa library — cukup polyline + titik + label.
 */

/**
 * @param {Array<{time: string, value: number}>} points 24 titik hari ini
 * @param {number} currentHour jam saat ini di lokasi (0–23), -1 bila bukan hari ini
 * @returns {string} markup SVG
 */
export function hourlyChartSvg(points, currentHour = -1) {
  const W = 720;
  const H = 190;
  const PAD_X = 26;
  const PAD_TOP = 26;
  const PAD_BOTTOM = 34;

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const lo = min - span * 0.25;
  const hi = max + span * 0.25;

  const x = (i) => PAD_X + (i / (points.length - 1)) * (W - PAD_X * 2);
  const y = (v) => PAD_TOP + (1 - (v - lo) / (hi - lo)) * (H - PAD_TOP - PAD_BOTTOM);

  const line = points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${PAD_X},${H - PAD_BOTTOM} ${line} ${W - PAD_X},${H - PAD_BOTTOM}`;

  let dots = '';
  let labels = '';
  points.forEach((p, i) => {
    const isNow = i === currentHour;
    if (i % 3 === 0 || isNow) {
      dots += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="${isNow ? 4.5 : 3}" class="${isNow ? 'dot-now' : 'dot'}"/>`;
      labels += `<text x="${x(i).toFixed(1)}" y="${(y(p.value) - 10).toFixed(1)}" class="temp-label" text-anchor="middle">${Math.round(p.value)}°</text>`;
      labels += `<text x="${x(i).toFixed(1)}" y="${H - 12}" class="hour-label" text-anchor="middle">${String(i).padStart(2, '0')}.00</text>`;
    }
  });

  const nowLine =
    currentHour >= 0
      ? `<line x1="${x(currentHour).toFixed(1)}" y1="${PAD_TOP - 8}" x2="${x(currentHour).toFixed(1)}" y2="${H - PAD_BOTTOM}" class="now-line"/>`
      : '';

  return `
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik suhu per jam hari ini, terendah ${Math.round(min)} derajat, tertinggi ${Math.round(max)} derajat" class="hourly-chart">
    <polygon points="${area}" class="area"/>
    ${nowLine}
    <polyline points="${line}" class="line"/>
    ${dots}
    ${labels}
  </svg>`;
}
