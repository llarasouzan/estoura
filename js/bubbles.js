// Bolhas em WebGL 2: saem do gargalo e cada uma vira um pedacinho da foto.
export const FORM_SECONDS = 3.9;
const COLS = 170;

const VERT = `#version 300 es
in vec2 a_uv; in vec3 a_col; in vec3 a_seed;
uniform float u_t, u_cell, u_dpr; uniform vec2 u_res, u_mouth; uniform vec4 u_rect;
out vec3 v_col; out float v_m, v_a;
void main() {
  float t = max(0., u_t - a_seed.x * .8);
  float ang = (a_seed.y - .5) * 1.5;
  float k = (1. - exp(-2.1 * t)) / 2.1;
  vec2 free = u_mouth + vec2(sin(ang), -cos(ang)) * u_res.y * (.5 + 1.25 * a_seed.z) * k + vec2(0., .13 * u_res.y * t * t);
  free += vec2(sin(t * 3. + a_seed.y * 40.), cos(t * 2.6 + a_seed.z * 40.)) * 14. * u_dpr * min(t, 1.);
  float m = clamp((u_t - 1.2 - a_seed.x * .8 - (1. - a_uv.y) * .5) / 1.35, 0., 1.);
  m = m * m * m * (m * (m * 6. - 15.) + 10.);
  vec2 p = mix(free, u_rect.xy + a_uv * u_rect.zw, m);
  gl_Position = vec4(p / u_res * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = mix((2. + 9. * pow(a_seed.z, 5.)) * u_dpr, u_cell * 1.45, m);
  v_col = a_col; v_m = m; v_a = step(.0001, t);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 v_col; in float v_m, v_a; out vec4 o;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  if (r > 1. || v_a < .5) discard;
  vec3 gold = mix(vec3(1., .80, .42), vec3(1., .97, .86), smoothstep(.35, .95, r));
  float a = mix(.55 + .45 * smoothstep(.3, .9, r), 1., v_m) * smoothstep(1., .8, r);
  o = vec4(mix(gold, v_col, v_m * v_m) * a, a);
}`;

export class Bubbles {
  constructor(canvas, img) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('sem WebGL 2');
    const prog = this.prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.u = (n) => gl.getUniformLocation(prog, n);

    const rows = Math.round((COLS * img.naturalHeight) / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = COLS;
    c.height = rows;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, COLS, rows);
    const px = g.getImageData(0, 0, COLS, rows).data;
    this.count = COLS * rows;
    const data = new Float32Array(this.count * 8);
    for (let i = 0; i < this.count; i++) {
      data.set([((i % COLS) + 0.5) / COLS, (Math.floor(i / COLS) + 0.5) / rows,
        px[i * 4] / 255, px[i * 4 + 1] / 255, px[i * 4 + 2] / 255, Math.random(), Math.random(), Math.random()], i * 8);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [['a_uv', 2, 0], ['a_col', 3, 8], ['a_seed', 3, 20]].forEach(([name, size, offset]) => {
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 32, offset);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** mouth e rect em pixels da página. */
  draw(t, mouth, rect) {
    const { gl, canvas } = this;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(innerWidth * dpr);
    const h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(this.u('u_t'), t);
    gl.uniform1f(this.u('u_dpr'), dpr);
    gl.uniform1f(this.u('u_cell'), (rect.width / COLS) * dpr);
    gl.uniform2f(this.u('u_res'), w, h);
    gl.uniform2f(this.u('u_mouth'), mouth.x * dpr, mouth.y * dpr);
    gl.uniform4f(this.u('u_rect'), rect.left * dpr, rect.top * dpr, rect.width * dpr, rect.height * dpr);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }

  clear() { this.gl.clear(this.gl.COLOR_BUFFER_BIT); }
}
