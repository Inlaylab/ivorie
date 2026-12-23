import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core'
import { cn, ivLitShader, type IvShaderFrame } from '@inlaylab/ivorie/core'

/** Where the light rests, from the bottom left: near the top left corner. The CSS picture matches it. */
const REST: [number, number] = [0.28, 0.75]

// Mother-of-pearl: the surface is cut into small shards, each a mirror tilted its own way. A shard shows only
// where the light is near, and takes one of two tones by the angle the light hits it.
const SHADER = `
uniform vec2 u_light;
vec2 hash(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
void main() {
  vec2 g = gl_FragCoord.xy / (34.0 * u_scale);
  vec2 cell = floor(g), f = fract(g), id = cell;
  float near = 8.0, next = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      vec2 r = o + hash(cell + o) - f;
      float d = dot(r, r);
      if (d < near) { next = near; near = d; id = cell + o; }
      else if (d < next) next = d;
    }
  }
  vec2 h = hash(id + 7.3);
  vec2 to = (u_light - gl_FragCoord.xy) / max(u_size.y, 1.0);
  float dist = length(to);
  float facing = dot(to / max(dist, 0.001), vec2(cos(h.x * 6.2832), sin(h.x * 6.2832)));
  float fall = exp(-dist * dist * 2.6);
  float glint = pow(max(facing, 0.0), 4.0);
  float seam = smoothstep(0.0, 0.07, sqrt(next) - sqrt(near));
  float a = fall * (0.05 + 0.55 * glint * (0.35 + 0.65 * h.y)) * seam + fall * fall * 0.07;
  vec3 tone = mix(u_tone, u_tone2, smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(h.y * 6.2832 + dist * 5.0 + facing * 2.0)));
  gl_FragColor = vec4(tone * a, a);
}
`

/**
 * A surface that catches light where the pointer is, in the theme's colors (`--iv-light`, `--iv-light-2`).
 * Put solid panes on it, not bare text. Without WebGL, and on the server, the theme's still picture shows.
 * Use one per page: each takes a WebGL context.
 */
@Component({
  selector: 'iv-light-field',
  host: { 'data-slot': 'light-field', '[attr.data-live]': 'live() ? "" : null', '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas
      #canvas
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 size-full border-0 border-(--iv-light-2) text-(--iv-light) transition-[color,border-color] duration-1"
    ></canvas>
    <ng-content />
  `,
})
export class IvLightField {
  readonly class = input('')

  protected readonly live = signal(false)
  protected readonly classes = computed(() => cn('cn-light-field relative isolate block overflow-hidden', this.class()))

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas')

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement
    const destroyed = inject(DestroyRef)
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement
      // The light comes in from the left once, then rests.
      const at: [number, number] = [-0.3, 0.9]
      let to = REST
      const frame = ({ set, still }: IvShaderFrame) => {
        if (still) [at[0], at[1]] = REST
        else {
          at[0] += (to[0] - at[0]) * 0.09
          at[1] += (to[1] - at[1]) * 0.09
        }
        set('u_light', at[0] * canvas.width, at[1] * canvas.height)
        return Math.abs(to[0] - at[0]) + Math.abs(to[1] - at[1]) > 0.002
      }
      // The helper hides a canvas whose context is lost: show the still picture again.
      const shader = ivLitShader(canvas, SHADER, frame, () => this.live.set(false))
      if (!shader) return
      this.live.set(true)
      const move = (e: PointerEvent) => {
        const box = canvas.getBoundingClientRect()
        to = [(e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height]
        shader.redraw()
      }
      const leave = () => {
        to = REST
        shader.redraw()
      }
      host.addEventListener('pointermove', move)
      host.addEventListener('pointerleave', leave)
      destroyed.onDestroy(() => {
        host.removeEventListener('pointermove', move)
        host.removeEventListener('pointerleave', leave)
        shader.destroy()
      })
    })
  }
}
