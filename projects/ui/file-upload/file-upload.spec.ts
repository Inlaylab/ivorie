import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form } from '@angular/forms/signals'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FileUploadRejection, IV_FILE_UPLOAD_IMPORTS, formatFileSize } from '@inlaylab/ivorie/file-upload'

@Component({
  imports: [IV_FILE_UPLOAD_IMPORTS],
  template: `
    <iv-file-upload
      [(value)]="files"
      [accept]="accept()"
      [maxSize]="maxSize()"
      [maxFiles]="maxFiles()"
      [multiple]="multiple()"
      [disabled]="off()"
      [progress]="progress()"
      (rejected)="rejected.push($event)"
    >
      <iv-file-upload-dropzone class="h-32">Drop files or browse</iv-file-upload-dropzone>
      <iv-file-upload-list />
    </iv-file-upload>
  `,
})
class Host {
  files = signal<File[]>([])
  accept = signal<string | undefined>(undefined)
  maxSize = signal<number | undefined>(undefined)
  maxFiles = signal<number | undefined>(undefined)
  multiple = signal(true)
  off = signal(false)
  progress = signal(new Map<File, number>())
  rejected: FileUploadRejection[][] = []
}

/** jsdom has no DataTransfer: give the event the part of it the component reads. */
const drag = (type: string, files: File[]) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', { value: { files, types: ['Files'] } })
  return event
}
const png = (name = 'shot.png') => new File(['x'], name, { type: 'image/png' })
const pdf = (size = 1) => new File(['x'.repeat(size)], 'brief.pdf', { type: 'application/pdf' })

async function render() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const el = fixture.nativeElement as HTMLElement
  const zone = el.querySelector('[data-slot="file-upload-dropzone"]') as HTMLElement
  const picker = el.querySelector('input[type="file"]') as HTMLInputElement
  const drop = async (files: File[]) => {
    const event = drag('drop', files)
    zone.dispatchEvent(event)
    await fixture.whenStable()
    return event
  }
  const live = () => el.querySelector('[aria-live="polite"]')!.textContent!.trim()
  return { fixture, el, host: fixture.componentInstance, zone, picker, drop, live }
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => vi.restoreAllMocks())

describe('IvFileUpload', () => {
  it('formats sizes', () => {
    expect([formatFileSize(512), formatFileSize(2048), formatFileSize(2.5 * 1024 * 1024)]).toEqual(['512 B', '2 KB', '2.5 MB'])
  })

  it('renders its parts; the dropzone is a focusable button; passes axe', async () => {
    const { el, zone, picker, drop } = await render()
    expect(zone.getAttribute('role')).toBe('button')
    expect(zone.tabIndex).toBe(0)
    expect(zone.classList).toContain('h-32')
    expect(picker.multiple).toBe(true)
    await drop([png(), pdf()])
    for (const slot of ['file-upload', 'file-upload-dropzone', 'file-upload-list']) {
      expect(el.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull()
    }
    await expect(el).toHaveNoViolations()
  })

  it('opens the picker on click, Enter and Space', async () => {
    const { zone, picker } = await render()
    const click = vi.spyOn(picker, 'click')
    zone.click()
    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      zone.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    expect(click).toHaveBeenCalledTimes(3)
  })

  it('takes picked files and clears the input so the same file can be picked again', async () => {
    const { fixture, host, picker } = await render()
    const file = png()
    Object.defineProperty(picker, 'files', { value: [file], configurable: true })
    picker.dispatchEvent(new Event('change'))
    await fixture.whenStable()
    expect(host.files()).toEqual([file])
    expect(picker.value).toBe('')
  })

  it('shows drag-over state and takes dropped files', async () => {
    const { fixture, host, zone, drop } = await render()
    const over = drag('dragover', [])
    zone.dispatchEvent(over)
    await fixture.whenStable()
    expect(over.defaultPrevented).toBe(true)
    expect(zone.hasAttribute('data-dragging')).toBe(true)
    zone.dispatchEvent(drag('dragleave', []))
    await fixture.whenStable()
    expect(zone.hasAttribute('data-dragging')).toBe(false)
    const file = png()
    const event = await drop([file])
    expect(event.defaultPrevented).toBe(true)
    expect(host.files()).toEqual([file])
  })

  it('lists name and size, removes a file, and announces changes', async () => {
    const { el, host, drop, live, fixture } = await render()
    const file = pdf(2048)
    await drop([file])
    const item = el.querySelector('[data-slot="attachment"]') as HTMLElement
    expect(item.textContent).toContain('brief.pdf')
    expect(item.textContent).toContain('2 KB')
    expect(live()).toBe('Added brief.pdf.')
    ;(el.querySelector('[aria-label="Remove brief.pdf"]') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(host.files()).toEqual([])
    expect(live()).toBe('Removed brief.pdf.')
    expect(el.querySelector('[data-slot="file-upload-list"]')!.hasAttribute('hidden')).toBe(true)
  })

  it('checks type, size and count; lists and emits rejections', async () => {
    const { el, host, drop, live, fixture } = await render()
    host.accept.set('image/*')
    host.maxSize.set(10)
    host.maxFiles.set(2)
    await fixture.whenStable()
    const big = new File(['x'.repeat(20)], 'big.png', { type: 'image/png' })
    const [a, b, c] = [png('a.png'), png('b.png'), png('c.png')]
    await drop([pdf(), big, a, b, c])
    expect(host.files()).toEqual([a, b])
    expect(host.rejected[0].map((r) => [r.file.name, r.reason])).toEqual([
      ['brief.pdf', 'type'],
      ['big.png', 'size'],
      ['c.png', 'count'],
    ])
    const errors = [...el.querySelectorAll('[data-state="error"]')].map((e) => e.textContent!)
    expect(errors.length).toBe(3)
    expect(errors[1]).toContain('Larger than 10 B')
    expect(live()).toContain('Added a.png, b.png.')
    expect(live()).toContain('Rejected brief.pdf, big.png, c.png.')
    ;(el.querySelector('[aria-label="Dismiss brief.pdf"]') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(el.querySelectorAll('[data-state="error"]').length).toBe(2)
    await expect(el).toHaveNoViolations()
  })

  it('replaces the file when multiple is off', async () => {
    const { fixture, host, picker, drop } = await render()
    host.multiple.set(false)
    await fixture.whenStable()
    expect(picker.multiple).toBe(false)
    const b = png('b.png')
    await drop([png('a.png')])
    await drop([png('c.png'), b])
    expect(host.files()).toEqual([b])
  })

  it('shows progress given by the app', async () => {
    const { el, host, drop, fixture } = await render()
    const file = png()
    await drop([file])
    host.progress.set(new Map([[file, 40]]))
    await fixture.whenStable()
    const bar = el.querySelector('[role="progressbar"]')!
    expect(bar.getAttribute('aria-valuenow')).toBe('40')
    expect(bar.getAttribute('aria-label')).toBe('Uploading shot.png')
    expect(el.querySelector('[data-slot="attachment"]')!.getAttribute('data-state')).toBe('uploading')
    host.progress.set(new Map([[file, 100]]))
    await fixture.whenStable()
    expect(el.querySelector('[role="progressbar"]')).toBeNull()
    expect(el.querySelector('[data-slot="attachment"]')!.getAttribute('data-state')).toBe('done')
    await expect(el).toHaveNoViolations()
  })

  it('previews images with object URLs and revokes them on remove and destroy', async () => {
    const { el, drop, fixture } = await render()
    await drop([png('a.png'), png('b.png'), pdf()])
    expect(el.querySelectorAll('img[src="blob:preview"]').length).toBe(2)
    expect(URL.createObjectURL).toHaveBeenCalledTimes(2)
    ;(el.querySelector('[aria-label="Remove a.png"]') as HTMLButtonElement).click()
    await fixture.whenStable()
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1)
    fixture.destroy()
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2)
  })

  it('ignores clicks, keys and drops while disabled', async () => {
    const { host, zone, picker, drop, fixture } = await render()
    host.off.set(true)
    await fixture.whenStable()
    const click = vi.spyOn(picker, 'click')
    zone.click()
    zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await drop([png()])
    expect(click).not.toHaveBeenCalled()
    expect(host.files()).toEqual([])
    expect(zone.getAttribute('aria-disabled')).toBe('true')
    expect(zone.tabIndex).toBe(-1)
  })
})

describe('IvFileUpload forms', () => {
  @Component({
    imports: [IV_FILE_UPLOAD_IMPORTS, ReactiveFormsModule],
    template: `<iv-file-upload [formControl]="ctrl"><iv-file-upload-dropzone>Drop</iv-file-upload-dropzone><iv-file-upload-list /></iv-file-upload>`,
  })
  class Reactive {
    ctrl = new FormControl<File[]>([], { nonNullable: true })
  }

  @Component({
    imports: [IV_FILE_UPLOAD_IMPORTS, FormsModule],
    template: `<iv-file-upload [(ngModel)]="files"><iv-file-upload-dropzone>Drop</iv-file-upload-dropzone><iv-file-upload-list /></iv-file-upload>`,
  })
  class Template {
    files: File[] = []
  }

  @Component({
    imports: [IV_FILE_UPLOAD_IMPORTS, FormField],
    template: `<iv-file-upload [formField]="f.files"><iv-file-upload-dropzone>Drop</iv-file-upload-dropzone><iv-file-upload-list /></iv-file-upload>`,
  })
  class Signal {
    model = signal({ files: [] as File[] })
    off = signal(false)
    f = form(this.model, (p) => disabled(p.files, { when: () => this.off() }))
  }

  const dropOn = async (fixture: { nativeElement: HTMLElement; whenStable(): Promise<unknown> }, files: File[]) => {
    fixture.nativeElement.querySelector('[data-slot="file-upload-dropzone"]')!.dispatchEvent(drag('drop', files))
    await fixture.whenStable()
  }
  const names = (el: HTMLElement) => [...el.querySelectorAll('[data-slot="attachment-title"]')].map((t) => t.textContent!.trim())

  it('reactive forms: writes, reads, touches and disables', async () => {
    const fixture = TestBed.createComponent(Reactive)
    await fixture.whenStable()
    const { ctrl } = fixture.componentInstance
    const el = fixture.nativeElement as HTMLElement
    ctrl.setValue([png('set.png')])
    await fixture.whenStable()
    expect(names(el)).toEqual(['set.png'])
    const added = pdf()
    await dropOn(fixture, [added])
    expect(ctrl.value.map((f) => f.name)).toEqual(['set.png', 'brief.pdf'])
    el.querySelector('[data-slot="file-upload-dropzone"]')!.dispatchEvent(new FocusEvent('blur'))
    expect(ctrl.touched).toBe(true)
    ctrl.disable()
    await fixture.whenStable()
    expect(el.querySelector('[data-slot="file-upload-dropzone"]')!.getAttribute('aria-disabled')).toBe('true')
  })

  it('ngModel: writes and reads', async () => {
    const fixture = TestBed.createComponent(Template)
    await fixture.whenStable()
    await dropOn(fixture, [png()])
    expect(fixture.componentInstance.files.map((f) => f.name)).toEqual(['shot.png'])
  })

  it('signal forms: model to view, view to model, disabled', async () => {
    const fixture = TestBed.createComponent(Signal)
    await fixture.whenStable()
    const host = fixture.componentInstance
    const el = fixture.nativeElement as HTMLElement
    host.model.set({ files: [png('a.png')] })
    await fixture.whenStable()
    expect(names(el)).toEqual(['a.png'])
    await dropOn(fixture, [pdf()])
    expect(host.model().files.map((f) => f.name)).toEqual(['a.png', 'brief.pdf'])
    host.off.set(true)
    await fixture.whenStable()
    expect(el.querySelector('[data-slot="file-upload-dropzone"]')!.getAttribute('aria-disabled')).toBe('true')
  })
})
