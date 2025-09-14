// main.js - minimal bootstrap: wires UI + renderer + bench
import state from './state.js';
import { initUI } from './ui.js';
import {
    switchRenderer,
    setBlurAmount,
    setModelCount,
    setModelScale,
    resizeRenderer,
    getCurrentRendererType,
    disposeCurrentRenderer
} from "./rendererManager.js";
import { initBench } from './modules/bench.js';

async function boot(){
    // UI wiring sets state and calls switchRenderer when renderer changes (lazy)
    await initUI(state, onRendererChange);

    // default renderer startup (create canvas + start render loop)
    await onRendererChange(state.renderer);

    // init bench module (bench will be lazy in bench.js but we import to expose functions)
    initBench(state);
}

/**
 * Called when user switches renderer via UI
 */
async function onRendererChange(rendererType){
    // Pick canvas or container based on type
    const canvas = document.querySelector('#mainCanvas');
    const container = document.querySelector('#particleContainer');

    switch(rendererType){
        case 'webgl-blur':
        case 'webgl-3d':
        case 'canvas':
            switchRenderer(rendererType, { canvas });
            break;
        case 'dom':
            switchRenderer(rendererType, { container });
            break;
        default:
            console.warn('Unknown renderer type', rendererType);
    }
}

boot().catch(e => { console.error('boot error', e); });
