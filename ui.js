// ui.js
export async function initUI(state, onRendererChange) {
    // Wait for DOM to be ready
    await new Promise(resolve => {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', resolve);
        } else {
            resolve();
        }
    });

    // Helper to bind slider + override input
    function setupSliderWithOverride(slider, valueDisplay, overrideInput, setter) {
        if (!slider) return;
        slider.addEventListener('input', () => {
            const val = parseFloat(slider.value);
            valueDisplay.textContent = val;
            setter(val);
        });

        if (overrideInput) {
            overrideInput.addEventListener('change', () => {
                const val = parseFloat(overrideInput.value);
                if (!isNaN(val)) {
                    valueDisplay.textContent = val;
                    setter(val);
                }
            });
        }
    }

    // Select all sliders and overrides
    const particleSlider = document.getElementById('particleSlider');
    const particleCountDisplay = document.getElementById('particleCount');
    const particleOverride = document.getElementById('particleOverride');

    const objCountSlider = document.getElementById('objCount');
    const objCountDisplay = document.getElementById('objCountVal');
    const objCountOverride = document.getElementById('objCountOverride');

    const objScaleSlider = document.getElementById('objScale');
    const objScaleDisplay = document.getElementById('objScaleVal');
    const objScaleOverride = document.getElementById('objScaleOverride');

    const boxBlurSlider = document.getElementById('boxBlur');
    const boxBlurDisplay = document.getElementById('boxBlurVal');
    const boxBlurOverride = document.getElementById('boxBlurOverride');

    // Connect sliders + overrides to renderer manager setters
    setupSliderWithOverride(particleSlider, particleCountDisplay, particleOverride, val => {
        if (state.currentRendererType === 'particles' || state.renderer === 'webgl') {
            state.setParticleCount?.(val);
        }
    });

    setupSliderWithOverride(objCountSlider, objCountDisplay, objCountOverride, val => {
        state.setModelCount?.(val);
    });

    setupSliderWithOverride(objScaleSlider, objScaleDisplay, objScaleOverride, val => {
        state.setModelScale?.(val);
    });

    setupSliderWithOverride(boxBlurSlider, boxBlurDisplay, boxBlurOverride, val => {
        state.setBlurAmount?.(val);
    });

    // Renderer select
    const rendererSelect = document.getElementById('rendererSelect');
    if (rendererSelect) {
        rendererSelect.addEventListener('change', () => {
            const value = rendererSelect.value;
            state.renderer = value;
            onRendererChange(value);
        });
    }

    // Background/mode select
    const modeSelect = document.getElementById('modeSelect');
    if (modeSelect) {
        modeSelect.addEventListener('change', () => {
            state.mode = modeSelect.value;
        });
    }

    // Wake lock toggle
    const wakeBtn = document.getElementById('wakeToggle');
    if (wakeBtn) {
        let wakeLock = null;
        wakeBtn.addEventListener('click', async () => {
            try {
                if (!wakeLock) {
                    wakeLock = await navigator.wakeLock.request('screen');
                    wakeBtn.textContent = 'Wake Lock On';
                } else {
                    await wakeLock.release();
                    wakeLock = null;
                    wakeBtn.textContent = 'Wake Lock';
                }
            } catch (err) {
                console.warn('Wake Lock failed', err);
            }
        });
    }

    // Bench buttons
    const runAll = document.getElementById('runAll');
    const runCurrent = document.getElementById('runCurrent');
    const stopBtn = document.getElementById('stopBtn');

    if (runAll) runAll.addEventListener('click', () => state.bench?.runAll());
    if (runCurrent) runCurrent.addEventListener('click', () => state.bench?.runCurrent());
    if (stopBtn) stopBtn.addEventListener('click', () => state.bench?.stop());
}
