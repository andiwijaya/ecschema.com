export const sketchLimit = 12000;
const instructionLimit = 2400;
const serialLimit = 4096;
const functions = new Map(Object.entries({
  pinMode: [2], digitalRead: [1], digitalWrite: [2], analogRead: [1], analogWrite: [2],
  millis: [0], delay: [1], 'Serial.begin': [1], 'Serial.print': [1], 'Serial.println': [0, 1],
  'Wire.begin':[0], 'Wire.beginTransmission':[1], 'Wire.write':[1], 'Wire.endTransmission':[0],
  'SPI.begin':[0], 'SPI.setDataMode':[1], 'SPI.setBitOrder':[1], 'SPI.transfer':[1]
}));
const constants = new Map(Object.entries({ HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, true: 1, false: 0 }));
for(let mode=0;mode<4;mode++)constants.set('SPI_MODE'+mode,mode);
constants.set('LSBFIRST',0);constants.set('MSBFIRST',1);
const types = new Set(['int', 'long', 'short', 'unsigned', 'bool', 'byte', 'float', 'double', 'void', 'uint8_t', 'uint16_t', 'uint32_t']);
const precedence = new Map([
  ['||', 1], ['&&', 2], ['==', 3], ['!=', 3], ['<', 4], ['>', 4], ['<=', 4], ['>=', 4],
  ['+', 5], ['-', 5], ['*', 6], ['/', 6], ['%', 6]
]);

export class SketchError extends Error {
  constructor(code, line = 1, detail = '') { super(detail || code); this.code = code; this.line = line; this.detail = detail; }
}

function tokenize(text) {
  if (typeof text !== 'string' || text.length > sketchLimit) throw new SketchError('size');
  const lexer = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\x00-\x1f]|\\["\\nrt])*"|(?:0[xX][\da-fA-F]+|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)[uUlL]*|[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)?|==|!=|<=|>=|&&|\|\||\+\+|--|[+\-*/%]=|[(){};,=<>+\-*/%!]/y;
  const tokens = [];
  let line = 1, index = 0;
  while (index < text.length) {
    lexer.lastIndex = index;
    const match = lexer.exec(text);
    if (!match) throw new SketchError('syntax', line, text[index]);
    const value = match[0];
    if (!/^\s|^\/\//.test(value) && !value.startsWith('/*')) tokens.push({ value, line });
    line += (value.match(/\n/g) ?? []).length;
    index = lexer.lastIndex;
  }
  return [...tokens, { value: '', line }];
}

export function compileSketch(source, pins) {
  const tokens = tokenize(source);
  const names = new Map([...constants, ...pins]);
  const definitions = new Map();
  const calls = [];
  let index = 0, depth = 0, code = [];
  const peek = () => tokens[index];
  const at = value => peek().value === value;
  const fail = (token = peek()) => { throw new SketchError('syntax', token.line, token.value); };
  const eat = value => at(value) && Boolean(tokens[index++]);
  const take = value => { if (!eat(value)) fail(); };
  const emit = (op, arg, line = peek().line) => code.push({ op, arg, line }) - 1;
  const jumpHere = instruction => { code[instruction].arg = code.length; };
  const nest = parse => {
    if (++depth > 64) throw new SketchError('size', peek().line);
    parse();
    depth--;
  };
  const identifier = () => {
    const token = peek();
    if (!/^[A-Za-z_]\w*$/.test(token.value) || types.has(token.value) || /^(if|else|return|while|for|const)$/.test(token.value)) fail();
    index++;
    return token;
  };
  const declarationType = () => {
    const fixed = eat('const');
    const { value, line } = peek();
    if (!types.has(value)) fail();
    index++;
    if (value === 'unsigned' && ['int', 'long', 'short'].includes(peek().value)) index++;
    return { fixed, value, line };
  };
  function call(token) {
    take('(');
    let count = 0;
    if (!at(')')) {
      do { nest(expression); count++; } while (eat(','));
    }
    take(')');
    calls.push({ ...token, count });
    emit('call', [token.value, count], token.line);
  }
  function primary() {
    const token = peek();
    if (eat('(')) { nest(expression); take(')'); return; }
    if (['!', '-', '+'].includes(token.value)) {
      index++;
      nest(primary);
      emit('unary', token.value, token.line);
      return;
    }
    if (/^(?:\d|\.\d)/.test(token.value)) {
      index++;
      const value = Number(token.value.replace(/[uUlL]+$/, ''));
      if (!Number.isFinite(value)) fail(token);
      emit('literal', value, token.line);
    } else if (token.value.startsWith('"')) {
      index++;
      emit('literal', JSON.parse(token.value), token.line);
    } else if (/^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?$/.test(token.value)) {
      index++;
      if (at('(')) call(token);
      else if (names.has(token.value)) emit('literal', names.get(token.value), token.line);
      else emit('read', token.value, token.line);
    } else fail();
  }
  function expression(minimum = 1) {
    primary();
    while ((precedence.get(peek().value) ?? 0) >= minimum) {
      const { value, line } = tokens[index++];
      if (value === '&&' || value === '||') {
        const skip = emit(value === '&&' ? 'and' : 'or', 0, line);
        expression(precedence.get(value) + 1);
        emit('bool', undefined, line);
        jumpHere(skip);
      } else {
        expression(precedence.get(value) + 1);
        emit('binary', value, line);
      }
    }
  }
  function initialize(type, token) {
    if (type.value === 'void' || names.has(token.value)) fail(token);
    if (eat('=')) expression();
    else if (type.fixed) fail();
    else emit('literal', 0, token.line);
    emit('declare', [token.value, type.fixed], token.line);
  }
  function action() {
    const token = peek(), operator = tokens[index + 1]?.value;
    if (/^[A-Za-z_]\w*$/.test(token.value) && ['=', '+=', '-=', '*=', '/=', '%=', '++', '--'].includes(operator)) {
      identifier();
      index++;
      if (operator !== '=') emit('read', token.value, token.line);
      if (operator === '++' || operator === '--') emit('literal', 1, token.line);
      else expression();
      if (operator !== '=') emit('binary', operator[0], token.line);
      emit('write', token.value, token.line);
    } else { expression(); emit('drop'); }
  }
  function statement() {
    if (eat('{')) {
      emit('enter');
      while (!eat('}')) nest(statement);
      emit('leave');
    } else if (eat('if')) {
      take('('); expression(); take(')');
      const otherwise = emit('unless', 0);
      nest(statement);
      if (eat('else')) {
        const end = emit('jump', 0);
        jumpHere(otherwise);
        nest(statement);
        jumpHere(end);
      } else jumpHere(otherwise);
    } else if (eat('while')) {
      const condition = code.length;
      take('('); expression(); take(')');
      const end = emit('unless', 0);
      nest(statement);
      emit('jump', condition);
      jumpHere(end);
    } else if (eat('return')) {
      if (at(';')) emit('literal', 0);
      else expression();
      take(';');
      emit('return');
    } else if (at('const') || types.has(peek().value)) {
      initialize(declarationType(), identifier());
      take(';');
    } else if (!eat(';')) { action(); take(';'); }
  }

  const globals = code;
  while (!at('')) {
    const type = declarationType();
    const token = identifier();
    if (!eat('(')) { initialize(type, token); take(';'); continue; }
    if (definitions.has(token.value) || functions.has(token.value) || names.has(token.value) || type.fixed) fail(token);
    const params = [];
    if (!at(')')) {
      do {
        const parameter = declarationType();
        const name = identifier();
        if (parameter.value === 'void' || names.has(name.value) || params.some(([key]) => key === name.value)) fail(name);
        params.push([name.value, parameter.fixed]);
      } while (eat(','));
    }
    take(')');
    code = [];
    if (!at('{')) fail();
    nest(statement);
    emit('literal', 0);
    emit('return');
    definitions.set(token.value, { params, code });
    code = globals;
  }
  for (const name of ['setup', 'loop']) {
    if (!definitions.has(name) || definitions.get(name).params.length) throw new SketchError('entry', 1, name);
  }
  for (const { value, line, count } of calls) {
    const args = functions.get(value) ?? (definitions.has(value) ? [definitions.get(value).params.length] : null);
    if (!args) throw new SketchError('unsupported', line, value);
    if (!args.includes(count)) throw new SketchError('arguments', line, value);
  }
  emit('literal', 0);
  emit('return');
  definitions.set('', { params: [], code: globals });
  return definitions;
}

export function initialSketchState() {
  return { globals: new Map(), frames: [], stack: [], phase: 0, serial: '', serialReady: false, wake: 0, pins: new Map(), fault: null,
    packets:[],busFree:{},wireReady:false,spiReady:false,spiMode:0,lsb:false };
}

// A bounded, transmit-only teaching peripheral. The I2C target acknowledges
// bytes and SPI loops MOSI back. No hardware or installed libraries are used.
function serialCall(state,name,arg,now,line){
  const invalid=()=>{throw new SketchError('arguments',line,name)};
  const byte=n=>Number.isInteger(n)&&n>=0&&n<=255;
  function send(protocol,rate,bytes,extra={}){
    if(!bytes.length)return;
    const time=Math.max(now/1000,state.busFree[protocol]??0);
    const bits=protocol==='uart'?11*bytes.length+2:protocol==='i2c'?9*(bytes.length+1)+4:8*bytes.length+3;
    state.busFree[protocol]=time+bits/rate;
    state.packets.push({time,protocol,rate,bytes,...extra});
    if(state.packets.length>48)state.packets.shift();
  }
  if(name==='Serial.begin'){
    if(!Number.isInteger(arg)||arg<1||arg>1e7)invalid();
    state.serialReady=true;state.baud=arg;
  }else if(name.startsWith('Serial.')){
    if(state.serialReady){
      const text=String(arg??'')+(name==='Serial.println'?'\n':'');
      state.serial=(state.serial+text).slice(-serialLimit);
      const data=new TextEncoder().encode(text.slice(0,serialLimit));
      for(let i=0;i<data.length;i+=64)send('uart',state.baud,[...data.slice(i,i+64)]);
    }
  }else if(name==='Wire.begin')state.wireReady=true;
  else if(name.startsWith('Wire.')){
    if(!state.wireReady)invalid();
    if(name==='Wire.beginTransmission'){
      if(!byte(arg)||arg>127)invalid();
      state.transfer={address:arg,data:[]};
    }else if(!state.transfer)invalid();
    else if(name==='Wire.write'){
      if(!byte(arg)||state.transfer.data.length>=32)invalid();
      state.transfer.data.push(arg);return 1;
    }else{
      if(!state.transfer.data.length)invalid();
      send('i2c',100000,state.transfer.data,{address:state.transfer.address});
      state.transfer=null;
    }
  }else if(name==='SPI.begin')state.spiReady=true;
  else if(name.startsWith('SPI.')){
    if(!state.spiReady)invalid();
    if(name==='SPI.setDataMode'){if(!byte(arg)||arg>3)invalid();state.spiMode=arg}
    else if(name==='SPI.setBitOrder'){if(![0,1].includes(arg))invalid();state.lsb=arg===0}
    else{
      if(!byte(arg))invalid();
      send('spi',1000000,[arg],{mode:state.spiMode,lsb:state.lsb});return arg;
    }
  }
  return 0;
}

const unary = { '+': value => +value, '-': value => -value, '!': value => Number(!value) };
const binary = {
  '+': (a, b) => Number(a) + Number(b), '-': (a, b) => a - b,
  '*': (a, b) => a * b, '/': (a, b) => Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b,
  '%': (a, b) => a % b, '==': (a, b) => Number(a === b), '!=': (a, b) => Number(a !== b),
  '<': (a, b) => Number(a < b), '<=': (a, b) => Number(a <= b), '>': (a, b) => Number(a > b), '>=': (a, b) => Number(a >= b)
};

function frame(name, definition, args) {
  return { name, ip: 0, scopes: [new Map(definition.params.map(([key, fixed], i) => [key, { value: args[i], fixed }]))] };
}

export function executeSketch(program, state, now, peripheral) {
  if (state.fault || now < state.wake) return;
  const { frames, stack, globals } = state;
  let instruction;
  try {
    for (let budget = instructionLimit; budget > 0; budget--) {
      if (!frames.length) {
        const name = ['', 'setup', 'loop'][state.phase];
        frames.push(frame(name, program.get(name), []));
      }
      const current = frames.at(-1);
      instruction = program.get(current.name).code[current.ip++];
      const { op, arg, line } = instruction;
      if (op === 'literal') stack.push(arg);
      else if (op === 'drop') stack.pop();
      else if (op === 'enter') current.scopes.push(new Map());
      else if (op === 'leave') current.scopes.pop();
      else if (op === 'declare') {
        const [name, fixed] = arg;
        const scope = current.name ? current.scopes.at(-1) : globals;
        if (scope.has(name)) throw new SketchError('variable', line, name);
        scope.set(name, { value: stack.pop(), fixed });
      } else if (op === 'read' || op === 'write') {
        const binding = current.scopes.findLast(scope => scope.has(arg))?.get(arg) ?? globals.get(arg);
        if (!binding || (op === 'write' && binding.fixed)) throw new SketchError('variable', line, arg);
        if (op === 'read') stack.push(binding.value);
        else binding.value = stack.pop();
      } else if (op === 'binary' || op === 'unary') {
        const b = stack.pop();
        const result = op === 'binary' ? binary[arg](stack.pop(), b) : unary[arg](b);
        if (!Number.isFinite(result)) throw new SketchError('number', line);
        stack.push(result);
      } else if (op === 'jump') current.ip = arg;
      else if (op === 'unless') { if (!stack.pop()) current.ip = arg; }
      else if (op === 'bool') stack.push(Number(Boolean(stack.pop())));
      else if (op === 'and' || op === 'or') {
        const value = Boolean(stack.pop());
        if (value === (op === 'or')) { stack.push(Number(value)); current.ip = arg; }
      } else if (op === 'call') {
        const [name, count] = arg;
        const args = stack.splice(stack.length - count, count);
        if (program.has(name)) {
          if (frames.length >= 32) throw new SketchError('budget', line);
          frames.push(frame(name, program.get(name), args));
        } else if (name === 'delay') {
          const ms = args[0];
          if (!Number.isFinite(ms) || ms < 0 || ms > 86400000) throw new SketchError('arguments', line, name);
          stack.push(0);
          state.wake = now + Math.max(1, Math.trunc(ms));
          return;
        } else if (name === 'millis') stack.push(Math.floor(now) >>> 0);
        else if (name.includes('.'))stack.push(serialCall(state,name,args[0],now,line));
        else stack.push(peripheral(name, args, line));
      } else if (op === 'return') {
        const value = stack.pop();
        frames.pop();
        if (frames.length) stack.push(value);
        else if (state.phase < 2) state.phase++;
        else { state.wake = now + 5; return; }
      }
    }
    throw new SketchError('budget', instruction?.line);
  } catch (error) {
    if (!(error instanceof SketchError)) throw error;
    state.fault = { code: error.code, line: error.line, detail: error.detail };
    state.pins.clear();
  }
}
