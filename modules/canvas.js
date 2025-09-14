// modules/canvas.js
export class CanvasRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.particles = [];
        this.particleCount = 100;
    }

    setParticleCount(count) {
        this.particleCount = count;
        this._initParticles();
    }

    _initParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                radius: 5 + Math.random() * 10
            });
        }
    }

    start() {
        const loop = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            for (const p of this.particles) {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = "rgba(255,255,255,0.7)";
                this.ctx.fill();
            }
            this._raf = requestAnimationFrame(loop);
        };
        this._initParticles();
        loop();
    }

    dispose() {
        cancelAnimationFrame(this._raf);
    }
}
