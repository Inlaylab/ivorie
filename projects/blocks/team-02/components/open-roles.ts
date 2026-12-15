import { ChangeDetectionStrategy, Component } from '@angular/core'
import { IV_ACCORDION_IMPORTS } from '@inlaylab/ivorie/accordion'
import { IvButton } from '@inlaylab/ivorie/button'
import { jobsEmail, roles } from '../data'

/** Open roles, one panel each. */
@Component({
  selector: 'app-team-02-roles',
  imports: [IV_ACCORDION_IMPORTS, IvButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section aria-labelledby="team-02-roles" class="flex flex-col gap-2">
      <h2 id="team-02-roles" class="font-heading text-xl font-semibold">Open roles</h2>
      <iv-accordion>
        @for (r of roles; track r.id) {
          <iv-accordion-item [value]="r.id" data-testid="role">
            <iv-accordion-trigger class="min-h-11">{{ r.title }}</iv-accordion-trigger>
            <iv-accordion-content>
              <div class="flex flex-col items-start gap-3">
                <p class="text-muted-foreground">{{ r.place }}</p>
                <p class="max-w-prose">{{ r.summary }}</p>
                <a ivButton variant="outline" class="min-h-11" [href]="'mailto:' + email + '?subject=' + encode(r.title)">Apply by email</a>
              </div>
            </iv-accordion-content>
          </iv-accordion-item>
        }
      </iv-accordion>
    </section>
  `,
})
export class OpenRoles {
  protected readonly roles = roles
  protected readonly email = jobsEmail
  protected readonly encode = encodeURIComponent
}
