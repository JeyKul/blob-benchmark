// modules/threed.js
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.154.0/build/three.module.js";

export class ThreeDRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.modelCount = 1;
        this.modelScale = 1;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, canvas.width / canvas.height, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(canvas.width, canvas.height);

        this.models = [];
        this._initLights();
        this._initModels();
    }

    _initLights() {
        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(5, 10, 7.5);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0x404040));
    }

    _initModels() {
        const geometry = new THREE.TorusKnotGeometry(0.5, 0.2, 128, 32);
        const material = new THREE.MeshStandardMaterial({ color: 0xff00ff });

        for (let i = 0; i < this.modelCount; i++) {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set((i - 2) * 2, 0, 0);
            mesh.scale.setScalar(this.modelScale);
            this.scene.add(mesh);
            this.models.push(mesh);
        }
    }

    setModelCount(count) {
        this.modelCount = count;
        this._clearModels();
        this._initModels();
    }

    setModelScale(scale) {
        this.modelScale = scale;
        this.models.forEach(m => m.scale.setScalar(scale));
    }

    _clearModels() {
        this.models.forEach(m => this.scene.remove(m));
        this.models = [];
    }

    resize(width, height) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    start() {
        const animate = () => {
            this.models.forEach(m => m.rotation.y += 0.01);
            this.renderer.render(this.scene, this.camera);
            this._raf = requestAnimationFrame(animate);
        };
        animate();
    }

    dispose() {
        cancelAnimationFrame(this._raf);
        this._clearModels();
        this.renderer.dispose();
    }
}
