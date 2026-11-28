import { svg } from './schematic.mjs';

const axes = {
  voltage: { scale: 1, unit: 'V', minimumPeak: 12 },
  current: { scale: 1000, unit: 'mA', minimumPeak: 12 }
};

function plot(element, samples, id, key, format) {
  const width = element.clientWidth;
  if (!width) return;
  const { scale, minimumPeak } = axes[key];
  const points = samples.map(({ time, values, marker }) => ({ time: time / 1000, value: (values.get(id)?.[key] ?? NaN) * scale, marker }));
  let low = 0, high = minimumPeak;
  for (const { value } of points) if (Number.isFinite(value)) { low = Math.min(low, value); high = Math.max(high, value); }
  if (low < 0) low = -Math.max(minimumPeak, Math.ceil(-low));
  high = Math.ceil(high);
  const start = Math.floor(points[0]?.time ?? 0);
  const end = Math.max(start + 5, Math.ceil((points.at(-1)?.time ?? start) / 5) * 5);
  const left = 45, right = Math.max(left + 45, width - 14), top = 9, bottom = 99;
  const x = time => left + (time - start) * (right - left) / (end - start);
  const y = value => bottom - (value - low) * (bottom - top) / (high - low);
  element.setAttribute('viewBox', `0 0 ${width} 124`);
  const lines = [];
  for (const value of new Set([low, 0, high])) {
    const row = y(value);
    lines.push(svg('line', { x1: left, x2: right, y1: row, y2: row, class: value === 0 ? 'transient-zero' : 'transient-grid' }),
      svg('text', { x: left - 7, y: row + 4, 'text-anchor': 'end' }, format.format(value)));
  }
  const timeTicks = Array.from({ length: 6 }, (_, tick) => start + (end - start) * tick / 5);
  for (const time of timeTicks) {
    lines.push(svg('line', { x1: x(time), x2: x(time), y1: top, y2: bottom, class: 'transient-grid' }));
    lines.push(svg('text', { x: x(time), y: 117, 'text-anchor': 'middle' }, format.format(time)));
  }
  let connected = false, previousX = -Infinity;
  const path = [], markers = [];
  for (const [index, point] of points.entries()) {
    const px = x(point.time);
    if (point.marker) {
      const marker = svg('line', { x1: px, x2: px, y1: top, y2: bottom, class: 'transient-marker', 'data-event-time': point.time });
      marker.append(svg('title', {}, `${format.format(point.time)} s · ${point.marker}`));
      markers.push(marker);
    }
    if (!Number.isFinite(point.value)) { connected = false; continue; }
    const next = points[index + 1];
    if (connected && !point.marker && !next?.marker && next && px - previousX < 0.7) continue;
    path.push(`${connected ? 'L' : 'M'} ${px.toFixed(1)} ${y(point.value).toFixed(1)}`);
    connected = true;
    previousX = px;
  }
  const trace = svg('path', { d: path.join(' '), fill: 'none', class: `transient-series ${key}` });
  const last = points.at(-1);
  const dot = last && Number.isFinite(last.value) ? [svg('circle', { cx: x(last.time), cy: y(last.value), r: 3, class: `transient-point ${key}` })] : [];
  element.replaceChildren(...lines, ...markers, trace, ...dot);
}

export function transientChart(panel, language) {
  const query = selector => panel.querySelector(selector);
  const picker = query('#transient-capacitor');
  const choices = query('#transient-capacitor-control');
  const eventOutput = query('#transient-event');
  const graphs = Object.keys(axes).map(key => [key, query(`#transient-${key}`), query(`#transient-${key}-value`)]);
  const magnitude = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
  let last = null, ids = '';

  function chart() {
    if (!last || panel.hidden) return;
    const { run, result } = last;
    const part = result?.parts.get(picker.value);
    for (const [key, graph, value] of graphs) {
      const { scale, unit } = axes[key];
      const amount = part?.[key];
      value.textContent = Number.isFinite(amount) ? `${magnitude.format(amount * scale)} ${unit}` : '—';
      plot(graph, run.samples, picker.value, key, magnitude);
    }
    const marker = run.samples.findLast(sample => sample.marker);
    const text = marker ? `${magnitude.format(marker.time / 1000)} s · ${marker.marker}` : '';
    if (eventOutput.textContent !== text) eventOutput.textContent = text;
  }

  picker.addEventListener('change', chart);
  new ResizeObserver(chart).observe(graphs[0][1]);
  return (circuit, run, result) => {
    const capacitors = circuit.components.filter(item => item.type === 'capacitor').map(item => item.id);
    panel.hidden = !capacitors.length;
    if (panel.hidden) { last = null; return; }
    const signature = capacitors.join('|');
    if (ids !== signature) {
      const current = picker.value;
      picker.replaceChildren(...capacitors.map(id => new Option(id, id, false, id === current)));
      ids = signature;
    }
    choices.hidden = capacitors.length < 2;
    last = { run, result };
    chart();
  };
}
