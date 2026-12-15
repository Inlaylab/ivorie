---
title: Voice Input
description: A record button with a live waveform that hands you the audio.
section: component
entry: '@inlaylab/ivorie/voice-input'
---

Records from the microphone and emits the audio on stop. Your app transcribes or uploads it.

## Usage

```ts
import { IvVoiceInput } from '@inlaylab/ivorie/voice-input';
```

```html
<iv-voice-input (recorded)="transcribe($event)" />
```

## API

| Name | Type | Default | Description |
|---|---|---|---|
| `disabled` | `boolean` | `false` | Stops a new recording from starting. |
| `labels` | `Partial<IvVoiceInputLabels>` | `{}` | Replaces any of the default words. |
| `recorded` (output) | `Blob` | | The audio, after stop. Its `type` is what the browser records. |
| `class` | `string` | `''` | Merged with the component's classes. |

With `#voice="ivVoiceInput"` you can read `voice.state()` (`'idle' | 'asking' | 'recording' | 'error'`) and call `start()`, `stop()` and `cancel()`.

## Accessibility

- The main button is named for what it does: record or stop. Focus stays on it.
- Escape or the cancel button throws the recording away.
- Asking, recording, saved, canceled and errors are announced.
- Under reduced motion a level bar replaces the waveform.

## Notes

- Recording needs HTTPS or `localhost`, and `MediaRecorder`. Without them the button reports an error.
- The microphone is released on stop, cancel and destroy.
- The server renders the idle button. The browser is checked only on click.
