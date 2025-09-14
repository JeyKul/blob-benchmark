// modules/particles.js - particle system (DOM, Canvas2D, WebGL rendering)
import * as U from '../utils.js';

let particles = [];
let glBuffer = null;

export async function init(state){
  // ensure some particles
  if (particles.length === 0) {
    for (let i=0;i<Math.min(150, state.particlesTarget||100); i++) spawn(state);
  }
}

export function destroyForContext(state){
  if (glBuffer && state.gl) {
    try { state.gl.deleteBuffer(glBuffer); } catch(e){}
    glBuffer = null;
  }
}

// scale positions when canvas changes
export function onResize(state){
  if (!state._lastWH) { state._lastWH = {w: state.width, h: state.height}; return; }
  const sx = state.width / Math.max(1, state._lastWH.w), sy = state.height / Math.max(1, state._lastWH.h);
  for (const p of particles){ p.x *= sx; p.y *= sy; }
  state._lastWH = {w: state.width, h: state.height};
}

export function update(state, dt){
  const target = typeof state.particlesTarget === 'number' ? state.particlesTarget : parseInt(state.particlesTarget||0,10);
  if (particles.length < target) {
    const toAdd = Math.min(target - particles.length, Math.max(1, Math.ceil((target - particles.length) * 0.06)));
    for (let i=0;i<toAdd;i++) spawn(state);
  } else if (particles.length > target) {
    particles.splice(0, particles.length - target);
  }
  for (const p of particles){
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < -p.size) p.x += state.width + p.size;
    if (p.x > state.width + p.size) p.x -= state.width + p.size;
    if (p.y < -p.size) p.y += state.height + p.size;
    if (p.y > state.height + p.size) p.y -= state.height + p.size;
    p.hue = (p.hue + dt * 30) % 360;
  }
}

// DOM rendering (cheap, slow)
let domPool = [];
export function renderDOM(state){
  const container = document.getElementById('container');
  while (domPool.length < particles.length) {
    const el = document.createElement('div'); el.className = 'particle'; container.appendChild(el); domPool.push(el);
  }
  while (domPool.length > particles.length) { const el = domPool.pop(); el.remove(); }
  for (let i=0;i<particles.length;i++){
    const p = particles[i], el = domPool[i];
    el.style.width = `${p.size}px`; el.style.height = `${p.size}px`;
    el.style.transform = `translate3d(${p.x}px, ${p.y}px,0) translate(-50%,-50%)`;
    el.style.background = `radial-gradient(circle, hsl(${Math.round(p.hue)},80%,60%), transparent)`;
  }
}

// Canvas2D rendering
export function renderCanvas(state){
  const ctx = state.ctx; if (!ctx) return;
  ctx.clearRect(0,0,state.width,state.height);
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles){
    const r = Math.max(1, p.size*0.5);
    ctx.beginPath(); ctx.fillStyle = `hsla(${p.hue},80%,60%,0.22)`; ctx.shadowBlur = Math.max(6, r*0.9); ctx.shadowColor = `hsla(${p.hue},80%,60%,0.6)`;
    ctx.arc(p.x, p.y, r, 0, Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur = 0;
}

// WebGL rendering: points
export function renderGL(state){
  const gl = state.gl; if (!gl) return;
  if (!state._partProg) {
    const vs = `#version 300 es
      in vec2 a_pos; in float a_size; in vec3 a_col; uniform vec2 u_resolution; out vec3 v_col;
      void main(){ vec2 zeroToOne = a_pos / u_resolution; vec2 clip = zeroToOne*2.0 - 1.0; gl_Position = vec4(clip * vec2(1.0,-1.0), 0,1); gl_PointSize=a_size; v_col=a_col; }`;
    const fs = `#version 300 es
      precision mediump float; in vec3 v_col; out vec4 o; void main(){ float d=length(gl_PointCoord-vec2(0.5)); float a=smoothstep(0.5,0.45,d); o=vec4(v_col,a*0.9); }`;
    state._partProg = createProgram(gl, vs, fs);
  }
  const prog = state._partProg;
  gl.useProgram(prog);

  const count = particles.length;
  const floats = new Float32Array(count * 6);
  let idx = 0;
  for (const p of particles){
    floats[idx++] = p.x; floats[idx++] = p.y; floats[idx++] = Math.max(1, p.size*2);
    const rgb = U.hslToRgb(p.hue/360, 0.9, 0.5);
    floats[idx++] = rgb[0]; floats[idx++] = rgb[1]; floats[idx++] = rgb[2];
  }
  if (!glBuffer) glBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer); gl.bufferData(gl.ARRAY_BUFFER, floats, gl.DYNAMIC_DRAW);
  const stride = 6*4;
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  const aSize = gl.getAttribLocation(prog, 'a_size');
  const aCol = gl.getAttribLocation(prog, 'a_col');
  if (aPos>=0){ gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,stride,0); }
  if (aSize>=0){ gl.enableVertexAttribArray(aSize); gl.vertexAttribPointer(aSize,1,gl.FLOAT,false,stride,2*4); }
  if (aCol>=0){ gl.enableVertexAttribArray(aCol); gl.vertexAttribPointer(aCol,3,gl.FLOAT,false,stride,3*4); }
  const uRes = gl.getUniformLocation(prog,'u_resolution');
  gl.uniform2f(uRes, state.width, state.height);
  gl.viewport(0,0,state.canvas.width,state.canvas.height);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.drawArrays(gl.POINTS, 0, count);
  gl.disable(gl.BLEND);
}

// helpers
function spawn(state){
  const size = 2 + Math.random()*6;
  const angle = Math.random()*Math.PI*2;
  const speed = 10 + Math.random()*300;
  const p = { x: Math.random()*state.width, y: Math.random()*state.height, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, size, hue: Math.random()*360 };
  particles.push(p);
}

function createProgram(gl, vsS, fsS){
  const vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, vsS); gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(vs)); gl.deleteShader(vs); return null; }
  const fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, fsS); gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(fs)); gl.deleteShader(fs); return null; }
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
  return prog;
}
