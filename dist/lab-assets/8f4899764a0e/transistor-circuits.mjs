import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

export function buildTransistorExample(circuit, slug, { add, join, line }) {
  const part = (type, x, y, settings = {}) => {
    const id = add(type, x, y, settings.rotation ?? 0, settings.ohms ?? 1000);
    Object.assign(circuit.components.at(-1), settings);
    return id;
  };
  const resistor = (ohms, x, y, rotation = 90) => part('resistor', x, y, { ohms, rotation });
  const power = (volts, x, y, high, low) => {
    const id = part('battery', x, y, { volts, rotation: 90 });
    line(high, `${id}:p`);
    line(low, `${id}:n`);
  };
  const rails = (volts, x = 85, w = 735, y = 425) => {
    const high = join('vcc', x, 64), low = join('return', x, y);
    const ground = part('ground', w, y + 58);
    const earth = join('ground', w, y);
    line(low, earth, `${ground}:g`);
    if (volts) power(volts, x, Math.round((64 + y) / 2), high, low);
    return { high, low, earth };
  };
  const tapped = (id, x, y, rail) => {
    const tap = join(id, x, y);
    line(tap, rail);
    return tap;
  };
  const monitor = (ch1, ch2, reference, settings = {}) => {
    circuit.scope = { ...emptyScope(), ch1, ch2, reference, ch1Div: 2, ch2Div: 2, ...settings };
    circuit.meter = { ...emptyMeter(), red: ch2 ?? ch1, black: reference };
  };
  const collectorLoad = (q, rail, x, y, label, withLed = false) => {
    const rc = resistor(2200, x, 145);
    const feed = tapped(`feed-${label}`, x, 64, rail);
    const collector = join(`collector-${label}`, x, y);
    line(feed, `${rc}:a`);
    line(`${rc}:b`, collector, `${q}:c`);
    if (withLed) {
      const dx = label === 'q1' ? -66 : 66;
      const ledFeed = tapped(`led-feed-${label}`, x + dx, 64, feed);
      const rl = resistor(1000, x + dx, 131);
      const led = part('led', x + dx, 235, { rotation: 90 });
      const ledReturn = join(`led-return-${label}`, x + dx, 293);
      line(ledFeed, `${rl}:a`);
      line(`${rl}:b`, `${led}:a`);
      line(`${led}:k`, ledReturn, collector);
    }
    return collector;
  };
  const signal = (waveform, frequency, amplitude, offset, x, y, ground) => {
    const id = part('generator', x, y, { rotation: 90, signal: { waveform, frequency, amplitude, offset, duty: 50 } });
    line(`${id}:n`, ground);
    return `${id}:p`;
  };
  const dcProbe = (point, reference) => {
    circuit.probe = { p: point, n: reference };
    circuit.meter = { ...emptyMeter(), red: point, black: reference };
  };

  if (slug === 'bjt-astable' || slug === 'bjt-latch') {
    const astable = slug === 'bjt-astable';
    const { high, low, earth } = rails(5, 75, 735, 466);
    const q1 = part('npn', 290, 340), q2 = part('npn', 590, 340);
    const c1 = collectorLoad(q1, high, 318, 260, 'q1', true);
    const c2 = collectorLoad(q2, high, 618, 260, 'q2', true);
    const b1 = join('base-q1', 192, 340);
    const b2 = astable ? `${q2}:b` : join('base-q2', 502, 340);
    line(b1, `${q1}:b`);
    if (!astable) line(b2, `${q2}:b`);
    line(`${q1}:e`, tapped('emitter-q1', 318, 466, low));
    line(`${q2}:e`, tapped('emitter-q2', 618, 466, earth));
    const cross = (x, y, from, to, rotation = 0) => {
      const id = astable ? part('capacitor', x, y, { microfarads: 10, rotation }) : resistor(33000, x, y, rotation);
      line(from, `${id}:a`);
      line(`${id}:b`, to);
    };
    cross(428, 260, c1, b2);
    const returnRight = join('feedback-right', 721, 378), returnLeft = join('feedback-left', 192, 378);
    line(c2, returnRight);
    line(returnLeft, b1);
    cross(429, 378, returnRight, returnLeft, 180);
    if (astable) {
      for (const [n, x, base] of [[1, 192, b1], [2, 550, b2]]) {
        const bias = resistor(33000, x, 150);
        line(tapped(`bias-${n}`, x, 64, high), `${bias}:a`);
        line(`${bias}:b`, base);
      }
    }
    const reset = part('switch', 141, 399, { rotation: 90, closed: true });
    line(b1, `${reset}:a`);
    line(`${reset}:b`, tapped('reset-return', 141, 466, low));
    if (!astable) {
      const set = part('switch', 491, 410, { rotation: 90, closed: false });
      line(b2, `${set}:a`);
      line(`${set}:b`, tapped('set-return', 491, 466, low));
    }
    monitor(c1, c2, earth, { timeDiv: .2, level: 2.5 });
    return;
  }

  if (slug === 'bjt-common-emitter' || slug === 'bjt-emitter-follower') {
    const follower = slug === 'bjt-emitter-follower';
    const { high, low, earth } = rails(9, 178, 590);
    const q = part('npn', 367, 238);
    const source = signal('sine', 10, follower ? 1 : .2, follower ? 3.5 : 0, 70, 267, low);
    const base = join('base', 278, 238);
    const emitter = join('emitter', 395, 310);
    line(base, `${q}:b`);
    line(`${q}:e`, emitter);
    if (follower) {
      const series = resistor(1000, 173, 181, 0);
      const selector = part('changeover', 522, 308, { position: 'discharge' });
      const load = resistor(330, 594, 347);
      line(source, `${series}:a`);
      line(`${series}:b`, base, `${selector}:a`);
      line(emitter, `${selector}:b`);
      line(`${selector}:c`, `${load}:a`);
      line(`${load}:b`, earth);
      line(high, `${q}:c`);
      monitor(source, `${selector}:c`, earth, { timeDiv: .02, level: 3.5 });
    } else {
      const cin = part('capacitor', 170, 204, { microfarads: 10 });
      const top = resistor(47000, 271, 147);
      const bottom = resistor(10000, 269, 334);
      const rc = resistor(4700, 395, 123);
      const re = resistor(1000, 395, 365);
      line(source, `${cin}:a`);
      line(`${cin}:b`, base);
      line(tapped('bias-rail', 271, 64, high), `${top}:a`);
      line(`${top}:b`, base, `${bottom}:a`);
      line(`${bottom}:b`, low);
      line(tapped('collector-feed', 395, 64, high), `${rc}:a`);
      line(`${rc}:b`, `${q}:c`);
      line(emitter, `${re}:a`);
      line(`${re}:b`, earth);
      monitor(`${q}:c`, base, earth, { timeDiv: .02, level: 5, ch2Div: .5 });
    }
    return;
  }

  if (slug === 'bjt-constant-current' || slug === 'bjt-zener-regulator') {
    const zener = slug === 'bjt-zener-regulator';
    const { high, low, earth } = rails(9, 85, 565);
    const q = part('npn', 408, 229);
    const rb = resistor(zener ? 680 : 2200, 229, 128);
    const base = join('base', 229, 229);
    line(tapped('reference-feed', 229, 64, high), `${rb}:a`);
    line(`${rb}:b`, base, `${q}:b`);
    if (zener) {
      const dz = part('zener', 229, 329, { rotation: 270 });
      const load = resistor(470, 438, 357);
      line(base, `${dz}:k`);
      line(`${dz}:a`, low);
      line(tapped('pass-feed', 436, 64, high), `${q}:c`);
      line(`${q}:e`, `${load}:a`);
      line(`${load}:b`, earth);
      dcProbe(`${q}:e`, earth);
    } else {
      const first = part('diode', 229, 286, { rotation: 90 });
      const second = part('diode', 229, 387, { rotation: 90 });
      const re = resistor(150, 436, 356);
      const led = part('led', 436, 132, { rotation: 90 });
      const load = resistor(220, 526, 131);
      line(base, `${first}:a`);
      line(`${first}:k`, `${second}:a`);
      line(`${second}:k`, low);
      line(tapped('led-feed', 526, 64, high), `${load}:a`);
      line(`${load}:b`, `${led}:a`);
      line(`${led}:k`, `${q}:c`);
      line(`${q}:e`, `${re}:a`);
      line(`${re}:b`, earth);
      dcProbe(`${q}:e`, earth);
    }
    return;
  }

  if (slug === 'bjt-level-shifter' || slug === 'bjt-schmitt-trigger') {
    const shift = slug === 'bjt-level-shifter';
    const { high, low, earth } = rails(shift ? 3.3 : 5, 645, 580);
    const input = signal(shift ? 'square' : 'triangle', shift ? 5 : 2, 5, 2.5, 104, 295, low);
    const ri = resistor(shift ? 10000 : 2200, 202, 235, 0);
    const q1 = part('npn', 326, 235);
    const rc1 = resistor(4700, 354, 120);
    const c1 = join('collector-q1', 354, 179);
    line(input, `${ri}:a`);
    line(`${ri}:b`, `${q1}:b`);
    line(tapped('collector-feed', 354, 64, high), `${rc1}:a`);
    line(`${rc1}:b`, c1, `${q1}:c`);
    if (shift) {
      line(`${q1}:e`, earth);
      monitor(c1, input, earth, { timeDiv: .05, level: 1.65 });
      return;
    }
    const q2 = part('npn', 522, 233);
    const re = resistor(1000, 450, 365);
    const rc2 = resistor(6800, 550, 121);
    const rf = resistor(22000, 432, 167, 0);
    const rg = resistor(10000, 470, 352);
    const cap = part('capacitor', 324, 353, { rotation: 90, microfarads: 1 });
    const b2 = join('base-q2', 474, 233);
    const e = join('emitters', 450, 303);
    line(c1, `${rf}:a`);
    line(`${rf}:b`, b2, `${q2}:b`);
    line(b2, `${rg}:a`);
    line(`${rg}:b`, earth);
    line(b2, `${cap}:a`);
    line(`${cap}:b`, low);
    line(`${q1}:e`, e, `${q2}:e`);
    line(e, `${re}:a`);
    line(`${re}:b`, earth);
    line(high, `${rc2}:a`);
    line(`${rc2}:b`, `${q2}:c`);
    monitor(`${q2}:c`, input, earth, { timeDiv: .1, level: 2.92 });
    return;
  }

  const { high, low, earth } = rails(5, 70, 784, 540);
  const inputs = ['A', 'B'].map((name, i) => {
    const x = 140 + i * 113;
    const s = part('switch', x, 133, { rotation: 90, closed: false });
    const pull = resistor(10000, x, 416);
    const node = join(`input-${name}`, x, 232);
    line(tapped(`switch-feed-${name}`, x, 64, high), `${s}:a`);
    line(`${s}:b`, node, `${pull}:a`);
    line(`${pull}:b`, low);
    return node;
  });
  const makeTransistor = (x, y, input) => {
    const q = part('npn', x, y);
    const drive = resistor(10000, x - 115, y, 0);
    line(input, `${drive}:a`);
    line(`${drive}:b`, `${q}:b`);
    return q;
  };
  const not = makeTransistor(423, 215, inputs[0]);
  const nandA = makeTransistor(590, 225, inputs[0]), nandB = makeTransistor(590, 411, inputs[1]);
  const norA = makeTransistor(745, 230, inputs[0]), norB = makeTransistor(745, 433, inputs[1]);
  const output = (name, q, x) => {
    const load = resistor(2200, x, 118);
    const pin = join(name, x, 167);
    line(tapped(`feed-${name}`, x, 64, high), `${load}:a`);
    line(`${load}:b`, pin, `${q}:c`);
    return pin;
  };
  const notOut = output('NOT', not, 451), nandOut = output('NAND', nandA, 618), norOut = output('NOR', norA, 773);
  line(`${not}:e`, earth);
  line(`${nandA}:e`, `${nandB}:c`);
  line(`${nandB}:e`, earth);
  line(`${norA}:e`, earth);
  line(`${norB}:e`, earth);
  line(`${norB}:c`, norOut);
  monitor(nandOut, norOut, earth, { timeDiv: .1, level: 2.5 });
  circuit.probe = { p: notOut, n: earth };
}
