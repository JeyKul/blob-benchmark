// rendererManager.js
import { BlurBox } from "./modules/blurbox.js";
import { ThreeDRenderer } from "./modules/threed.js";
import { DomRenderer } from "./modules/dom.js";
import { CanvasRenderer } from "./modules/canvas.js";

let currentRenderer = null;
let currentType = null;

let sharedState = {
    blurAmount: 10,
    modelCount: 1,
    modelScale: 1
};

/**
 * Switches renderer type and starts it
 * @param {string} type - "webgl-blur", "webgl-3d", "dom", "canvas"
 * @param {object} options - {canvas, container}
 */
export function switchRenderer(type, options = {}) {
    // Dispose old renderer cleanly
    if (currentRenderer?.dispose) {
        currentRenderer.dispose();
    }

    // Pick new renderer
    switch (type) {
        case "webgl-blur":
            currentRenderer = new BlurBox(options.canvas);
            currentRenderer.setBlurAmount(sharedState.blurAmount);
            break;

        case "webgl-3d":
            currentRenderer = new ThreeDRenderer(options.canvas);
            currentRenderer.setModelCount(sharedState.modelCount);
            currentRenderer.setModelScale(sharedState.modelScale);
            break;

        case "dom":
            currentRenderer = new DomRenderer(options.container);
            break;

        case "canvas":
            currentRenderer = new CanvasRenderer(options.canvas);
            break;

        default:
            console.warn("Unknown renderer type:", type);
            return;
    }

    currentType = type;
    currentRenderer.start();
}

/**
 * Resize current renderer (canvas-based)
 */
export function resizeRenderer(width, height) {
    if (!currentRenderer) return;

    if (currentRenderer.resize) {
        currentRenderer.resize(width, height);
    }
}

/**
 * Universal setters
 */
export function setBlurAmount(value) {
    sharedState.blurAmount = value;
    if (currentType === "webgl-blur" && currentRenderer?.setBlurAmount) {
        currentRenderer.setBlurAmount(value);
    }
}

export function setModelCount(value) {
    sharedState.modelCount = value;
    if (currentType === "webgl-3d" && currentRenderer?.setModelCount) {
        currentRenderer.setModelCount(value);
    }
}

export function setModelScale(value) {
    sharedState.modelScale = value;
    if (currentType === "webgl-3d" && currentRenderer?.setModelScale) {
        currentRenderer.setModelScale(value);
    }
}

/**
 * Get current renderer type
 */
export function getCurrentRendererType() {
    return currentType;
}

/**
 * Get shared state values
 */
export function getState() {
    return { ...sharedState };
}

/**
 * Dispose current renderer entirely
 */
export function disposeCurrentRenderer() {
    if (currentRenderer?.dispose) {
        currentRenderer.dispose();
        currentRenderer = null;
        currentType = null;
    }
}
