import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { IvButton } from '@inlaylab/ivorie/button';
import { cn, ivReducedMotion } from '@inlaylab/ivorie/core';
import { IconNode, IvIcon } from '@inlaylab/ivorie/icon';

export type IvVoiceInputState = 'idle' | 'asking' | 'recording' | 'error';

/** The words the component shows and reads out. */
export interface IvVoiceInputLabels {
  record: string;
  stop: string;
  cancel: string;
  asking: string;
  recording: string;
  saved: string;
  canceled: string;
  denied: string;
  noDevice: string;
  unsupported: string;
  failed: string;
}

const LABELS: IvVoiceInputLabels = {
  record: 'Record voice message',
  stop: 'Stop recording',
  cancel: 'Cancel recording',
  asking: 'Waiting for microphone permission',
  recording: 'Recording',
  saved: 'Recording saved',
  canceled: 'Recording canceled',
  denied: 'Microphone access is blocked. Allow it in the browser settings.',
  noDevice: 'No microphone found.',
  unsupported: 'This browser cannot record audio.',
  failed: 'The microphone could not be started.',
};

const MIC: IconNode = [
  ['path', { d: 'M12 19v3' }],
  ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }],
  ['rect', { x: '9', y: '2', width: '6', height: '13', rx: '3' }],
];

/** The loudest sample, from 0 to 1. Silence is 128. */
const peak = (samples: Uint8Array) => samples.reduce((max, v) => Math.max(max, Math.abs(v - 128) / 128), 0);

/**
 * A record button with a live waveform. It records with `MediaRecorder` and emits the audio on stop;
 * your app transcribes or uploads it. Cancel, Escape and destroy throw the audio away.
 * The microphone is released as soon as recording ends.
 */
@Component({
  selector: 'iv-voice-input',
  exportAs: 'ivVoiceInput',
  imports: [IvButton, IvIcon],
  host: {
    'data-slot': 'voice-input',
    '[attr.data-state]': 'state()',
    '[class]': 'classes()',
    '(keydown.escape)': 'onEscape($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #main
      ivButton
      type="button"
      size="icon"
      data-slot="voice-input-button"
      class="cn-voice-input-button shrink-0 pointer-coarse:size-11"
      [variant]="state() === 'recording' ? 'default' : 'outline'"
      [disabled]="disabled() && !active()"
      [attr.aria-disabled]="state() === 'asking' || null"
      [attr.aria-label]="state() === 'recording' ? text().stop : text().record"
      (click)="state() === 'recording' ? stop() : start()"
    >
      @if (state() === 'asking') {
        <svg ivIcon="loader-circle" class="motion-safe:animate-spin"></svg>
      } @else if (state() === 'recording') {
        <span aria-hidden="true" class="size-3 rounded-[2px] bg-current"></span>
      } @else {
        <svg [ivIcon]="mic"></svg>
      }
    </button>
    @if (state() === 'recording') {
      @if (calm()) {
        <span aria-hidden="true" class="cn-voice-input-meter flex w-32 min-w-0 flex-1 overflow-hidden">
          <span data-slot="voice-input-level" class="cn-voice-input-level block" [style.width.%]="level()"></span>
        </span>
      } @else {
        <canvas #canvas aria-hidden="true" class="cn-voice-input-wave h-8 w-32 min-w-0 flex-1"></canvas>
      }
      <span role="timer" class="cn-voice-input-time shrink-0 tabular-nums">{{ clock() }}</span>
    }
    @if (active()) {
      <button
        ivButton
        type="button"
        variant="ghost"
        size="icon"
        data-slot="voice-input-cancel"
        class="shrink-0 pointer-coarse:size-11"
        [attr.aria-label]="text().cancel"
        (click)="cancel()"
      >
        <svg ivIcon="x"></svg>
      </button>
    }
    <span role="status" [class]="state() === 'asking' || state() === 'error' ? 'cn-voice-input-message min-w-0' : 'sr-only'">{{
      message()
    }}</span>
  `,
})
export class IvVoiceInput {
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Replaces any of the default words. */
  readonly labels = input<Partial<IvVoiceInputLabels>>({});
  readonly class = input('');

  /** The audio, after stop. */
  readonly recorded = output<Blob>();

  private readonly status = signal<IvVoiceInputState>('idle');
  readonly state = this.status.asReadonly();

  protected readonly mic = MIC;
  protected readonly text = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly active = computed(() => this.state() === 'asking' || this.state() === 'recording');
  private readonly said = signal<keyof IvVoiceInputLabels | null>(null);
  protected readonly message = computed(() => {
    const key = this.said();
    return key ? this.text()[key] : '';
  });
  private readonly seconds = signal(0);
  protected readonly clock = computed(() => `${Math.floor(this.seconds() / 60)}:${String(this.seconds() % 60).padStart(2, '0')}`);
  protected readonly level = signal(0);
  protected readonly calm = signal(false);
  protected readonly classes = computed(() => cn('cn-voice-input inline-flex max-w-full min-w-0 items-center gap-2', this.class()));

  private readonly doc = inject(DOCUMENT);
  private readonly main = viewChild.required('main', { read: ElementRef<HTMLButtonElement> });
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  /** Goes up when a pending permission answer must be ignored. */
  private run = 0;
  private gone = false;
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private audio: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | undefined;
  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.gone = true;
      this.discard();
    });
  }

  /** Asks for the microphone and starts recording. */
  async start(): Promise<void> {
    if (this.active() || this.disabled()) return;
    const win = this.doc.defaultView;
    const devices = win?.navigator.mediaDevices;
    if (!win || !devices?.getUserMedia || !win.MediaRecorder) return this.fail('unsupported');
    const run = ++this.run;
    this.status.set('asking');
    this.said.set('asking');
    let stream: MediaStream;
    try {
      stream = await devices.getUserMedia({ audio: true });
    } catch (error) {
      const name = (error as DOMException).name;
      if (run === this.run) {
        this.fail(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotFoundError' ? 'noDevice' : 'failed');
      }
      return;
    }
    // Canceled or destroyed while the browser was asking.
    if (run !== this.run) return stream.getTracks().forEach((track) => track.stop());
    this.stream = stream;
    try {
      const recorder = new win.MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        // Still ours: the browser stopped it, for example the microphone was unplugged.
        if (this.recorder === recorder) this.finish('idle', 'saved');
        const blob = new Blob(chunks, { type: recorder.mimeType });
        if (blob.size && !this.gone) this.recorded.emit(blob);
      };
      recorder.start();
      this.recorder = recorder;
    } catch {
      return this.fail('failed');
    }
    this.status.set('recording');
    this.said.set('recording');
    this.watch(win, stream);
  }

  /** Ends the recording and emits it. */
  stop(): void {
    if (!this.recorder) return;
    this.recorder.stop();
    this.finish('idle', 'saved');
  }

  /** Ends the recording, or the wait for permission, and emits nothing. */
  cancel(): void {
    if (!this.active()) return;
    this.discard();
    this.status.set('idle');
    this.said.set('canceled');
    this.main().nativeElement.focus();
  }

  protected onEscape(event: Event): void {
    if (!this.active()) return;
    // A surrounding dialog stays open.
    event.preventDefault();
    event.stopPropagation();
    this.cancel();
  }

  private discard(): void {
    this.run++;
    if (this.recorder) {
      this.recorder.onstop = null;
      this.recorder.stop();
    }
    this.release();
  }

  private finish(state: IvVoiceInputState, said: keyof IvVoiceInputLabels): void {
    this.release();
    this.status.set(state);
    this.said.set(said);
  }

  private fail(reason: 'denied' | 'noDevice' | 'unsupported' | 'failed'): void {
    this.finish('error', reason);
  }

  private release(): void {
    this.recorder = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    void this.audio?.close();
    this.audio = null;
    clearInterval(this.timer);
    if (this.frame) this.doc.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** The timer, and the waveform or the level. Without `AudioContext` only the timer runs. */
  private watch(win: Window & typeof globalThis, stream: MediaStream): void {
    let samples: Uint8Array<ArrayBuffer> | null = null;
    let analyser: AnalyserNode | null = null;
    if (win.AudioContext) {
      this.audio = new win.AudioContext();
      void this.audio.resume();
      analyser = this.audio.createAnalyser();
      analyser.fftSize = 512;
      samples = new Uint8Array(512);
      this.audio.createMediaStreamSource(stream).connect(analyser);
    }
    const calm = ivReducedMotion(this.doc);
    this.calm.set(calm);
    this.level.set(0);
    this.seconds.set(0);
    const started = Date.now();
    this.timer = setInterval(() => {
      this.seconds.set(Math.floor((Date.now() - started) / 1000));
      if (!calm || !analyser || !samples) return;
      analyser.getByteTimeDomainData(samples);
      this.level.set(Math.round(peak(samples) * 100));
    }, 250);
    if (calm || !analyser || !samples) return;

    const draw = () => {
      this.frame = win.requestAnimationFrame(draw);
      const canvas = this.canvas()?.nativeElement;
      const context = canvas?.getContext('2d');
      if (!canvas || !context) return;
      analyser.getByteTimeDomainData(samples);
      const ratio = win.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.clearRect(0, 0, width, height);
      context.fillStyle = win.getComputedStyle(canvas).color;
      const step = 3 * ratio;
      const bars = Math.max(1, Math.floor(width / step));
      const per = Math.max(1, Math.floor(samples.length / bars));
      for (let i = 0; i < bars; i++) {
        const bar = Math.max(2 * ratio, peak(samples.subarray(i * per, (i + 1) * per)) * height);
        context.fillRect(i * step, (height - bar) / 2, 2 * ratio, bar);
      }
    };
    this.frame = win.requestAnimationFrame(draw);
  }
}
