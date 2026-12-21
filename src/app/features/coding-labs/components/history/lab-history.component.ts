import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton, NgxStatus } from '@tmdjr/ngx-workshop-design-system';
import { LabAttempt } from '../../models/coding-labs.models';
@Component({
  selector: 'ngx-lab-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatButtonModule, NgxButton, NgxStatus],
  template: ` <span class="lab-ui__label">Coding labs &nbsp; / &nbsp; Your attempts</span>
    <h1>History &amp; progress</h1>
    <p>Resume a saved draft or revisit the exact solution you submitted.</p>
    @if (attempts().length) {
      <div class="lab-history__totals">
        @for (total of totals(); track total.label) {
          <div class="lab-ui__card">
            <strong>{{ total.value }}</strong
            >{{ total.label }}
          </div>
        }
      </div>
      <h2>Recent attempts</h2>
      <section class="lab-ui__card">
        <header class="lab-ui__label" aria-hidden="true">
          <span>Lab</span><span>Date</span><span>Result</span><span>Tests passed</span>
        </header>
        @for (a of recent(); track a._id) {
          @let done = a.status === 'completed';
          <article>
            <div class="lab-ui__row-title">
              <strong>{{ a.title }}</strong
              ><small>Version {{ a.versionNumber }}</small>
            </div>
            <time [attr.datetime]="a.updatedAt">{{ a.updatedAt | date: 'mediumDate' }}</time>
            <ngx-status
              [label]="done ? (a.result?.passed ? 'Passed' : 'Needs practice') : 'In progress'"
              [tone]="done ? (a.result?.passed ? 'success' : 'warning') : 'info'"
            />
            <span class="lab-history__score">
              @if (a.result; as result) {
                {{ result.passedTests }} / {{ result.totalTests }} <span>tests passed</span>
              } @else {
                —
              }
            </span>
            <div class="lab-history__actions">
              <button
                mat-button
                ngxButton
                motion="none"
                class="lab-ui__link"
                [disabled]="busy()"
                (click)="open.emit(a)"
              >
                {{ done ? 'View result' : 'Resume →' }}
              </button>
              @if (done) {
                <button
                  mat-button
                  ngxButton
                  motion="none"
                  class="lab-ui__link"
                  [disabled]="busy()"
                  (click)="retry.emit(a.labId)"
                >
                  Retry lab
                </button>
              }
            </div>
          </article>
        }
      </section>
      <button class="lab-ui__link" [disabled]="busy()" (click)="explore.emit()">
        ← &nbsp; Explore labs
      </button>
    } @else {
      <section class="lab-ui__card lab-history__empty">
        <h2>Your first lab starts here</h2>
        <p>Start a lab to see your saved code, test results and retries here.</p>
        <button mat-flat-button ngxButton motion="none" (click)="explore.emit()">Explore labs</button>
      </section>
    }`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      :host {
        container-type: inline-size;
      }
      h1 {
        margin: 16px 0;
      }
      p {
        font-size: clamp(16px, 1.6cqi, 18px);
      }
      .lab-history__totals {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 22px;
        margin: 38px 0 48px;
      }
      .lab-history__totals div {
        display: flex;
        align-items: center;
        padding: 22px 24px;
        gap: 8px 32px;
        flex-wrap: wrap;
        font-size: 18px;
        font-weight: var(--ngx-label-weight);
      }
      .lab-history__totals div:first-child {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
      }
      .lab-history__totals div:last-child {
        background: var(--ngx-color-mint);
        color: var(--tint-ink);
      }
      .lab-history__totals strong {
        font: 400 42px/1.2 var(--ngx-font-heading);
      }
      section {
        padding: 0 22px;
        margin: 24px 0;
      }
      header.lab-ui__label,
      article {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 130px 155px 125px 245px;
        align-items: center;
        gap: 16px;
        min-height: 62px;
      }
      article {
        border-top: 1px solid var(--line);
        padding-block: 16px;
        min-height: 88px;
      }
      .lab-ui__row-title {
        min-width: 0;
      }
      small {
        display: block;
        margin-top: 4px;
        color: var(--muted);
      }
      .lab-history__actions {
        display: flex;
        gap: 8px 28px;
        flex-wrap: wrap;
      }
      .lab-history__score {
        font-family: var(--ngx-font-mono);
      }
      .lab-history__score span {
        display: none;
      }
      .lab-history__empty {
        text-align: center;
        padding: 64px 24px;
      }
      .lab-history__empty p {
        margin: 20px auto 28px;
      }
      @container (max-width:970px) {
        header.lab-ui__label {
          display: none;
        }
        article {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          font-size: 14px;
        }
        article:first-of-type {
          border: 0;
        }
        .lab-ui__row-title,
        .lab-history__actions {
          grid-column: 1/-1;
        }
        time {
          grid-column: 1/-1;
        }
        .lab-history__score span {
          display: inline;
        }
        .lab-history__totals {
          gap: 12px;
        }
        .lab-history__totals div {
          padding: 14px;
          font-size: 15px;
        }
      }
      @container (max-width:600px) {
        .lab-history__totals {
          grid-template-columns: 1fr;
          margin: 26px 0;
        }
        .lab-history__totals strong {
          font-size: 28px;
        }
        section {
          padding-inline: 14px;
        }
        article {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 16px;
        }
        .lab-ui__row-title,
        .lab-history__actions,
        time {
          width: 100%;
        }
      }
    `,
  ],
})
export class LabHistoryComponent {
  readonly attempts = input.required<LabAttempt[]>();
  readonly busy = input(false);
  readonly open = output<LabAttempt>();
  readonly retry = output<string>();
  readonly explore = output();
  readonly recent = computed(() =>
    [...this.attempts()].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  );
  readonly totals = computed(() => {
    const done = this.attempts().filter((a) => a.status === 'completed');
    return [
      { label: 'In progress', value: this.attempts().length - done.length },
      { label: 'Completed attempts', value: done.length },
      { label: 'Passed', value: done.filter((a) => a.result?.passed).length },
    ];
  });
}
