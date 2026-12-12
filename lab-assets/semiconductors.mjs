import { endpoint } from './model.mjs';
import { mosfet } from './magnetic.mjs';

export const bjtTypes = ['npn', 'pnp'];
export const semiconductorTypes = ['diode', 'zener', 'led', ...bjtTypes, 'mosfet'];
export const diodeTest = { amps: 0.001, maxVolts: 3 };
export const forwardDrop = { diode: 0.7, led: 2 };
export const limits = { diode: 1, zener: .1, led: 0.03, npn: 0.2, pnp: 0.2, mosfet: mosfet.currentLimit };
export const zenerPowerLimit = .5;
const leakage = 1e-12;
const forwardTransport = 100 / 101;
const reverseTransport = 0.5;

// Each conducting junction has a knee and a small series resistance. BJT
// junction current is split between base current and transported current.
export function junctionModel(component) {
  const pin = key => endpoint(component.id, key);
  const junction = (a, b, knee, conductance, branches) => ({
    pa: pin(a), pb: pin(b), key: `${pin(a)}>${pin(b)}`, knee, conductance,
    branches: branches.map(([from, to, fraction]) => ({ pa: pin(from), pb: pin(to), fraction }))
  });
  const { type } = component;
  if (type === 'diode' && component.diodeModel) return [junction('a','k',component.diodeModel.kneeV,1/component.diodeModel.seriesOhm,[['a','k',1]])];
  if (type === 'diode' || type === 'led') return [junction('a', 'k', forwardDrop[type], 20, [['a', 'k', 1]])];
  if (type === 'zener') return [
    junction('a', 'k', forwardDrop.diode, 20, [['a', 'k', 1]]),
    junction('k', 'a', component.zenerVolts - .05, .1, [['k', 'a', 1]])
  ];
  if (type === 'mosfet') return [junction('s', 'd', forwardDrop.diode, 20, [['s', 'd', 1]])];

  const branches = (terminal, other, transport) => {
    const forward = [['b', terminal, 1 - transport], [other, terminal, transport]];
    return type === 'npn' ? forward : forward.map(([a, b, fraction]) => [b, a, fraction]);
  };
  return [
    junction(type === 'npn' ? 'b' : 'e', type === 'npn' ? 'e' : 'b', 0.7, 2, branches('e', 'c', forwardTransport)),
    junction(type === 'npn' ? 'b' : 'c', type === 'npn' ? 'c' : 'b', 0.5, 2, branches('c', 'e', reverseTransport))
  ];
}

export function junctionLine(junction, active) {
  return { slope: leakage + (active ? junction.conductance : 0), offset: active ? -junction.conductance * junction.knee : 0 };
}

export function junctionCurrent(junction, volts) {
  return leakage * volts + junction.conductance * Math.max(0, volts - junction.knee);
}
