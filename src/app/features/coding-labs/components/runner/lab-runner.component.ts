import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  ElementRef,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgxButton, NgxSaveFeedback } from '@tmdjr/ngx-workshop-design-system';
import { LabAttempt, PublishedLab, LabPhase } from '../../models/coding-labs.models';
import { LabCodeEditorComponent } from '../editor/lab-code-editor.component';
import { LabChallengeComponent } from './lab-challenge.component';
import { LabLeaveComponent } from './lab-leave.component';

@Component({
  selector: 'ngx-lab-runner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    NgxButton,
    NgxSaveFeedback,
    LabCodeEditorComponent,
    LabChallengeComponent,
    LabLeaveComponent,
  ],
  template: `
    <button
      mat-button
      ngxButton
      motion="none"
      class="lab-ui__link"
      [disabled]="busy()"
      (click)="back.emit()"
    >
      ← &nbsp; {{ workshop() ? 'Return to workshop' : 'Back to labs' }}
    </button>
    @if (workshop()) {
      <p>{{ workshop() }} · Your place in the workshop is saved.</p>
    }
    <span class="lab-ui__label"
      >{{ content().language }} &nbsp; / &nbsp; Version {{ attempt().versionNumber }}
      @if (content().difficulty) {
        &nbsp; / &nbsp; {{ content().difficulty }}
      }
    </span>
    <h1>{{ attempt().title }}</h1>
    <div class="lab-ui__tabs" role="group" aria-label="Workspace">
      <button [attr.aria-pressed]="!solution()" (click)="solution.set(false)">Challenge</button>
      <button #solutionTab [attr.aria-pressed]="solution()" (click)="solution.set(true)">
        Your solution
      </button>
    </div>
    <div class="lab-runner__workspace" [class.lab-runner__workspace--editing]="solution()">
      <ngx-lab-challenge [content]="content()" />
      <button mat-flat-button ngxButton motion="none" class="lab-runner__open" (click)="open()">
        Open solution
      </button>
      <section class="lab-ui__card">
        <header>
          <h2>Your solution</h2>
          @if (dirty() && !failure() && !phase()) {
            <strong role="status">✎ &nbsp; Unsaved changes</strong>
          } @else if (starter()) {
            <span>Starter code</span>
          } @else {
            <ngx-save-feedback
              [state]="phase() ? 'saving' : failure() ? 'error' : 'saved'"
              [message]="message()"
            />
          }
        </header>
        <ngx-lab-code-editor
          [file]="content().entryFnName || 'solution'"
          [code]="code()"
          [language]="content().language"
          [readOnly]="busy()"
          (changed)="edit.emit($event)"
        />
        <div id="lab-editor-help">
          @if (phase() === 'submit') {
            <mat-progress-bar mode="indeterminate" aria-label="Running tests" />
            <p>Code saved. Running the sample and hidden tests…</p>
          } @else if (failure()) {
            <p role="alert">
              {{
                failure() === 'save'
                  ? 'Retry saving before submitting.'
                  : 'Code saved. Try submitting again.'
              }}
              {{ error() }}
            </p>
          } @else {
            <p>Return a JSON value. Package imports and browser APIs are unavailable.</p>
            <p>Use Tab to move to the next control.</p>
          }
        </div>
        <div class="lab-runner__actions">
          <p>Submitting saves your code and ends this attempt.</p>
          <button
            mat-button
            ngxButton
            motion="none"
            surface="outline"
            [disabled]="busy() || !dirty()"
            (click)="save.emit()"
          >
            {{ failure() === 'save' ? 'Retry save' : 'Save progress' }}
          </button>
          <button
            mat-flat-button
            ngxButton
            motion="none"
            [disabled]="busy() || !code().trim() || (failure() === 'save' && dirty())"
            (click)="submit.emit()"
          >
            {{ busy() ? 'Working…' : failure() === 'submit' ? 'Retry submission' : 'Submit solution' }}
          </button>
        </div>
      </section>
    </div>
    @if (leavePrompt()) {
      <ngx-lab-leave (decide)="resolveExit.emit($event)" />
    }
  `,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      @include ui.tabs;
      :host {
        --pad: clamp(17px, 2cqi, 24px);
      }
      .lab-ui__label {
        margin: 18px 0 12px;
      }
      h1 {
        margin-bottom: 34px;
      }
      .lab-runner__workspace {
        display: grid;
        grid-template-columns: minmax(0, 39fr) minmax(0, 60fr);
        gap: 24px;
      }
      section {
        display: flex;
        flex-direction: column;
        padding: var(--pad);
      }
      header,
      .lab-runner__actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px 16px;
        flex-wrap: wrap;
      }
      header {
        margin-bottom: 28px;
        color: var(--muted);
      }
      h2 {
        color: var(--ink);
      }
      strong {
        color: var(--link);
      }
      #lab-editor-help {
        padding: 24px 0;
        flex: 1;
      }
      p {
        font-size: 15px;
      }
      p + p {
        margin-top: 10px;
      }
      p[role='alert'] {
        color: var(--ngx-color-error);
      }
      .lab-runner__actions {
        border-top: 1px solid var(--line);
        padding: 26px 0 12px;
      }
      .lab-runner__actions p {
        flex: 1 1 180px;
      }
      .lab-runner__actions button {
        flex: 1 0 auto;
      }
      .lab-ui__tabs,
      button.lab-runner__open {
        display: none;
      }
      @container (max-width:780px) {
        .lab-ui__tabs {
          display: flex;
          margin-bottom: 24px;
        }
        .lab-runner__workspace {
          display: flex;
          flex-direction: column;
        }
        .lab-runner__workspace:not(.lab-runner__workspace--editing) section,
        .lab-runner__workspace--editing ngx-lab-challenge,
        header h2 {
          display: none;
        }
        .lab-runner__workspace:not(.lab-runner__workspace--editing) button.lab-runner__open {
          display: inline-flex;
        }
        section.lab-ui__card {
          padding: 0;
          background: none;
          box-shadow: none;
          border: 0;
        }
        header {
          margin-bottom: 22px;
        }
        .lab-runner__actions p {
          flex-basis: 100%;
          font-weight: 600;
          color: var(--ink);
        }
        .lab-runner__actions button[ngxButton] {
          padding-inline: 10px;
        }
      }
    `,
  ],
})
export class LabRunnerComponent {
  readonly attempt = input.required<LabAttempt>();
  readonly content = input.required<PublishedLab>();
  readonly code = input.required<string>();
  readonly busy = input(false);
  readonly dirty = input(false);
  readonly saved = input(false);
  readonly phase = input<LabPhase | null>(null);
  readonly failure = input<LabPhase | null>(null);
  readonly error = input('');
  readonly workshop = input<string | null>(null);
  readonly leavePrompt = input(false);
  readonly resolveExit = output<'save' | 'cancel' | 'discard'>();
  readonly edit = output<string>();
  readonly save = output();
  readonly submit = output();
  readonly back = output();
  readonly starter = computed(
    () =>
      !this.failure() &&
      !this.phase() &&
      !this.saved() &&
      !this.attempt().revision &&
      this.code() === this.content().starterCode
  );
  readonly message = computed(() =>
    this.phase() === 'submit'
      ? 'Running tests'
      : this.phase()
        ? 'Saving…'
        : this.failure() === 'save'
          ? 'Save failed'
          : this.failure()
            ? 'Submission failed'
            : 'Progress saved'
  );
  readonly solution = signal(false);
  private readonly tab = viewChild.required<ElementRef<HTMLButtonElement>>('solutionTab');
  open() {
    this.solution.set(true);
    this.tab().nativeElement.focus();
  }
}
