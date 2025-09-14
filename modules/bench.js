// modules/bench.js - runs a sequence of tests and mutates box blur settings during the run
import { sleep } from '../utils.js';

export function initBench(state){ /* placeholder */ }

// run only current mode once (short)
export async function runModeOnce(state, appendLog, updateBenchLabel){
  updateBenchLabel('Running mode');
  appendLog(`Mode: ${state.renderer} / ${state.mode}`);
  if (state.renderer === 'webgl') {
    // if mode is particles ramp particle count
    if (state.mode === 'particles') {
      for (const v of [2000, 8000, 20000]) {
        if (state.cancelRequested) break;
        state.particlesTarget = v; appendLog(`ramp -> ${v}`); await sleep(1200);
        appendLog(`fps=${readFPS()}`);
      }
    } else if (state.mode === '3d') {
      // change objCount and observe
      for (const c of [1,2,3]) {
        if (state.cancelRequested) break;
        state.objCount = c; appendLog(`3D obj count -> ${c}`); await sleep(1200);
        appendLog(`fps=${readFPS()}`);
      }
    } else {
      await sleep(1000);
    }
  } else {
    // canvas/dom quick warm-ups
    state.particlesTarget = Math.min(20000, state.particlesTarget || 4000);
    await sleep(1100);
    appendLog(`fps=${readFPS()}`);
  }
  updateBenchLabel('Idle');
}

// run full test suite in sequence; mutates box blur settings during the run
export async function runAllOnce(state, appendLog, updateBenchLabel){
  appendLog('=== full test suite start ===');
  state.cancelRequested = false;

  // DOM quick
  updateBenchLabel('Batch: DOM');
  state.renderer = 'dom'; appendLog('Switching to DOM'); await sleep(300); await sleep(900);

  if (state.cancelRequested) return finish();

  // Canvas
  updateBenchLabel('Batch: Canvas2D'); state.renderer='canvas'; appendLog('Switching to Canvas'); await sleep(300);
  state.particlesTarget = Math.min(60000, state.particlesTarget||4000); await sleep(1200);
  appendLog(`fps=${readFPS()}`);

  if (state.cancelRequested) return finish();

  // WebGL Particles ramp
  updateBenchLabel('Batch: WebGL Particles'); state.renderer='webgl'; appendLog('Switching to WebGL'); await sleep(300);
  for (const v of [2000, 8000, 20000, 60000]) {
    if (state.cancelRequested) break;
    state.particlesTarget = v; appendLog(`particles -> ${v}`); await sleep(1200); appendLog(`fps=${readFPS()}`);
  }

  if (state.cancelRequested) return finish();

  // WebGL 3D sweep: test different object counts & subdiv
  updateBenchLabel('Batch: WebGL 3D'); state.mode='3d';
  for (const subdiv of [1,2,3]) {
    if (state.cancelRequested) break;
    state.objSubdiv = subdiv; appendLog(`3D subdiv -> ${subdiv}`);
    for (const c of [1,2,3]) {
      if (state.cancelRequested) break;
      state.objCount = c;
      appendLog(`3D count -> ${c}`); await sleep(1200);
      appendLog(`fps=${readFPS()}`);
    }
  }

  if (state.cancelRequested) return finish();

  // WebGL Box blur sweep - mutate boxSettings explicitly so previous UI tinkering doesn't persist
  updateBenchLabel('Batch: WebGL Box Blur sweep'); state.mode='particles';
  const radii = [4, 12, 20];
  const iters = [1,2,3];
  for (const r of radii){
    for (const it of iters){
      if (state.cancelRequested) break;
      // override box settings programmatically (this ensures bench always sets these)
      state.boxSettings.radius = r; state.boxSettings.iter = it; state.boxSettings.count = Math.min(3, state.boxSettings.count || 2);
      appendLog(`bench: box radius=${r} iter=${it}`);
      // call blur module hook if present to apply immediately
      if (state.modules.blur && state.modules.blur.onBoxSettingsChanged) state.modules.blur.onBoxSettingsChanged(state);
      await sleep(1000);
      appendLog(`fps=${readFPS()}`);
    }
    if (state.cancelRequested) break;
  }

  finish();

  function finish(){ updateBenchLabel('Batch done'); appendLog('=== done ==='); }
}

function readFPS(){
  const txt = document.getElementById('bench').textContent;
  const m = txt.match(/FPS:\s*(\d+)/);
  if (m) return parseInt(m[1],10);
  return '--';
}
