// Conductivity follows the netlist only. Geometry may neither join nor split a net.
import { endpoints } from './model.mjs';

export function netIndex(circuit) {
  const parent = new Map(endpoints(circuit).map(key => [key, key]));
  function root(key) {
    while (parent.get(key) !== key) {
      parent.set(key, parent.get(parent.get(key)));
      key = parent.get(key);
    }
    return key;
  }
  function join(a, b) {
    const left = root(a), right = root(b);
    if (left !== right) parent.set(right, left);
  }
  const grounds = circuit.components.filter(c => c.type === 'ground').map(c => c.id + ':g');
  for (const k of grounds) join(grounds[0], k);
  for (const {a,b} of circuit.wires) join(a,b);
  const groups = new Map(), byPin = new Map();
  for (const key of parent.keys()) {
    const id = root(key);
    if (!groups.has(id)) groups.set(id, { pins: [], wires: [], ground: false });
    const net = groups.get(id);
    net.pins.push(key);
    byPin.set(key, net);
  }
  for (const wire of circuit.wires) byPin.get(wire.a).wires.push(wire.id);
  if (grounds.length) byPin.get(grounds[0]).ground = true;
  let number = 0;
  for (const group of groups.values()) {
    const label = group.pins.find(k => circuit.netLabels?.[k]);
    group.name = label ? circuit.netLabels[label] : group.ground ? 'GND' : 'N' + (++number);
    group.anchor = group.pins.find(k => !k.startsWith('@')) ?? group.pins[0];
    group.labelKey = label;
  }
  return { nets: [...groups.values()], byPin };
}

const distance = (a,b) => Math.abs(a.x-b.x) + Math.abs(a.y-b.y);
const between = (x,a,b) => x >= Math.min(a,b) && x <= Math.max(a,b);
const stub = (p,d) => p.direction ? { x:p.x+p.direction.x*d, y:p.y+p.direction.y*d } : p;
const flat = (a,b) => a.y === b.y;
function simplify(points) {
  const result = [];
  for (const p of points) {
    const a = result.at(-2), b = result.at(-1);
    if (b && !distance(b,p)) continue;
    if (a && ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y))) {
      if (distance(a,p) < distance(a,b)+distance(b,p) - 1e-6) return null;
      result.pop();
    }
    result.push(p);
  }
  return result;
}

// Try alternate tracks only where the original path violates clearance.
// Reserving short links first keeps local pin-to-pin connections compact.
function* alternatives(a,b) {
  const depth = Math.min(13, distance(a,b)/3);
  const s = stub(a,depth), t = stub(b,depth);
  yield [a,s,{x:s.x,y:t.y},t,b];
  yield [a,s,{x:t.x,y:s.y},t,b];
  for (const delta of [12,24,40,62]) {
    for (const x of [s.x-delta,s.x+delta,t.x-delta,t.x+delta]) yield [a,s,{x,y:s.y},{x,y:t.y},t,b];
    for (const y of [s.y-delta,s.y+delta,t.y-delta,t.y+delta]) yield [a,s,{x:s.x,y},{x:t.x,y},t,b];
  }
}

function bounds(c) {
  const size = {timer555:[57,87], uno:[57,83], esp32:[57,83], opamp:[48,43], regulator:[46,35],
    'solar-charger':[52,40], npn:[34,37], pnp:[34,37], mosfet:[33,31], relay:[69,46],
    and:[43,36], or:[43,36], xor:[43,36], not:[43,36], nand:[43,36], nor:[43,36],
    ground:[20,15], switch:[24,15], changeover:[38,31]}[c.type] ?? [24,13];
  const [x,y] = c.rotation % 180 ? [size[1],size[0]] : size;
  return {x:c.x,y:c.y,rx:x,ry:y,owner:c};
}

const cache = new WeakMap();
export function planPaths(circuit, points, direct) {
  const signature = JSON.stringify([circuit.components.map(c=>[c.id,c.type,c.x,c.y,c.rotation]),
    circuit.junctions,circuit.wires,circuit.netLabels]);
  const previous = cache.get(circuit);
  if (previous?.signature === signature) return previous;
  const {byPin,nets} = netIndex(circuit);
  const paths = new Map(), reserved = [], conflicts = [];
  const obstacles = circuit.components.map(bounds);
  for (const [key,p] of points) obstacles.push({key,x:p.x,y:p.y,rx:6,ry:6,net:byPin.get(key)});
  const ordered = [...circuit.wires].sort((a,b) =>
    distance(points.get(a.a),points.get(a.b))-distance(points.get(b.a),points.get(b.b)));
  for (const wire of ordered) {
    const a = points.get(wire.a), b = points.get(wire.b), net = byPin.get(wire.a);
    let best, bestCost = Infinity, unresolved = false;
    function consider(line) {
      if (!line || line.length < 2) return false;
      let risk = 0, cost = 0, hard = false;
      for (let i=1; i<line.length; i++) {
        const p=line[i-1], q=line[i], h=flat(p,q);
        const x1=Math.min(p.x,q.x), x2=Math.max(p.x,q.x), y1=Math.min(p.y,q.y), y2=Math.max(p.y,q.y);
        cost += distance(p,q)+9;
        for (const o of obstacles) {
          if (o.net === net || o.x+o.rx<x1 || o.x-o.rx>x2 || o.y+o.ry<y1 || o.y-o.ry>y2) continue;
          if (o.owner && ((i===1 && o.owner===a.owner) || (i===line.length-1 && o.owner===b.owner))) continue;
          const hit = between(o.x,p.x,q.x) && between(o.y,p.y,q.y);
          if (hit) { risk+=1e7; hard=true; }
          else risk+=o.owner ? 17000 : 8500;
        }
        for (const s of reserved) {
          if (s.net === net) continue;
          if (h === s.h) {
            const overlap = h ? Math.min(x2,s.x2)-Math.max(x1,s.x1) : Math.min(y2,s.y2)-Math.max(y1,s.y1);
            const gap = Math.abs(h ? s.y1-p.y : s.x1-p.x);
            if (overlap > 0 && gap < 7) {
              if (gap < .01) {risk+=1e7; hard=true;}
              else risk+=8000;
            }
          } else if (x1 <= s.x2 && x2 >= s.x1 && y1 <= s.y2 && y2 >= s.y1) cost += 16;
        }
        if (cost+risk >= bestCost) return false;
      }
      if (cost+risk < bestCost) { bestCost=cost+risk; best=line; unresolved=hard; }
      return risk === 0;
    }
    const base = direct(a,b);
    if (!consider(base)) {
      for (const variant of alternatives(a,b)) consider(simplify(variant));
    }
    const path = best ?? base;
    if (unresolved) conflicts.push(wire.id);
    paths.set(wire.id,path);
    for (let i=1;i<path.length;i++) {
      const p=path[i-1], q=path[i];
      reserved.push({net,h:flat(p,q),x1:Math.min(p.x,q.x),x2:Math.max(p.x,q.x),y1:Math.min(p.y,q.y),y2:Math.max(p.y,q.y)});
    }
  }
  const result={paths,byPin,nets,conflicts,signature};
  cache.set(circuit,result);
  return result;
}
