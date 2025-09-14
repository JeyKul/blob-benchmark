export class BlurBox {
    constructor(canvas) {
        this.canvas = canvas;
        this.gl = canvas.getContext("webgl2", { preserveDrawingBuffer: false });
        if (!this.gl) throw new Error("WebGL2 not supported!");

        this.blurAmount = 10.0;
        this._init();
    }

    _init() {
        const gl = this.gl;

        const vsSource = `#version 300 es
        layout(location = 0) in vec2 aPos;
        layout(location = 1) in vec2 aTexCoord;
        out vec2 vTexCoord;
        void main() {
            vTexCoord = aTexCoord;
            gl_Position = vec4(aPos, 0.0, 1.0);
        }`;

        const fsSource = `#version 300 es
        precision highp float;
        in vec2 vTexCoord;
        uniform sampler2D uTexture;
        uniform float uBlur;
        out vec4 fragColor;
        void main() {
            float radius = uBlur / 100.0;
            vec4 sum = vec4(0.0);
            for (int x = -4; x <= 4; x++) {
                for (int y = -4; y <= 4; y++) {
                    vec2 offset = vec2(float(x), float(y)) * radius / 512.0;
                    sum += texture(uTexture, vTexCoord + offset);
                }
            }
            fragColor = sum / 81.0;
        }`;

        this.program = this._createProgram(vsSource, fsSource);

        this.uBlur = gl.getUniformLocation(this.program, "uBlur");

        // Quad setup
        const vertices = new Float32Array([
            -1, -1, 0, 0,
             1, -1, 1, 0,
            -1,  1, 0, 1,
             1,  1, 1, 1
        ]);
        this.vao = gl.createVertexArray();
        const vbo = gl.createBuffer();

        gl.bindVertexArray(this.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

        gl.bindVertexArray(null);
    }

    _createProgram(vsSource, fsSource) {
        const gl = this.gl;
        const vs = this._compileShader(gl.VERTEX_SHADER, vsSource);
        const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSource);
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            console.error(gl.getProgramInfoLog(prog));
            throw new Error("Shader link failed");
        }
        return prog;
    }

    _compileShader(type, src) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(gl.getShaderInfoLog(shader));
            throw new Error("Shader compile failed");
        }
        return shader;
    }

    setBlurAmount(v) {
        this.blurAmount = v;
    }

    start() {
        const gl = this.gl;
        const loop = () => {
            this.render();
            this._raf = requestAnimationFrame(loop);
        };
        loop();
    }

    render() {
        const gl = this.gl;
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(this.program);
        gl.uniform1f(this.uBlur, this.blurAmount);

        gl.bindVertexArray(this.vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindVertexArray(null);
    }

    dispose() {
        cancelAnimationFrame(this._raf);
    }
}
