// shared state
export default {
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: window.devicePixelRatio || 1,
  renderer: 'webgl',
  mode: 'particles',
  particlesTarget: 4000,
  objSubdiv: 2,
  objScale: 40,      // numeric scale override applied to model
  objCount: 1,       // number of 3D objects to draw
  boxes: [],         // array of {x,y,w,h}
  boxSettings: { count: 2, sizePct: 40, radius: 12, iter: 2 },
  canvas: null,
  gl: null,
  ctx: null,
  modules: {},      // hold loaded module references
  runningBench: false,
  cancelRequested: false,
  wakeLock: null,
  // perf
  _fpsHistory: [],
  _fpsHistoryMax: 60
};
