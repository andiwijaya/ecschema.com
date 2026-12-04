export const magneticTypes = ['inductor', 'relay'];
export const inductanceLimits = [.001, 10];
export const coilResistanceLimits = [1, 10000];
export const coilCurrentLimits = [.001, .5];
export const mosfet = { threshold: 3, onResistance: .1, currentLimit: 1 };
export const defaultCoil = () => ({ henries: 10, coilOhms: 120, pickup: .06, dropout: .025 });

const inRange = (value, [low, high]) => Number.isFinite(value) && value >= low && value <= high;
export const inductanceValid = value => inRange(value, inductanceLimits);
export const coilValid = ({ henries, coilOhms, pickup, dropout }) =>
  inductanceValid(henries) && inRange(coilOhms, coilResistanceLimits)
  && inRange(pickup, coilCurrentLimits) && inRange(dropout, coilCurrentLimits) && dropout < pickup;

export const channelOn = voltage => Number.isFinite(voltage) && voltage >= mosfet.threshold - 1e-12;

export function relayTransitions(relays, readings, positions) {
  return relays.filter(relay => {
    const current = Math.abs(readings.get(relay.id)?.current ?? NaN);
    return positions.get(relay.id) ? current <= relay.dropout : current >= relay.pickup;
  });
}
