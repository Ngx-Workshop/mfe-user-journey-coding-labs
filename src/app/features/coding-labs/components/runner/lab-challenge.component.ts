import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { marked } from 'marked';
import { PublishedLab } from '../../models/coding-labs.models';

@Component({
  selector: 'ngx-lab-challenge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: ` <section class="lab-ui__card" tabindex="0" aria-label="Challenge instructions">
    <span class="lab-ui__label">Instructions</span>
    <h2>The challenge</h2>
    <div class="lab-challenge__prompt" [innerHTML]="prompt()"></div>
    @if (content().sampleTests.length) {
      <h3>Sample tests</h3>
      <table aria-label="Sample tests">
        <thead>
          <tr>
            <th>Input</th>
            <th>Expected</th>
          </tr>
        </thead>
        <tbody>
          @for (test of content().sampleTests; track $index) {
            <tr [attr.aria-label]="test.name" [title]="test.name">
              <td>{{ content().entryFnName || 'solve' }}({{ json(test.input) }})</td>
              <td>{{ json(test.expected) }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
    @if (content().hints.length) {
      <details>
        <summary>
          <mat-icon>lightbulb_outline</mat-icon>Need a hint?<mat-icon>expand_more</mat-icon>
        </summary>
        @for (hint of content().hints; track $index) {
          <p>{{ hint }}</p>
        }
      </details>
    }
  </section>`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      section {
        height: 100%;
        padding: var(--pad);
        max-height: max(700px, 78vh);
        overflow: auto;
      }
      section:focus-visible {
        outline: 3px solid var(--link);
      }
      h2 {
        margin: 14px 0 22px;
      }
      .lab-challenge__prompt {
        line-height: 1.65;
        font-size: 17px;
        overflow: auto;
      }
      h3 {
        font-family: var(--ngx-font-body);
        margin: 26px 0 18px;
        padding-top: 24px;
        border-top: 1px solid var(--line);
        font-size: 20px;
      }
      table {
        width: 100%;
        table-layout: fixed;
        background: var(--ngx-color-surface-low);
        padding: 10px;
        border-radius: var(--radius);
        font: 15px/1.45 var(--ngx-font-mono);
        text-align: left;
      }
      th,
      td {
        padding: 5px;
        vertical-align: top;
      }
      th {
        text-transform: uppercase;
        font-size: 13px;
        color: var(--link);
        font-weight: 500;
      }
      details {
        margin-top: 28px;
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        padding: 15px;
        border-radius: var(--radius);
      }
      summary {
        display: flex;
        gap: 12px;
        align-items: center;
        font-weight: var(--ngx-label-weight);
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary mat-icon {
        flex-shrink: 0;
      }
      summary mat-icon:last-child {
        margin-left: auto;
      }
      details[open] mat-icon:last-child {
        transform: rotate(180deg);
      }
      details p {
        color: inherit;
        margin: 12px 0 0;
      }
      @container (max-width:780px) {
        section {
          max-height: none;
        }
        .lab-ui__label {
          display: none;
        }
        h2 {
          margin-top: 0;
        }
        table {
          font-size: 14px;
        }
      }
    `,
  ],
})
export class LabChallengeComponent {
  readonly content = input.required<PublishedLab>();
  readonly prompt = computed(() => marked.parse(this.content().promptMarkdown, { async: false }));
  readonly json = JSON.stringify;
}
