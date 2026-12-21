import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { LabSummary } from '../../models/coding-labs.models';
@Component({
  selector: 'ngx-lab-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, NgxButton],
  template: ` @let item = lab();
    <article [attr.aria-label]="item.title">
      <span class="lab-row__mark" [attr.data-level]="item.difficulty" aria-hidden="true">{{
        symbol()
      }}</span>
      <div class="lab-row__title">
        <h3>{{ item.title }}</h3>
        <p>{{ item.summary }}</p>
      </div>
      <span class="lab-row__meta"
        ><span>{{ item.difficulty || 'Practice' }}</span>
        @if (item.tags.length) {
          &nbsp; / &nbsp; {{ item.tags[0] }}
        }
      </span>
      <small
        ><mat-icon>schedule</mat-icon
        >{{ item.estimatedMinutes ? item.estimatedMinutes + ' min' : 'At your pace' }}</small
      >
      <div class="lab-row__status">
        @if (active()) {
          <b>In progress</b>
        }
      </div>
      <button
        mat-flat-button
        ngxButton
        motion="none"
        [surface]="active() ? 'filled' : 'outline'"
        [disabled]="busy()"
        (click)="start.emit(item.labId)"
      >
        {{ active() ? 'Resume lab' : 'Start lab' }}
      </button>
    </article>`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      article {
        display: grid;
        grid-template-columns: 54px minmax(0, 1fr) minmax(150px, 18%) 120px 148px;
        align-items: center;
        gap: 10px clamp(12px, 1.9cqi, 26px);
        min-height: 111px;
        padding: 19px 0;
      }
      .lab-row__mark,
      .lab-row__title,
      .lab-row__status,
      button {
        grid-row: 1/3;
      }
      .lab-row__mark {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        font: 500 20px var(--ngx-font-mono);
        border-radius: var(--ngx-radius);
        display: grid;
        place-items: center;
        height: 54px;
      }
      [data-level='easy'] {
        background: var(--ngx-color-mint);
      }
      [data-level='medium'],
      [data-level='hard'] {
        background: var(--ngx-color-accent);
        color: var(--ngx-color-deep);
      }
      h3 {
        font-family: var(--ngx-font-body);
        font-size: 20px;
        line-height: 1.3;
        font-weight: var(--ngx-label-weight);
      }
      p {
        margin-top: 10px;
      }
      .lab-row__meta,
      small {
        grid-column: 3;
      }
      .lab-row__status {
        grid-column: -3;
      }
      button {
        grid-column: -2;
      }
      .lab-row__meta {
        color: var(--link);
        font: 500 13px/20px var(--ngx-font-mono);
        align-self: end;
      }
      .lab-row__meta span {
        text-transform: uppercase;
      }
      small {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--muted);
        font-size: 15px;
        align-self: start;
      }
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
      b {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        font-size: 14px;
        padding: 7px 12px;
        border-radius: var(--ngx-filter-radius);
      }
      button[ngxButton][data-ngx-surface='outline'] {
        border: var(--ngx-rule-width) solid var(--ngx-color-outline);
        background: var(--panel);
        color: var(--link);
        box-shadow: none;
      }
      @container (max-width:965px) {
        article {
          grid-template-columns: minmax(0, 1fr) 150px 110px 140px;
        }
        .lab-row__mark {
          display: none;
        }
        .lab-row__meta,
        small {
          grid-column: 2;
        }
      }
      @container (max-width:760px) {
        article {
          grid-template-columns: 1fr minmax(0, 142px);
          gap: 18px 8px;
          padding: 18px 16px 24px;
          background: var(--panel);
          border: var(--rule);
          border-radius: var(--radius);
          box-shadow: var(--ngx-depth);
        }
        .lab-row__meta,
        .lab-row__title {
          grid-column: 1/-1;
          grid-row: auto;
        }
        .lab-row__meta {
          grid-row: 1;
          text-transform: uppercase;
        }
        small {
          grid-column: 1;
          align-self: center;
        }
        h3 {
          font-size: 18px;
        }
        p,
        .lab-row__status,
        mat-icon {
          display: none;
        }
        button[ngxButton] {
          grid-row: auto;
          grid-column: 2;
          padding-inline: 8px;
        }
      }
    `,
  ],
})
export class LabRowComponent {
  readonly lab = input.required<LabSummary>();
  readonly active = input(false);
  readonly busy = input(false);
  readonly start = output<string>();
  readonly symbol = computed(() => {
    const s = [this.lab().title, ...this.lab().tags].join(' ').toLowerCase();
    if (s.includes('double')) return '×2';
    if (s.includes('route')) return '/ :';
    if (/rxjs|stream|cancellation/.test(s)) return 'Rx';
    if (/array|list/.test(s)) return '[ ]';
    return '{ }';
  });
}
