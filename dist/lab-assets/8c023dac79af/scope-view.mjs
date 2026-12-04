import { scopeChannels, scopeColumns, scopeInputCrossings, scopeLeads, scopeMeasurements, scopeWindow } from './scope.mjs';
import { svg } from './schematic.mjs';
import { scopeStrings, strings } from './strings.mjs';

function tracePath(points, key, x, y) {
  const commands = [];
  let bucket = null, connected = false;
  function flush() {
    if (!bucket) return;
    const kept = [...new Set([bucket.first, bucket.min, bucket.max, bucket.last])].sort((a, b) => a.order - b.order);
    for (const point of kept) {
      commands.push(`${connected ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
      connected = true;
    }
    bucket = null;
  }
  for (const [order, sample] of points.entries()) {
    const value = sample[key];
    if (!Number.isFinite(value)) { flush(); connected = false; continue; }
    const point = { order, x: x(sample.time), y: y(value) };
    const column = Math.floor(point.x);
    if (bucket?.column !== column) { flush(); bucket = { column, first: point, min: point, max: point, last: point }; }
    else {
      if (point.y < bucket.min.y) bucket.min = point;
      if (point.y > bucket.max.y) bucket.max = point;
      bucket.last = point;
    }
  }
  flush();
  return commands.join(' ');
}

function draw(board, capture, settings, number) {
  const width = board.clientWidth;
  const height = board.clientHeight;
  if (width <= 30 || height <= 20) return;
  const left = 15, top = 5, bottom = height - 15, right = width - 15;
  const middle = (top + bottom) / 2;
  const duration = capture.end - capture.start;
  const x = t => left + (t - capture.start) * (right - left) / duration;
  const y = (value, division) => middle - value * (bottom - top) / (8 * division);
  const labels = [];
  const grids = [];
  const line = (x1, x2, y1, y2, className, extra = {}) => svg('line', { x1, x2, y1, y2, class: className, ...extra });
  board.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const clip = svg('clipPath', { id: 'scope-view-clip' });
  clip.append(svg('rect', { x: left, y: top, width: right - left, height: bottom - top }));
  const defs = svg('defs');
  defs.append(clip);
  for (let i = 0; i <= scopeColumns; i++) {
    const time = capture.start + duration * i / scopeColumns;
    const column = x(time);
    grids.push(line(column, column, top, bottom, 'scope-grid'));
    if (i % 2 === 0) {
      const relative = time - (capture.trigger ?? capture.start);
      labels.push(svg('text', { x: column, y: bottom + 12, 'text-anchor': i === 0 ? 'start' : i === scopeColumns ? 'end' : 'middle' },
        number.format(Math.abs(relative) < 1e-9 ? 0 : relative * (duration < 1 ? 1000 : 1))));
    }
  }
  for (let i = 0; i <= 8; i++) {
    const row = top + (bottom - top) * i / 8;
    grids.push(line(left, right, row, row, i === 4 ? 'scope-zero' : 'scope-grid'));
  }
  if (capture.trigger !== null) {
    const at = x(capture.trigger);
    grids.push(line(at, at, top, bottom, 'scope-trigger-line', { 'data-trigger-time': capture.trigger }));
  }
  const signals = svg('g', { 'clip-path': 'url(#scope-view-clip)' });
  const lines = scopeChannels.map(key => svg('path', { class: `scope-trace ${key}`, 'data-channel': key, fill: 'none',
    d: tracePath(capture.points, key, x, value => y(value, settings[`${key}Div`])) }));
  signals.append(...lines);
  const cursors = ['A', 'B'].map(key => {
    const at = left + settings[`cursor${key}`] * (right - left);
    return line(at, at, top, bottom, `scope-cursor cursor-${key}`, { 'data-cursor': key });
  });
  board.replaceChildren(defs, ...grids, signals, ...cursors, ...labels);
}

export function scopeView(panel, strip, language, onSettings) {
  const t = scopeStrings[language];
  const local = strings[language];
  const workspace = panel.closest('[data-workspace]');
  const $ = selector => workspace.querySelector(selector);
  const board = $('#scope-plot');
  const status = $('#scope-status');
  const probes = strip.querySelector('#scope-probes');
  const toggle = strip.querySelector('[data-action=scope-toggle]');
  const fields = [...workspace.querySelectorAll('[data-scope-field]')];
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
  const volts = value => `${number.format(value)} V`;
  const time = value => value < 1 ? `${number.format(value * 1000)} ms` : `${number.format(value)} s`;
  const formatted = (value, fn) => Number.isFinite(value) ? fn(value) : '—';
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  let state = null, held = null, buffer = null;

  function render() {
    if (!state || panel.hidden) return;
    const { settings, samples, result, pulse, thresholds } = state;
    if (buffer !== samples) { held = null; buffer = samples; }
    let capture = scopeWindow(samples, settings);
    let mode = 'waiting';
    if (!settings.reference || !settings[settings.trigger]) mode = 'probeMissing';
    else if (result?.voltageBetween(settings[settings.trigger], settings.reference) == null) {
      mode = samples.length && result?.warnings.some(({ code }) => ['nonconvergent', 'overcurrent', 'zener-power', 'capacitor-conflict'].includes(code))
        ? 'fault' : 'undefined';
    }
    else if (capture.trigger !== null) { held = capture; mode = 'locked'; }
    else if (held && Math.abs(held.end - held.start - settings.timeDiv * scopeColumns) < 1e-8) { capture = held; mode = 'held'; }
    status.dataset.status = mode;
    setText(status, t[mode]);
    setText($('#scope-axis'), `${capture.trigger === null ? t.timeLabels : t.timeOrigin} (${capture.end - capture.start < 1 ? 'ms' : 's'})`);
    $('#scope-clipping').hidden = !scopeChannels.some(key => capture.points.some(point => Math.abs(point[key]) > settings[`${key}Div`] * 4));
    for (const key of scopeChannels) {
      const measurements = scopeMeasurements(capture.points, key, pulse, true);
      const vpp = formatted(measurements.vpp, volts);
      const frequency = formatted(measurements.frequency, value => `${number.format(value)} Hz`);
      setText($(`#scope-vpp-${key}`), vpp);
      setText($(`#scope-quick-vpp-${key}`), vpp === '—' ? vpp : `${vpp}pp`);
      setText($(`#scope-min-${key}`), formatted(measurements.min, volts));
      setText($(`#scope-max-${key}`), formatted(measurements.max, volts));
      setText($(`#scope-period-${key}`), formatted(measurements.period, time));
      setText($(`#scope-frequency-${key}`), frequency);
      setText($(`#scope-quick-frequency-${key}`), frequency);
      if (pulse) {
        setText($(`#scope-high-${key}`), formatted(measurements.high, time));
        setText($(`#scope-duty-${key}`), formatted(measurements.duty, value => `${number.format(value)}%`));
      }
      const note = !settings.reference || !settings[key] ? t.probeMissing
        : result?.voltageBetween(settings[key], settings.reference) == null ? t.undefined
          : measurements.period === null
            ? pulse && measurements.high !== null ? t.singlePulse
              : measurements.vpp === 0 && capture.points.length > 1 ? t.constant : t.insufficient
            : '';
      setText($(`#scope-note-${key}`), note);
    }
    if (thresholds) {
      const reading = scopeInputCrossings(capture.points, settings.level);
      setText($('#scope-input-rising'), formatted(reading.rising, volts));
      setText($('#scope-input-falling'), formatted(reading.falling, volts));
      setText($('#scope-hysteresis'), formatted(reading.width, volts));
    }
    const duration = capture.end - capture.start;
    for (const key of ['A', 'B']) {
      const cursor = $(`#scope-cursor${key}`);
      const seconds = settings[`cursor${key}`] * duration + capture.start - (capture.trigger ?? capture.start);
      cursor.setAttribute('aria-valuetext', `${seconds < 0 ? '−' : ''}${time(Math.abs(seconds))}`);
    }
    setText($('#scope-delta'), `Δt ${time(Math.abs(settings.cursorA - settings.cursorB) * duration)}`);
    draw(board, capture, settings, number);
  }

  for (const field of fields) {
    const key = field.dataset.scopeField;
    field.addEventListener(field.type === 'range' ? 'input' : 'change', () => {
      if (!field.reportValidity()) return;
      const value = ['edge', 'trigger'].includes(key) ? field.value : Number(field.value);
      onSettings(key, value, field.type === 'range');
    });
  }
  new ResizeObserver(render).observe(board);
  return (settings, samples, result, visible, pulse = false, thresholds = false) => {
    panel.hidden = probes.hidden = !visible;
    toggle.setAttribute('aria-expanded', String(visible));
    if (!visible || !settings) { state = null; return; }
    for (const key of scopeLeads) {
      setText(strip.querySelector(`#scope-pin-${key}`), settings[key] ?? local.unset);
      strip.querySelector(`[data-action=scope-remove-${key}]`).disabled = settings[key] === null;
    }
    for (const field of fields) {
      const value = String(settings[field.dataset.scopeField]);
      if (field.value !== value && (field.tagName === 'SELECT' || field !== document.activeElement)) field.value = value;
    }
    for (const metric of workspace.querySelectorAll('[data-pulse-metric]')) metric.hidden = !pulse;
    $('#scope-thresholds').hidden = !thresholds;
    state = { settings, samples, result, pulse, thresholds };
    render();
  };
}
