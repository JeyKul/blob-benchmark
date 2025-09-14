// modules/dom.js
export class DomRenderer {
    constructor(container) {
        this.container = container;
        this.particles = [];
        this.particleCount = 100;
    }

    setParticleCount(count) {
        this.particleCount = count;
        this._initParticles();
    }

    _initParticles() {
        // clear old
        this.container.innerHTML = "";
        this.particles = [];

        for (let i = 0; i < this.particleCount; i++) {
            const div = document.createElement("div");
            div.className = "particle";
            div.style.width = `${5 + Math.random() * 15}px`;
            div.style.height = div.style.width;
            div.style.position = "absolute";
            div.style.left = `${Math.random() * 100}%`;
            div.style.top = `${Math.random() * 100}%`;
            div.style.background = "white";
            div.style.opacity = 0.7;
            div.style.borderRadius = "50%";
            this.container.appendChild(div);

            this.particles.push({
                element: div,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2
            });
        }
    }

    start() {
        const loop = () => {
            this.particles.forEach(p => {
                const el = p.element;
                let x = parseFloat(el.style.left);
                let y = parseFloat(el.style.top);

                x += p.vx;
                y += p.vy;

                if (x < 0 || x > 100) p.vx *= -1;
                if (y < 0 || y > 100) p.vy *= -1;

                el.style.left = `${x}%`;
                el.style.top = `${y}%`;
            });
            this._raf = requestAnimationFrame(loop);
        };
        loop();
    }

    dispose() {
        cancelAnimationFrame(this._raf);
        this.container.innerHTML = "";
    }
}
