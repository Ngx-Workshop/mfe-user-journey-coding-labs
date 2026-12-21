import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NgxButton, NgxStatus, NgxCodeBlock } from '@tmdjr/ngx-workshop-design-system';
import { LabAttempt } from '../../models/coding-labs.models';

@Component({
  selector: 'ngx-lab-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, NgxButton, NgxStatus, NgxCodeBlock],
  template: `
    @let a = attempt();
    @let result = a.result;
    <button mat-button ngxButton motion="none" class="lab-ui__link" (click)="back.emit()">
      ← &nbsp; Back to history
    </button>
    <section class="lab-result__summary lab-ui__band">
      <div>
        <span class="lab-ui__label"
          >{{ workshop() || 'Coding labs' }} &nbsp; / &nbsp; Submitted &nbsp; / &nbsp; Version
          {{ a.versionNumber }}</span
        >
        <h1>
          {{
            result
              ? result.passed
                ? workshop()
                  ? 'Workshop lab complete'
                  : 'You solved it!'
                : 'Needs practice'
              : 'Submission saved'
          }}
        </h1>
        <p>{{ a.title }}</p>
        <div class="lab-ui__actions">
          @if (workshop()) {
            <button
              mat-flat-button
              ngxButton
              motion="none"
              class="lab-ui__primary"
              [disabled]="busy()"
              (click)="returnWorkshop.emit()"
            >
              Return to workshop
            </button>
          } @else if (result?.passed) {
            <button
              mat-flat-button
              ngxButton
              motion="none"
              class="lab-ui__primary"
              (click)="back.emit()"
            >
              View history
            </button>
          }
          <button
            mat-flat-button
            ngxButton
            motion="none"
            [class.lab-ui__primary]="!workshop() && !result?.passed"
            [class.lab-ui__link]="workshop() || result?.passed"
            [disabled]="busy()"
            (click)="retry.emit(a.labId)"
          >
            Retry lab →
          </button>
          @if (!workshop() && !result?.passed) {
            <button class="lab-ui__link" (click)="back.emit()">View history →</button>
          }
        </div>
      </div>
      @if (result) {
        <div class="lab-result__score">
          <strong>{{ result.passedTests }} / {{ result.totalTests }}</strong> tests passed
          <b [class.lab-result__passed]="result.passed">{{
            result.passed ? 'Passed' : 'Needs practice'
          }}</b>
        </div>
      }
    </section>
    <div class="lab-result__details">
      <section class="lab-ui__card">
        <h2>Your submitted solution</h2>
        <ngx-code-block label="Submitted solution" [code]="a.code" [language]="language()" />
      </section>
      <section class="lab-ui__card">
        <h2>Sample test feedback</h2>
        @for (test of result?.results || []; track $index) {
          <article>
            <strong>{{ test.name }}</strong>
            <ngx-status [tone]="test.status === 'passed' ? 'success' : 'error'" [label]="test.status" />
            @if (test.message) {
              <p>{{ test.message }}</p>
            }
          </article>
        } @empty {
          <p>No sample feedback is available for this submission.</p>
        }
        @if (hidden()) {
          <aside>
            <mat-icon>lock</mat-icon> {{ hidden() }} hidden {{ hidden() === 1 ? 'test' : 'tests' }}
            <p>The total includes hidden tests. Their inputs and expected answers stay private.</p>
          </aside>
        }
      </section>
    </div>
    <p>
      {{
        workshop()
          ? 'Your result is saved. Return to your workshop to continue.'
          : 'Retry opens the latest published version or resumes a draft. This submission stays in your history.'
      }}
    </p>
    <button mat-flat-button ngxButton motion="none" class="lab-result__explore" (click)="explore.emit()">
      Explore labs
    </button>
  `,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      @include ui.band;
      :host {
        container-type: inline-size;
      }
      .lab-result__summary {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 28%;
        align-items: center;
        gap: 22px;
        margin: 24px 0 40px;
      }
      .lab-result__summary p {
        font-size: 18px;
      }
      .lab-result__score {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        font-size: 18px;
        font-weight: 600;
      }
      .lab-result__score strong {
        font: 400 clamp(38px, 5cqi, 64px) / 1.1 var(--ngx-font-heading);
      }
      b {
        font: var(--ngx-font-label);
        border-radius: var(--ngx-filter-radius);
        background: var(--ngx-color-accent);
        color: var(--ngx-color-deep);
        padding: 6px 14px;
      }
      b.lab-result__passed {
        background: var(--ngx-color-mint);
        color: var(--tint-ink);
      }
      .lab-result__details {
        display: grid;
        grid-template-columns: minmax(0, 57fr) minmax(0, 43fr);
        gap: 24px;
        margin-bottom: 32px;
      }
      .lab-ui__card {
        display: flex;
        flex-direction: column;
        padding: clamp(16px, 1.8cqi, 24px);
      }
      h2 {
        margin-bottom: 24px;
        font-size: clamp(26px, 2.6cqi, 32px);
      }
      article {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px 16px;
        flex-wrap: wrap;
        padding-block: 16px;
        border-top: 1px solid var(--line);
      }
      article p,
      aside p {
        width: 100%;
        font-weight: 400;
      }
      aside {
        background: var(--ngx-color-surface-low);
        padding: 18px;
        border-radius: var(--radius);
        margin-top: auto;
        font-weight: 600;
      }
      aside p {
        margin-top: 12px;
      }
      mat-icon {
        vertical-align: middle;
        margin-right: 6px;
      }
      button.lab-result__explore {
        display: none;
      }
      @container (max-width:800px) {
        .lab-result__summary {
          grid-template-columns: 1fr;
          margin-block: 16px 28px;
        }
        .lab-result__score {
          flex-direction: row;
          flex-wrap: wrap;
          gap: 8px;
        }
        .lab-result__score strong {
          font: inherit;
        }
        .lab-result__score b {
          margin-left: auto;
        }
        .lab-result__details {
          display: flex;
          flex-direction: column-reverse;
          margin-bottom: 18px;
        }
        .lab-ui__card {
          padding: 0;
          border: 0;
          background: none;
          box-shadow: none;
        }
        button.lab-result__explore {
          display: inline-flex;
          width: 100%;
          margin-top: 16px;
        }
      }
    `,
  ],
})
export class LabResultComponent {
  readonly attempt = input.required<LabAttempt>();
  readonly busy = input(false);
  readonly workshop = input<string | null>(null);
  readonly retry = output<string>();
  readonly back = output();
  readonly returnWorkshop = output();
  readonly explore = output();
  readonly language = input<'typescript' | 'javascript' | 'text'>('text');
  readonly hidden = computed(() => {
    const r = this.attempt().result;
    return r ? Math.max(0, r.totalTests - r.results.length) : 0;
  });
}
