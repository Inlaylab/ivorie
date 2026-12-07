import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { IvButton } from '@inlaylab/ivorie/button'
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card'
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field'
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload'
import { IV_INPUT_IMPORTS, IvTextarea } from '@inlaylab/ivorie/input'

export interface Profile {
  name: string
  username: string
  email: string
  bio: string
  photo: File | null
}

const BIO_MAX = 160

/** Profile form. Your app handles `saved`. */
@Component({
  selector: 'app-settings-01-panel',
  imports: [ReactiveFormsModule, IvButton, IV_CARD_IMPORTS, IV_FIELD_IMPORTS, IV_FILE_UPLOAD_IMPORTS, IV_INPUT_IMPORTS, IvTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <iv-card>
      <iv-card-header>
        <iv-card-title>Your profile</iv-card-title>
        <iv-card-description>This is what your teammates see.</iv-card-description>
      </iv-card-header>
      <iv-card-content>
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <iv-field-group>
            <iv-field>
              <span ivLabel id="settings-01-photo">Photo</span>
              <iv-file-upload accept="image/*" [multiple]="false" [maxSize]="1024 * 1024" [value]="photo()" (valueChange)="photo.set($event)">
                <iv-file-upload-dropzone aria-labelledby="settings-01-photo">Drop an image or click to choose. Up to 1 MB.</iv-file-upload-dropzone>
                <iv-file-upload-list />
              </iv-file-upload>
            </iv-field>
            @for (field of fields; track field.name) {
              <iv-field [invalid]="show(field.name)">
                <label ivLabel [for]="'settings-01-' + field.name">{{ field.label }}</label>
                <input ivInput [id]="'settings-01-' + field.name" [type]="field.type" [attr.autocomplete]="field.autocomplete" [formControlName]="field.name" [attr.aria-invalid]="show(field.name) || null" />
                <iv-field-error [message]="show(field.name) ? field.error : ''" />
              </iv-field>
            }
            <iv-field>
              <label ivLabel for="settings-01-bio">Bio</label>
              <textarea ivTextarea id="settings-01-bio" formControlName="bio" [attr.maxlength]="max"></textarea>
              <p ivFieldDescription>{{ bio().length }} of {{ max }} characters</p>
            </iv-field>
            <div class="flex items-center gap-3">
              <button ivButton type="submit">Save changes</button>
              <p class="text-muted-foreground text-sm" aria-live="polite">{{ status() }}</p>
            </div>
          </iv-field-group>
        </form>
      </iv-card-content>
    </iv-card>
  `,
})
export class ProfileSettings {
  readonly saved = output<Profile>()

  protected readonly max = BIO_MAX
  protected readonly fields = [
    { name: 'name', label: 'Name', type: 'text', autocomplete: 'name', error: 'Enter your name.' },
    { name: 'username', label: 'Username', type: 'text', autocomplete: 'username', error: 'Use letters, numbers and dashes.' },
    { name: 'email', label: 'Email', type: 'email', autocomplete: 'email', error: 'Enter a valid email.' },
  ] as const
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['Ada Marsh', Validators.required],
    username: ['ada', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/i)]],
    email: ['ada@example.com', [Validators.required, Validators.email]],
    bio: [''],
  })
  protected readonly bio = toSignal(this.form.controls.bio.valueChanges, { initialValue: '' })
  protected readonly photo = signal<File[]>([])
  protected readonly status = signal('')
  private readonly tried = signal(false)

  protected show(name: 'name' | 'username' | 'email'): boolean {
    const control = this.form.controls[name]
    return control.invalid && (control.touched || this.tried())
  }

  protected save(): void {
    this.tried.set(true)
    this.status.set('')
    if (this.form.invalid) return
    this.saved.emit({ ...this.form.getRawValue(), photo: this.photo()[0] ?? null })
    this.status.set('Saved.')
  }
}
