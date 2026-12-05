export const scopeLeads = ['ch1', 'ch2', 'reference'];
export const scopeChannels = ['ch1', 'ch2'];
export const timeDivisions = [.001, .002, .005, .01, .02, .05, .1, .2, .5, 1, 2];
export const voltDivisions = [.1, .2, .5, 1, 2, 5, 10];
export const triggerEdges = ['rising', 'falling'];
export const scopeColumns = 10;
const triggerPosition = .2;
const epsilon = 1e-9;

export const emptyScope = () => ({ ch1: null, ch2: null, reference: null, timeDiv: .02, ch1Div: 1, ch2Div: 1,
  trigger: 'ch1', level: 0, edge: 'rising', cursorA: .2, cursorB: .7 });

export function normalizeScope(scope, endpoints) {
  if (scope == null) return null;
  if (!scopeLeads.every(key => scope[key] === null || endpoints.has(scope[key]))) throw new Error('terminal');
  if (!timeDivisions.includes(scope.timeDiv) || !scopeChannels.every(key => voltDivisions.includes(scope[`${key}Div`]))
    || !scopeChannels.includes(scope.trigger) || !triggerEdges.includes(scope.edge) || !Number.isFinite(scope.level) || Math.abs(scope.level) > 36
    || ![scope.cursorA, scope.cursorB].every(value => Number.isFinite(value) && value >= 0 && value <= 1)) throw new Error('scope');
  return Object.fromEntries(Object.keys(emptyScope()).map(key => [key, scope[key]]));
}

function crossing(a, b, channel, level, rising) {
  const low = a[channel], high = b[channel];
  if (!Number.isFinite(low) || !Number.isFinite(high)) return null;
  const crosses = rising ? low < level && high >= level : low > level && high <= level;
  return crosses ? a.time + (b.time - a.time) * (level - low) / (high - low) : null;
}

export function scopeInputCrossings(points, level) {
  const values = { rising: null, falling: null };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (![a.ch2, b.ch2].every(Number.isFinite)) continue;
    for (const edge of triggerEdges) {
      if (crossing(a, b, 'ch1', level, edge === 'rising') === null) continue;
      const fraction = (level - a.ch1) / (b.ch1 - a.ch1);
      values[edge] = a.ch2 + fraction * (b.ch2 - a.ch2);
    }
  }
  return { ...values, width: values.rising === null || values.falling === null ? null : Math.abs(values.rising - values.falling) };
}

export function scopeWindow(samples, settings) {
  const recent = samples.at(-1)?.time ?? 0;
  const duration = settings.timeDiv * scopeColumns;
  const earliest = samples[0]?.time ?? recent;
  const latestTrigger = recent - duration * (1 - triggerPosition);
  const firstTrigger = Math.max(earliest + duration * triggerPosition, latestTrigger - duration);
  let trigger = null;
  if (settings.reference && settings[settings.trigger] && latestTrigger >= firstTrigger - epsilon) for (let i = samples.length - 1; i > 0; i--) {
    if (samples[i].time < firstTrigger - epsilon) break;
    if (samples[i - 1].time > latestTrigger + epsilon) continue;
    const found = crossing(samples[i - 1], samples[i], settings.trigger, settings.level, settings.edge === 'rising');
    if (found !== null && found >= firstTrigger - epsilon && found <= latestTrigger + epsilon) { trigger = found; break; }
  }
  const start = trigger === null ? Math.max(0, recent - duration) : trigger - duration * triggerPosition;
  const end = start + duration;
  const points = [];
  for (let i = samples.length - 1; i >= 0; i--) {
    const point = samples[i];
    if (point.time > end + epsilon) continue;
    if (point.time < start - epsilon) break;
    points.push(point);
  }
  return { start, end, trigger, points: points.reverse() };
}

export function scopeMeasurements(points, channel, pulse = false, extrema = false) {
  let min = Infinity, max = -Infinity;
  for (const point of points) {
    const value = point[channel];
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  const bounds = (min, max) => extrema ? { min, max } : {};
  const empty = { vpp: min === Infinity ? null : 0, period: null, frequency: null,
    ...bounds(null, null), ...(pulse ? { high: null, duty: null } : {}) };
  if (max - min < 1e-8) return min === Infinity ? empty : { ...empty, ...bounds(min, max) };
  const level = (min + max) / 2;
  let last = null, start = null, end = null, first = 0;
  let fall = null, width = null, cycleWidth = null;
  let riseExact = false, fallExact = false;
  for (let i = 1; i < points.length; i++) {
    if (points[i][channel] === null || points[i - 1][channel] === null) { last = fall = null; continue; }
    if (pulse && last !== null) {
      const trailing = crossing(points[i - 1], points[i], channel, level, false);
      if (trailing !== null && trailing > last + epsilon) {
        fall = trailing;
        width = fall - last;
        fallExact = points[i].time === points[i - 1].time;
      }
    }
    const event = crossing(points[i - 1], points[i], channel, level, true);
    if (event === null) continue;
    const exact = points[i].time === points[i - 1].time;
    if (last !== null && (i - first >= 16 || (pulse && riseExact && fallExact && exact)) && event - last > epsilon) {
      start = last; end = event;
      cycleWidth = fall !== null && fall < event ? fall - last : null;
    }
    last = event;
    fall = null;
    riseExact = exact;
    fallExact = false;
    first = i;
  }
  if (end === null) return { ...empty, vpp: pulse && width !== null ? max - min : null,
    ...(pulse && width !== null ? bounds(min, max) : {}), ...(pulse ? { high: width } : {}) };
  let cycleMin = level, cycleMax = level;
  for (const point of points) if (point.time >= start - epsilon && point.time <= end + epsilon && Number.isFinite(point[channel])) {
    cycleMin = Math.min(cycleMin, point[channel]);
    cycleMax = Math.max(cycleMax, point[channel]);
  }
  const period = end - start;
  return { vpp: cycleMax - cycleMin, period, frequency: 1 / period, ...bounds(cycleMin, cycleMax),
    ...(pulse ? { high: cycleWidth ?? width, duty: cycleWidth === null ? null : cycleWidth / period * 100 } : {}) };
}
