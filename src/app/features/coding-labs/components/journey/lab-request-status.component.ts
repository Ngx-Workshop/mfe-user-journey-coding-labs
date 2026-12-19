import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';

@Component({
  selector: 'ngx-lab-request-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, NgxButton],
  template: `
    @if (loading()) {
      <div class="lab-journey__loading" role="status">
        <mat-progress-bar
          mode="indeterminate"
          aria-label="Loading coding labs"
        />
        <p>Getting your coding journey ready…</p>
      </div>
    }
    @if (error()) {
      <div class="lab-journey__error" role="alert">
        <mat-icon>error_outline</mat-icon>
        <div>
          <strong>We couldn’t complete that request</strong>
          <p>{{ error() }}</p>
          <button
            mat-button
            ngxButton
            motion="none"
            surface="outline"
            [disabled]="refreshDisabled()"
            (click)="refresh.emit()"
          >
            Refresh labs and history
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.commands();
      :host {
        display: block;
      }
      * {
        box-sizing: border-box;
      }
      .lab-journey__loading {
        margin: 30px 0;
      }
      .lab-journey__loading p {
        font-size: 13px;
        color: var(--muted);
      }
      .lab-journey__error {
        display: flex;
        gap: 15px;
        padding: 20px;
        border-radius: 14px;
        background: var(--error-soft);
        color: var(--on-error-soft);
        margin-bottom: 22px;
        font-size: 13px;
      }
      .lab-journey__error p {
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
      .lab-journey__error > div {
        min-width: 0;
      }
    `,
  ],
})
export class LabRequestStatusComponent {
  readonly loading = input(false);
  readonly error = input('');
  readonly refreshDisabled = input(false);
  readonly refresh = output<void>();
}
