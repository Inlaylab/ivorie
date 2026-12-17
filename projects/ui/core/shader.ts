/** What a shader gets each frame. */
export interface IvShaderFrame {
  /** Seconds since the page opened. */
  time: number;
  /** The person asked for less motion: draw the resting state. */
  still: boolean;
  /** Sets a float or vec2 to vec4 uniform. */
  set: (name: string, ...value: number[]) => void;
}

export interface IvShader {
  /** Asks for a frame: call it when something the shader reads has changed. */
  redraw(): void;
  destroy(): void;
}

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

/**
 * Runs one fragment shader over a whole canvas. `frame` sets the uniforms; return true to get another frame.
 * `u_size` (canvas pixels) is always set. The helper owns the size, and draws nothing off screen, in a hidden tab
 * or, under reduced motion, more than once per request. Null when WebGL is missing or the shader does not link:
 * keep a CSS picture under the canvas. Browser only.
 */
export function ivShader(canvas: HTMLCanvasElement, fragment: string, frame: (f: IvShaderFrame) => boolean | void): IvShader | null {
  const doc = canvas.ownerDocument;
  const win = doc.defaultView!;
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 u_size;${fragment}`],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  // One triangle that covers the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const at = new Map<string, WebGLUniformLocation | null>();
  const set = (name: string, ...value: number[]) => {
    if (!at.has(name)) at.set(name, gl.getUniformLocation(program, name));
    gl[`uniform${value.length as 1 | 2 | 3 | 4}fv`](at.get(name)!, value);
  };
  const still = win.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let queued = 0;
  let gone = false;

  const draw = (now: number) => {
    queued = 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    set('u_size', canvas.width, canvas.height);
    const again = frame({ time: now / 1000, still: still.matches, set });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (again && !still.matches) redraw();
  };
  const redraw = () => {
    if (!queued && !gone && visible && !doc.hidden) queued = win.requestAnimationFrame(draw);
  };

  const seen = new win.IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    redraw();
  });
  const sized = new win.ResizeObserver(() => {
    // Soft light needs no retina pixels.
    const ratio = Math.min(win.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    redraw();
  });
  // shortcut: no restore after a lost context; the picture under the canvas shows instead.
  const lost = () => {
    canvas.hidden = true;
    destroy();
  };
  const destroy = () => {
    if (gone) return;
    gone = true;
    if (queued) win.cancelAnimationFrame(queued);
    seen.disconnect();
    sized.disconnect();
    doc.removeEventListener('visibilitychange', redraw);
    still.removeEventListener('change', redraw);
    canvas.removeEventListener('webglcontextlost', lost);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };

  doc.addEventListener('visibilitychange', redraw);
  still.addEventListener('change', redraw);
  canvas.addEventListener('webglcontextlost', lost);
  seen.observe(canvas);
  sized.observe(canvas);
  return { redraw, destroy };
}

/**
 * `ivShader` for a lit surface. The shader also gets `u_tone` and `u_tone2` (the canvas's text and border colors,
 * so classes and tokens set them) and `u_scale` (canvas pixels per CSS pixel). Give the canvas a 1ms color
 * transition, so a theme change draws it again. `lost` runs when the context goes. Browser only.
 */
export function ivLitShader(
  canvas: HTMLCanvasElement,
  fragment: string,
  frame: (f: IvShaderFrame) => boolean | void,
  lost: () => void,
): IvShader | null {
  const win = canvas.ownerDocument.defaultView!;
  const colors = new Map<string, number[]>();
  const rgb = (css: string) => colors.get(css) ?? colors.set(css, ivRgb(css, canvas.ownerDocument)).get(css)!;
  const shader = ivShader(canvas, `uniform vec3 u_tone;uniform vec3 u_tone2;uniform float u_scale;${fragment}`, (f) => {
    const style = win.getComputedStyle(canvas);
    f.set('u_scale', canvas.width / (canvas.clientWidth || 1));
    f.set('u_tone', ...rgb(style.color));
    f.set('u_tone2', ...rgb(style.borderTopColor));
    return frame(f);
  });
  if (!shader) return null;
  canvas.addEventListener('transitionend', shader.redraw);
  canvas.addEventListener('webglcontextlost', lost);
  return shader;
}

/**
 * Any CSS color (oklch, color-mix, …) as sRGB from 0 to 1, for a uniform. Browser only.
 * Pass a computed color, so `var()` is already resolved.
 */
export function ivRgb(color: string, doc: Document): [number, number, number] {
  const ctx = doc.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!ctx) return [0, 0, 0];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}
