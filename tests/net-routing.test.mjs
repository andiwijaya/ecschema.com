import test from 'node:test';
import assert from 'node:assert/strict';
import { templateCircuit, templates } from '../lab-assets/templates.mjs';
import { wirePaths, layout } from '../lab-assets/schematic.mjs';
import { exportCircuit, importCircuit, erase } from '../lab-assets/model.mjs';
import { solve } from '../lab-assets/solver.mjs';

function inspect(c, tag) {
  const pins = layout(c);
  const {paths, byPin, conflicts} = wirePaths(c,pins);
  assert.deepEqual(conflicts, [], tag);
  const segments = [];
  for (const wire of c.wires) {
    const line = paths.get(wire.id), net = byPin.get(wire.a);
    assert.equal(net,byPin.get(wire.b));
    for (const [k,p] of [[wire.a,line[0]],[wire.b,line.at(-1)]]) {
      assert.equal(p.x,pins.get(k).x,tag);
      assert.equal(p.y,pins.get(k).y,tag);
    }
    for(let i=1;i<line.length;i++){
      const a=line[i-1], b=line[i], h=a.y===b.y, axis=h?'x':'y', cross=h?'y':'x';
      assert.equal(a[cross],b[cross],tag);
      const pos=a[cross], lo=Math.min(a[axis],b[axis]), hi=Math.max(a[axis],b[axis]);
      for (const s of segments) if(s.net!==net && s.h===h && s.pos===pos)
        assert.ok(Math.min(s.hi,hi)<=Math.max(s.lo,lo),tag+' overlapping paths');
      for (const [id,pin] of pins) if (byPin.get(id)!==net && pin[cross]===pos)
        assert.ok(pin[axis]<lo || pin[axis]>hi,tag+' crosses '+id);
      segments.push({net,h,pos,lo,hi});
    }
  }
}

test('electrical topology survives placement, rotation, undo and JSON in both catalogs', () => {
  for(const {slug} of templates) for (const lang of ['id','en']) {
    const c=templateCircuit(slug,lang), before=exportCircuit(c);
    inspect(c,slug);
    const first=c.components[0];
    first.x-=23; inspect(c,slug+' move');
    first.x+=23;first.rotation=(first.rotation+90)%360;inspect(c,slug+' rotate');
    first.rotation=(first.rotation+270)%360;
    assert.equal(exportCircuit(c),before);
    inspect(importCircuit(before),slug+' reload');
  }
});

test('net labels are annotations, grounds are shared and probe marks survive round trips', () => {
  const c=templateCircuit('ohms-law','id');
  c.netLabels={'R1:a':'Supply'};c.testPoints={'R1:b':'TP2'};
  const restored=importCircuit(exportCircuit(c)), {byPin}=wirePaths(restored);
  assert.equal(byPin.get('B1:p').name,'Supply');
  assert.equal(byPin.get('R1:b').ground,true);
  assert.equal(restored.testPoints['R1:b'],'TP2');
  assert.equal(solve(restored).parts.get('R1').voltage,12);
  assert.throws(()=>exportCircuit({...c,testPoints:{'X1:y':'TP3'}}),/terminal/);
  assert.throws(()=>exportCircuit({...c,netLabels:{'R1:a':'<label>'}}),/terminal/);
  erase(restored,'component','R1');
  assert.deepEqual(restored.testPoints,{});assert.deepEqual(restored.netLabels,{});
});

test('crossing independent nets does not create electrical contact', () => {
  const c=templateCircuit('bjt-discrete-logic');
  const {byPin}=wirePaths(c);
  assert.notEqual(byPin.get('Q4:e'),byPin.get('Q5:c'));
  const r=solve(c);
  assert.ok(Math.abs(r.voltageBetween('Q4:e','Q5:c') + 5)<.001);
  const led=templateCircuit('bjt-constant-current'), result=solve(led);
  assert.ok(Math.abs(result.parts.get('LED1').current-.00461)<.00001);
  assert.ok(Math.abs(result.parts.get('LED1').voltage-2)<.001);
});
