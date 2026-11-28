// Japan in Figures — chart builders.
// Each function takes plain data and returns an inline SVG string.
// No library, no canvas: the charts are part of the page and print cleanly.

export function fmtValue(v) {
  if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString('en-US');
  if (Number.isInteger(v)) return String(v);
  const s = v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  return s;
}

function niceStep(range, target) {
  const raw = range / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  if (norm <= 1) return mag;
  if (norm <= 2) return 2 * mag;
  if (norm <= 2.5) return 2.5 * mag;
  if (norm <= 5) return 5 * mag;
  return 10 * mag;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// A line chart of one or more series: [{ name, color, points: [[year, value], ...] }]
// opts: { unit, spark, fromYear } — spark draws a small axis-free version for
// cards; fromYear trims every series to points from that year on (the range
// toggle on indicator pages), always keeping at least the last two points.
export function lineChart(series, opts = {}) {
  if (opts.fromYear) {
    series = series.map((s) => {
      const kept = s.points.filter((p) => p[0] >= opts.fromYear);
      return { ...s, points: kept.length >= 2 ? kept : s.points.slice(-2) };
    });
  }
  const spark = !!opts.spark;
  const W = spark ? 300 : 720;
  const H = spark ? 84 : 330;
  const padL = spark ? 4 : 66;
  const padR = spark ? 4 : (series.length > 1 ? 118 : 56);
  const padT = spark ? 6 : 26;
  const padB = spark ? 4 : 30;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const s of series) for (const [x, y] of s.points) {
    if (x < xMin) xMin = x;
    if (x > xMax) xMax = x;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
  }
  const yRange = (yMax - yMin) || 1;
  const step = niceStep(yRange * 1.24, 4);
  const lo = Math.floor((yMin - yRange * 0.12) / step) * step;
  const hi = Math.ceil((yMax + yRange * 0.12) / step) * step;
  const X = (x) => padL + ((x - xMin) / ((xMax - xMin) || 1)) * iw;
  const Y = (y) => padT + (1 - (y - lo) / ((hi - lo) || 1)) * ih;

  let out = `<svg class="chart${spark ? ' chart-spark' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || 'Line chart')}">`;

  if (!spark) {
    for (let v = lo; v <= hi + step * 0.001; v += step) {
      const y = Y(v);
      out += `<line class="grid" x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + iw}" y2="${y.toFixed(1)}"/>`;
      out += `<text class="tick" x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${fmtValue(Math.round(v * 100) / 100)}</text>`;
    }
    const years = [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
    const labelYears = years.filter((y, i) => i === 0 || i === years.length - 1 || (y % 10 === 0));
    for (const yr of labelYears) {
      out += `<text class="tick" x="${X(yr).toFixed(1)}" y="${H - 8}" text-anchor="middle">${yr}</text>`;
    }
    if (opts.unit) out += `<text class="axis-title" x="${padL}" y="14">${esc(opts.unit)}</text>`;
  }

  for (const s of series) {
    const pts = s.points.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    out += `<polyline class="series-line" points="${pts}" stroke="${s.color}"/>`;
    for (const [x, y] of s.points) {
      out += `<circle class="series-dot" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${spark ? 2 : 3}" fill="${s.color}"/>`;
    }
    if (!spark) {
      const [lx, ly] = s.points[s.points.length - 1];
      if (series.length > 1) {
        out += `<text class="end-label" x="${(X(lx) + 9).toFixed(1)}" y="${(Y(ly) - 2).toFixed(1)}" fill="${s.color}">${esc(s.name)}</text>`;
        out += `<text class="end-value" x="${(X(lx) + 9).toFixed(1)}" y="${(Y(ly) + 13).toFixed(1)}">${fmtValue(ly)}</text>`;
      } else {
        out += `<text class="end-value" x="${(X(lx) + 9).toFixed(1)}" y="${(Y(ly) + 4).toFixed(1)}">${fmtValue(ly)}</text>`;
      }
    }
  }
  out += '</svg>';
  return out;
}

// Horizontal bars: [{ label, value, highlight }] with a unit for the axis note.
export function barChart(bars, opts = {}) {
  const rowH = 34;
  const labelW = opts.labelW || 168;
  const W = 720;
  const H = bars.length * rowH + 12;
  const max = Math.max(...bars.map((b) => b.value)) || 1;
  const barArea = W - labelW - 86;
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || 'Bar chart')}">`;
  bars.forEach((b, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(2, (b.value / max) * barArea);
    const fill = b.highlight ? (opts.accent || '#b03a26') : '#5a6a8a';
    out += `<text class="bar-label" x="${labelW - 10}" y="${y + 16}" text-anchor="end">${esc(b.label)}</text>`;
    out += `<rect class="bar" x="${labelW}" y="${y + 3}" width="${w.toFixed(1)}" height="17" fill="${fill}"/>`;
    out += `<text class="bar-value" x="${(labelW + w + 8).toFixed(1)}" y="${y + 16}">${fmtValue(b.value)}</text>`;
  });
  out += '</svg>';
  return out;
}

// Grouped vertical bars for two-way comparisons (PISA):
// groups: [{ label, a, b }], aName/bName name the two series.
export function groupedBars(groups, opts = {}) {
  const W = 720;
  const H = 320;
  const padL = 56, padR = 16, padT = 34, padB = 36;
  const iw = W - padL - padR;
  const ih = H - padT - padB;
  const max = Math.ceil(Math.max(...groups.flatMap((g) => [g.a, g.b])) * 1.12 / 50) * 50;
  const min = Math.floor(Math.min(...groups.flatMap((g) => [g.a, g.b])) * 0.55 / 50) * 50;
  const Y = (v) => padT + (1 - (v - min) / (max - min)) * ih;
  const groupW = iw / groups.length;
  const barW = Math.min(64, groupW * 0.3);
  const colorA = opts.colorA || '#5b4a8a';
  const colorB = '#9aa3b5';
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || 'Grouped bar chart')}">`;
  for (let v = min; v <= max; v += 50) {
    out += `<line class="grid" x1="${padL}" y1="${Y(v)}" x2="${padL + iw}" y2="${Y(v)}"/>`;
    out += `<text class="tick" x="${padL - 8}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`;
  }
  out += `<rect x="${padL}" y="6" width="12" height="12" fill="${colorA}"/><text class="legend" x="${padL + 18}" y="16">${esc(opts.aName || 'A')}</text>`;
  const lw = padL + 18 + (opts.aName || 'A').length * 7.4 + 22;
  out += `<rect x="${lw}" y="6" width="12" height="12" fill="${colorB}"/><text class="legend" x="${lw + 18}" y="16">${esc(opts.bName || 'B')}</text>`;
  groups.forEach((g, i) => {
    const cx = padL + groupW * i + groupW / 2;
    out += `<rect class="bar" x="${(cx - barW - 3).toFixed(1)}" y="${Y(g.a)}" width="${barW}" height="${(Y(min) - Y(g.a)).toFixed(1)}" fill="${colorA}"/>`;
    out += `<rect class="bar" x="${(cx + 3).toFixed(1)}" y="${Y(g.b)}" width="${barW}" height="${(Y(min) - Y(g.b)).toFixed(1)}" fill="${colorB}"/>`;
    out += `<text class="bar-value-c" x="${(cx - barW / 2 - 3).toFixed(1)}" y="${Y(g.a) - 5}" text-anchor="middle">${g.a}</text>`;
    out += `<text class="bar-value-c" x="${(cx + barW / 2 + 3).toFixed(1)}" y="${Y(g.b) - 5}" text-anchor="middle">${g.b}</text>`;
    out += `<text class="group-label" x="${cx}" y="${H - 12}" text-anchor="middle">${esc(g.label)}</text>`;
  });
  out += '</svg>';
  return out;
}

// Dispatch on the indicator's chart spec.
export function chartFor(ind) {
  const c = ind.chart;
  if (c.type === 'line') return lineChart(c.series, { unit: ind.unit, aria: `${ind.name} over time` });
  if (c.type === 'bars') return barChart(c.bars, { accent: domainAccent(ind), aria: ind.name });
  if (c.type === 'grouped') return groupedBars(c.groups, { aName: c.aName, bName: c.bName, aria: ind.name });
  return '';
}

export function sparkFor(ind) {
  const c = ind.chart;
  if (c.type !== 'line') return '';
  return lineChart(c.series, { spark: true, aria: `${ind.name} trend` });
}

import { DOMAINS } from './data.js';
export function domainAccent(ind) {
  const d = DOMAINS.find((x) => x.id === ind.domain);
  return d ? d.accent : '#b03a26';
}
