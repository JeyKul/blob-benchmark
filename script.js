class ParticleSystem {
    constructor() {
        this.container = document.querySelector('.particle-container');
        this.slider = document.querySelector('#particleSlider');
        this.particleCountDisplay = document.querySelector('#particleCount');
        this.fpsCounter = document.querySelector('.fps-counter');
        this.particles = [];
        this.targetCount = 500;
        this.currentCount = 0;
        this.lastUpdate = performance.now();
        this.frameTimes = [];
        this.currentFPS = 60;

        this.init();
    }

    init() {
        this.createInitialParticles();
        this.setupEventListeners();
        this.animate();
    }

    createInitialParticles() {
        for (let i = 0; i < this.targetCount; i++) {
            this.addParticle();
        }
        this.currentCount = this.targetCount;
        this.updateDisplay();
    }

    addParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = 30 + Math.random() * 70;
        const hue = Math.random() * 360;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = `radial-gradient(circle, hsl(${hue}, 80%, 60%), transparent`;
        
        const p = {
            element: particle,
            x: Math.random() * 100,
            y: Math.random() * 100,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: size,
            hue: hue
        };
        
        this.container.appendChild(particle);
        this.particles.push(p);
        return p;
    }

    removeParticle() {
        if (this.particles.length === 0) return;
        const p = this.particles.pop();
        p.element.remove();
    }

    setupEventListeners() {
        this.slider.addEventListener('input', (e) => {
            this.targetCount = parseInt(e.target.value);
            this.particleCountDisplay.textContent = this.targetCount;
            this.adjustParticleCount();
        });
    }

    adjustParticleCount() {
        const difference = this.targetCount - this.particles.length;
        const changePerFrame = Math.ceil(Math.abs(difference) / 10) * Math.sign(difference);
        
        if (difference > 0) {
            for (let i = 0; i < changePerFrame && this.particles.length < this.targetCount; i++) {
                this.addParticle();
            }
        } else if (difference < 0) {
            for (let i = 0; i < -changePerFrame && this.particles.length > this.targetCount; i++) {
                this.removeParticle();
            }
        }
        
        this.currentCount = this.particles.length;
    }

    updateFPS() {
        const now = performance.now();
        this.frameTimes.push(now);
        
        // Remove frames older than 1 second
        while (this.frameTimes.length > 0 && now - this.frameTimes[0] > 1000) {
            this.frameTimes.shift();
        }
        
        this.currentFPS = this.frameTimes.length;
    }

    updateDisplay() {
        this.fpsCounter.textContent = `FPS: ${this.currentFPS} | Particles: ${this.currentCount}`;
    }

    updateParticles(deltaTime) {
        this.particles.forEach(p => {
            // Update position with wrapping
            p.x = (p.x + p.vx * deltaTime * 60 + 100) % 100;
            p.y = (p.y + p.vy * deltaTime * 60 + 100) % 100;
            
            // Update color
            p.hue = (p.hue + deltaTime * 10) % 360;
            p.element.style.background = `radial-gradient(circle, hsl(${p.hue}, 80%, 60%), transparent)`;
            
            // Update DOM
            p.element.style.left = `${p.x}%`;
            p.element.style.top = `${p.y}%`;
        });
    }

    animate() {
        const now = performance.now();
        const deltaTime = Math.min(now - this.lastUpdate, 100) / 1000;
        this.lastUpdate = now;
        
        this.updateFPS();
        this.adjustParticleCount();
        this.updateParticles(deltaTime);
        this.updateDisplay();
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when ready
document.addEventListener('DOMContentLoaded', () => new ParticleSystem());