import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { LabAttempt, LabSummary } from '../../models/coding-labs.models';
import { LabHeroArtComponent } from './lab-hero-art.component';
@Component({
  selector: 'ngx-lab-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxButton, LabHeroArtComponent],
  template: ` <header class="lab-ui__band">
    @let draft = attempt();
    <span class="lab-ui__label"
      >Coding labs &nbsp; / &nbsp;
      {{ draft ? 'Resume practice' : first() ? 'Get started' : 'Keep practicing' }}</span
    >
    <h1>{{ draft?.title || (first() ? 'Your first coding lab' : lab().title) }}</h1>
    @if (draft) {
      <p>
        {{ lab().tags[0] || 'Practice' }} &nbsp; / &nbsp; {{ lab().difficulty || 'Coding lab' }}
        <span> &nbsp; / &nbsp; Version {{ draft.versionNumber }} &nbsp; / &nbsp; Saved draft</span>
      </p>
    } @else {
      <p>{{ first() ? 'Start with ' + lab().title + ' and check your solution.' : lab().summary }}</p>
    }
    <div class="lab-ui__actions">
      <button
        mat-flat-button
        ngxButton
        motion="none"
        class="lab-ui__primary"
        [disabled]="busy()"
        (click)="draft ? resume.emit(draft) : start.emit(lab().labId)"
      >
        {{ draft ? 'Resume lab' : first() ? 'Start first lab' : 'Start lab' }}
      </button>
      <button class="lab-ui__link" [disabled]="busy()" (click)="history.emit()">
        History &amp; progress &nbsp; →
      </button>
    </div>
    <ngx-lab-hero-art aria-hidden="true" />
  </header>`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      @include ui.band;
      :host {
        margin-bottom: clamp(30px, 3cqi, 42px);
      }
      header.lab-ui__band {
        padding-right: 37%;
        min-height: 238px;
        padding-block: 25px;
      }
      h1 {
        font-size: clamp(30px, 4cqi, var(--hero-size));
      }
      p {
        font-size: 17px;
      }
      ngx-lab-hero-art {
        position: absolute;
        top: 48%;
        transform: translateY(-50%);
        right: 4.7%;
        width: 30.13%;
        max-width: 376px;
      }
      @container (max-width:720px) {
        header.lab-ui__band {
          padding: 20px 16px 24px;
          min-height: 220px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 43%;
          gap: 0 8px;
          align-items: center;
          .lab-ui__label,
          h1 {
            grid-column: 1/-1;
          }
          p,
          .lab-ui__actions {
            grid-column: 1;
          }
        }
        .lab-ui__link,
        p span {
          display: none;
        }
        h1 {
          font-size: 29px;
        }
        p {
          font-size: 15px;
        }
        .lab-ui__actions {
          padding-right: 0;
        }
        ngx-lab-hero-art {
          position: relative;
          grid-column: 2;
          grid-row: 3/5;
          width: 110%;
          max-width: 214px;
          top: auto;
          bottom: auto;
          right: 3%;
          transform: none;
        }
        .lab-ui__band button[ngxButton].lab-ui__primary {
          padding-inline: 10px;
          min-width: min(145px, 100%);
        }
      }
    `,
  ],
})
export class LabHeroComponent {
  readonly lab = input.required<LabSummary>();
  readonly attempt = input<LabAttempt>();
  readonly first = input(false);
  readonly busy = input(false);
  readonly start = output<string>();
  readonly resume = output<LabAttempt>();
  readonly history = output();
}
