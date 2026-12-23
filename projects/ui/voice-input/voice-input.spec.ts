import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { IvVoiceInput } from './voice-input';

class FakeTrack {
  stopped = false;
  stop() {
    this.stopped = true;
  }
}

class FakeRecorder {
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start() {}
  // The browser sends the last data and then `stop` later, not inside the call.
  stop() {
    queueMicrotask(() => {
      this.ondataavailable?.({ data: new Blob(['abc']) });
      this.onstop?.();
    });
  }
}

class FakeAudio {
  static open = 0;
  constructor() {
    FakeAudio.open++;
  }
  createAnalyser() {
    return { fftSize: 0, getByteTimeDomainData: (data: Uint8Array) => data.fill(192) };
  }
  createMediaStreamSource() {
    return { connect: () => {} };
  }
  resume = async () => {};
  close = async () => void FakeAudio.open--;
}

describe('IvVoiceInput', () => {
  let tracks: FakeTrack[];
  let getUserMedia: ReturnType<typeof vi.fn>;
  let frames: Map<number, FrameRequestCallback>;
  let reduced: boolean;
  let drawn: number;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    tracks = [];
    frames = new Map();
    reduced = false;
    drawn = 0;
    FakeAudio.open = 0;
    getUserMedia = vi.fn(async () => {
      const track = new FakeTrack();
      tracks.push(track);
      return { getTracks: () => [track] };
    });
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    let id = 0;
    vi.stubGlobal('MediaRecorder', FakeRecorder);
    vi.stubGlobal('AudioContext', FakeAudio);
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => (frames.set(++id, f), id));
    vi.stubGlobal('cancelAnimationFrame', (n: number) => frames.delete(n));
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: () => {},
      fillRect: () => drawn++,
    } as never);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete (navigator as { mediaDevices?: unknown }).mediaDevices;
  });

  async function settle(fixture: ComponentFixture<unknown>) {
    for (let i = 0; i < 3; i++) await Promise.resolve();
    await fixture.whenStable();
  }

  async function setup() {
    const fixture = TestBed.createComponent(IvVoiceInput);
    const blobs: Blob[] = [];
    fixture.componentInstance.recorded.subscribe((b) => blobs.push(b));
    await settle(fixture);
    const el = fixture.nativeElement as HTMLElement;
    const main = () => el.querySelector<HTMLButtonElement>('[data-slot="voice-input-button"]')!;
    const cancel = () => el.querySelector<HTMLButtonElement>('[data-slot="voice-input-cancel"]');
    const status = () => el.querySelector('[role="status"]')!.textContent!.trim();
    const press = async (button: HTMLElement) => {
      button.click();
      await settle(fixture);
    };
    return { fixture, el, blobs, main, cancel, status, press };
  }

  it('records, counts the time and hands over the blob', async () => {
    const { fixture, el, blobs, main, status, press } = await setup();
    expect(el.dataset['state']).toBe('idle');
    expect(main().getAttribute('aria-label')).toBe('Record voice message');
    expect(getUserMedia).not.toHaveBeenCalled();
    await expect(el).toHaveNoViolations();

    await press(main());
    expect(el.dataset['state']).toBe('recording');
    expect(main().getAttribute('aria-label')).toBe('Stop recording');
    expect(status()).toBe('Recording');
    vi.advanceTimersByTime(65_000);
    await settle(fixture);
    expect(el.querySelector('[role="timer"]')!.textContent!.trim()).toBe('1:05');
    const [id, frame] = [...frames][0];
    frames.delete(id);
    frame(0);
    expect(drawn).toBeGreaterThan(0);
    expect(frames.size).toBe(1);
    await expect(el).toHaveNoViolations();

    await press(main());
    expect(el.dataset['state']).toBe('idle');
    expect(status()).toBe('Recording saved');
    expect(tracks[0].stopped).toBe(true);
    expect(FakeAudio.open).toBe(0);
    expect(frames.size).toBe(0);
    expect(blobs).toHaveLength(1);
    expect(blobs[0].type).toBe('audio/webm');
    expect(blobs[0].size).toBe(3);
  });

  it('releases the microphone and sends nothing on cancel and on Escape', async () => {
    const { fixture, el, blobs, main, cancel, status, press } = await setup();
    await press(main());
    await press(cancel()!);
    expect(tracks[0].stopped).toBe(true);
    expect(status()).toBe('Recording canceled');
    expect(document.activeElement).toBe(main());
    await press(main());
    main().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle(fixture);
    expect(tracks[1].stopped).toBe(true);
    expect(el.dataset['state']).toBe('idle');
    expect(blobs).toHaveLength(0);
    expect(FakeAudio.open).toBe(0);
  });

  it('releases the microphone when destroyed', async () => {
    const { fixture, blobs, main, press } = await setup();
    await press(main());
    fixture.destroy();
    await Promise.resolve();
    expect(tracks[0].stopped).toBe(true);
    expect(FakeAudio.open).toBe(0);
    expect(frames.size).toBe(0);
    expect(blobs).toHaveLength(0);
  });

  it('releases a microphone that is granted after cancel or destroy', async () => {
    const grant: (() => void)[] = [];
    const late = new FakeTrack();
    getUserMedia.mockImplementation(() => new Promise((done) => grant.push(() => done({ getTracks: () => [late] }))));
    const { fixture, el, main, cancel, status, press } = await setup();
    await press(main());
    expect(el.dataset['state']).toBe('asking');
    expect(status()).toBe('Waiting for microphone permission');
    expect(main().getAttribute('aria-disabled')).toBe('true');
    await press(main());
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    await press(cancel()!);
    grant[0]();
    await settle(fixture);
    expect(late.stopped).toBe(true);
    expect(el.dataset['state']).toBe('idle');

    late.stopped = false;
    await press(main());
    fixture.destroy();
    grant[1]();
    await Promise.resolve();
    await Promise.resolve();
    expect(late.stopped).toBe(true);
  });

  it('says why it cannot record, and can try again', async () => {
    const { el, main, status, press } = await setup();
    for (const [name, text] of [
      ['NotAllowedError', 'Microphone access is blocked. Allow it in the browser settings.'],
      ['NotFoundError', 'No microphone found.'],
      ['NotReadableError', 'The microphone could not be started.'],
    ]) {
      getUserMedia.mockRejectedValueOnce(new DOMException('', name));
      await press(main());
      expect(el.dataset['state']).toBe('error');
      expect(status()).toBe(text);
    }
    await expect(el).toHaveNoViolations();
    await press(main());
    expect(el.dataset['state']).toBe('recording');
  });

  it('reports a browser that cannot record', async () => {
    vi.stubGlobal('MediaRecorder', undefined);
    const { el, main, status, press } = await setup();
    await press(main());
    expect(el.dataset['state']).toBe('error');
    expect(status()).toBe('This browser cannot record audio.');
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it('shows a plain level instead of a waveform under reduced motion', async () => {
    reduced = true;
    const { fixture, el, main, press } = await setup();
    await press(main());
    expect(el.querySelector('canvas')).toBeNull();
    expect(frames.size).toBe(0);
    vi.advanceTimersByTime(250);
    await settle(fixture);
    expect(el.querySelector<HTMLElement>('[data-slot="voice-input-level"]')!.style.width).toBe('50%');
  });

  it('renders the button on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    delete (navigator as { mediaDevices?: unknown }).mediaDevices;
    const { el, main } = await setup();
    expect(el.dataset['state']).toBe('idle');
    expect(main().disabled).toBe(false);
  });
});
