import { svg } from './schematic.mjs';
import { solarStrings } from './solar-strings.mjs';

export function solarView(panel, summary, language, actions) {
  const $ = selector => panel.querySelector(selector);
  const t = solarStrings[language];
  const form = $('form');
  const light = $('#solar-irradiance'), initial = $('#solar-initial'), speed = $('#solar-speed'), load = $('#solar-load');
  const chart = $('#solar-history'), events = $('#solar-events');
  const decimal = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const reading = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
  const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 2 });
  const minutes = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const number = (value, unit) => Number.isFinite(value) ? `${reading.format(value)} ${unit}` : '—';
  const time = seconds => minutes.format(seconds / 60) + ' min';
  const text = (element, value) => { if (element.textContent !== value) element.textContent = value; };
  const outputs = new Map([...panel.querySelectorAll('[data-solar-reading]')].map(node => [node.dataset.solarReading, node]));
  let previousPanel, previousInitial, previousTimeline, previousRenderKey;
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.reportValidity()) actions.configure(light.valueAsNumber, initial.valueAsNumber / 100);
  });
  for (const button of panel.querySelectorAll('[data-solar-level]')) button.addEventListener('click', () => {
    light.value = button.dataset.solarLevel;
    actions.configure(light.valueAsNumber);
  });
  speed.addEventListener('change', () => actions.setSpeed(Number(speed.value)));
  load.addEventListener('change', () => actions.setLoad(load.checked));
  $('[data-solar-reset]').addEventListener('click', actions.reset);

  function drawHistory(run, finalSample) {
    if (!run || !finalSample) { chart.replaceChildren(); events.replaceChildren(); return; }
    const { samples, events: changes } = run;
    const sample = samples.at(-1);
    const key = JSON.stringify([sample?.seconds, sample?.soc, sample?.current, sample?.output, changes.length, changes.at(-1)]);
    if (run === previousTimeline && key === previousRenderKey) return;
    previousTimeline = run;
    previousRenderKey = key;
    chart.replaceChildren();
    const data = samples.at(-1)?.seconds === finalSample.seconds ? samples : [...samples, finalSample];
    const span = Math.max(60, finalSample.seconds);
    const x = seconds => 46 + 516 * seconds / span;
    const ySoc = soc => 88 - 67 * soc;
    const minimum = Math.min(-.16, ...data.map(({ current }) => Math.floor(current * 10) / 10));
    const yCurrent = current => 177 - (current - minimum) * 75 / (0.8 - minimum);
    chart.append(svg('path', { d: 'M46 20 V88 H562 M46 102 V177 H562', class: 'solar-axis' }));
    for (const [px, py, value, anchor = 'start'] of [[4, 13, 'SOC (%)'], [37, 23, '100', 'end'], [37, 89, '0', 'end'],
      [4, 101, 'I (A)'], [37, 107, decimal.format(0.8), 'end'], [37, yCurrent(0) + 4, '0', 'end'],
      [37, 178, decimal.format(minimum), 'end'], [46, 194, '0 min'], [562, 194, time(span), 'end']]) {
      chart.append(svg('text', { x: px, y: py, 'text-anchor': anchor, class: 'solar-chart-text' }, value));
    }
    chart.append(svg('path', { d: `M46 ${yCurrent(0)} H562`, class: 'solar-zero' }));
    for (const change of changes) chart.append(svg('path', { d: `M${x(change.seconds)} 20 V177`, class: 'solar-event-line' }));
    for (const [field, ordinate, css] of [['soc', ySoc, 'solar-soc-line'], ['current', yCurrent, 'solar-battery-line'], ['output', yCurrent, 'solar-output-line']]) {
      const points = data.map(point => `${x(point.seconds).toFixed(2)},${ordinate(point[field]).toFixed(2)}`);
      chart.append(svg('polyline', { points: points.join(' '), class: css }));
      chart.append(svg('circle', { cx: x(finalSample.seconds), cy: ordinate(finalSample[field]), r: 3, class: css }));
    }
    events.replaceChildren(...changes.slice(-8).map(change => {
      const item = document.createElement('li');
      item.textContent = `${time(change.seconds)} · ${t.events[change.kind]}`;
      return item;
    }));
  }

  return ({ active, circuit, result, run, simulation, solarSpeed }) => {
    panel.hidden = summary.hidden = !active;
    if (!active) { previousTimeline = null; return; }
    const source = circuit.components.find(item => item.type === 'solar-panel');
    const battery = circuit.components.find(item => item.type === 'rechargeable');
    const toggle = circuit.components.find(item => item.type === 'switch');
    const resistor = circuit.components.find(item => item.type === 'resistor');
    if (previousPanel !== source?.irradiance) {
      previousPanel = source?.irradiance;
      light.value = source?.irradiance ?? '';
    }
    if (previousInitial !== battery?.initialSoc) {
      previousInitial = battery?.initialSoc;
      initial.value = battery ? battery.initialSoc * 100 : '';
    }
    light.disabled = !source;
    initial.disabled = !battery || simulation !== 'ready';
    speed.value = solarSpeed;
    load.checked = toggle?.closed ?? false;
    load.disabled = !toggle;
    text($('#solar-load-label'), resistor ? `${t.load} ${number(resistor.ohms, 'Ω')}` : t.load);
    const solar = result?.solar;
    const stage = !solar ? 'invalid' : run?.exhausted && solar.batteryCurrent < 0 ? 'depleted'
      : solar.mode === 'limited' && solar.batteryCurrent < 0 ? 'assisted' : solar.mode;
    const soc = !solar ? '—' : solar.soc < 1 && percent.format(solar.soc) === percent.format(1)
      ? `<${percent.format(1)}` : percent.format(solar.soc);
    const status = summary.querySelector('[data-solar-status]');
    status.dataset.mode = stage;
    text(status, t.statuses[stage]);
    text(summary.querySelector('[data-solar-summary-soc]'), soc);
    if (solar) {
      for (const key of ['soc', 'outputCurrent', 'batteryCurrent', 'panelCurrent', 'voltage']) {
        panel.dataset[key] = solar[key];
      }
    } else {
      for (const key of ['soc', 'outputCurrent', 'batteryCurrent', 'panelCurrent', 'voltage']) delete panel.dataset[key];
    }
    for (const [key, output] of outputs) {
      if (key === 'soc') text(output, soc);
      else if (key === 'time') text(output, time(run?.state.seconds ?? 0));
      else text(output, number(solar?.[key], key.endsWith('Voltage') || key === 'voltage' ? 'V' : key.endsWith('Power') ? 'W' : 'A'));
    }
    drawHistory(run, solar && { seconds: run.state.seconds, soc: solar.soc, current: solar.batteryCurrent, output: solar.outputCurrent });
  };
}
