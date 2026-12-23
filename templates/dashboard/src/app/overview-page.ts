import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IvDelta } from '@inlaylab/ivorie/delta';
import { IV_STAT_IMPORTS } from '@inlaylab/ivorie/stat';
import { DashboardApi, TODAY } from './api';
import { RevenueChart } from './revenue-chart';

@Component({
  selector: 'app-overview-page',
  imports: [DatePipe, RouterLink, IV_CARD_IMPORTS, IvDelta, IV_STAT_IMPORTS, RevenueChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-6' },
  template: `
    <h1 class="cn-font-heading text-2xl font-semibold">Overview</h1>

    <section aria-label="Key numbers" class="grid grid-cols-2 gap-4 @4xl:grid-cols-4">
      @for (stat of api.stats(); track stat.label) {
        <iv-stat>
          <iv-stat-label>{{ stat.label }}</iv-stat-label>
          <iv-stat-value>{{ stat.value }}</iv-stat-value>
          <iv-stat-description>
            <iv-delta [value]="stat.change" [invert]="!!stat.lowerIsBetter" /> {{ stat.note }}
          </iv-stat-description>
        </iv-stat>
      }
    </section>

    <div class="grid min-w-0 gap-4 @4xl:grid-cols-3">
      <iv-card class="min-w-0 @4xl:col-span-2">
        <iv-card-header>
          <h2 class="cn-card-title">Revenue by month</h2>
        </iv-card-header>
        <iv-card-content>
          <!-- The server draws the chart; its code loads when the chart is on screen. -->
          @defer (on immediate; hydrate on viewport) {
            <app-revenue-chart [months]="api.months()" />
          } @placeholder {
            <div class="h-64"></div>
          }
        </iv-card-content>
      </iv-card>

      <iv-card class="min-w-0">
        <iv-card-header>
          <h2 class="cn-card-title">Today</h2>
        </iv-card-header>
        <iv-card-content>
          <ul class="divide-y">
            @for (event of today(); track event.id) {
              <li class="flex items-baseline gap-3 py-2 text-sm">
                <time class="text-muted-foreground w-10 shrink-0 tabular-nums" [attr.datetime]="event.start | date: 'yyyy-MM-ddTHH:mm'">{{ event.start | date: 'HH:mm' }}</time>
                <span class="min-w-0">{{ event.title }}</span>
              </li>
            }
          </ul>
          <a routerLink="/calendar" class="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">Open the calendar</a>
        </iv-card-content>
      </iv-card>
    </div>

    <iv-card>
      <iv-card-header>
        <h2 class="cn-card-title">Newest customers</h2>
      </iv-card-header>
      <iv-card-content>
        <ul class="divide-y">
          @for (customer of newest(); track customer.id) {
            <li class="flex items-center justify-between gap-4 py-2 text-sm">
              <span class="min-w-0">
                <span class="block truncate font-medium">{{ customer.name }}</span>
                <span class="text-muted-foreground block truncate">{{ customer.email }}</span>
              </span>
              <span class="shrink-0 text-end">
                <span class="block">{{ customer.plan }}</span>
                <time class="text-muted-foreground block" [attr.datetime]="customer.joined">{{ customer.joined | date: 'd MMM y' }}</time>
              </span>
            </li>
          }
        </ul>
        <a routerLink="/customers" class="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">See all customers</a>
      </iv-card-content>
    </iv-card>
  `,
})
export default class OverviewPage {
  protected readonly api = inject(DashboardApi);

  protected readonly today = computed(() =>
    this.api
      .events()
      .filter((e) => !e.allDay && e.start.toDateString() === TODAY.toDateString())
      .sort((a, b) => +a.start - +b.start),
  );
  protected readonly newest = computed(() => [...this.api.customers()].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 4));
}
