import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LabView } from '../../models/coding-labs.models';
@Component({
  selector: 'ngx-lab-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` @if (view() === 'attempt') {
      <header><span aria-hidden="true">&lt; &gt;</span> Coding workspace</header>
    } @else {
      <nav class="lab-ui__tabs" aria-label="Coding labs">
        @for (tab of tabs; track tab.view) {
          <button
            [attr.aria-current]="
              view() === tab.view || (view() === 'result' && tab.view === 'history') ? 'page' : null
            "
            [disabled]="busy()"
            (click)="navigate.emit(tab.view)"
          >
            {{ tab.label }}
          </button>
        }
      </nav>
    }`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.tabs;
      :host {
        border-bottom: var(--rule);
      }
      nav.lab-ui__tabs,
      header {
        max-width: 1248px;
        width: var(--content-width);
        margin: auto;
        min-height: clamp(66px, 7cqi, 82px);
        justify-content: flex-end;
        border: none;
        gap: clamp(24px, 6cqi, 86px);
      }
      header {
        display: flex;
        align-items: center;
        gap: 14px;
        color: var(--muted);
        font: var(--ngx-font-label);
      }
      span {
        color: var(--link);
      }
      @container (max-width:580px) {
        nav.lab-ui__tabs {
          justify-content: flex-start;
        }
        nav.lab-ui__tabs button {
          font-size: 14px;
        }
      }
    `,
  ],
})
export class LabNavigationComponent {
  readonly view = input.required<LabView>();
  readonly busy = input(false);
  readonly tabs = [
    { view: 'explore', label: 'Explore labs' },
    { view: 'history', label: 'History & progress' },
  ] as const;
  readonly navigate = output<'explore' | 'history'>();
}
