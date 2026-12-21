import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  inject,
} from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatPaginatorModule } from '@angular/material/paginator';
import { LabSummary, LabAttempt } from '../../models/coding-labs.models';
import { artwork } from '../../utils/lab-art';
import { LabRowComponent } from './lab-row.component';

@Component({
  selector: 'ngx-lab-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatPaginatorModule, LabRowComponent],
  host: {
    '[style.--al]': 'icons[0]',
    '[style.--ad]': 'icons[1]',
    '[style.--rl]': 'icons[2]',
    '[style.--rd]': 'icons[3]',
  },
  template: ` <header>
      <h2>Explore labs</h2>
      <b>{{ total() }} {{ total() === 1 ? 'lab' : 'labs' }}</b>
      <input
        #field
        type="search"
        placeholder="Search labs, topics or skills"
        aria-label="Search coding labs"
        [value]="search()"
        (input)="find(field.value)"
      />
    </header>
    <div class="lab-ui__tabs" role="group" aria-label="Filter labs">
      <button [attr.aria-pressed]="!progress()" (click)="choose(false)">All labs</button>
      <button [attr.aria-pressed]="progress()" (click)="choose(true)">
        In progress &nbsp;({{ active().size }})
      </button>
    </div>
    <section aria-label="Coding labs" class="lab-ui__card">
      @for (lab of rows(); track lab.labId) {
        <ngx-lab-row
          [lab]="lab"
          [active]="active().has(lab.labId)"
          [busy]="busy()"
          (start)="start.emit($event)"
        />
      } @empty {
        <div class="lab-catalog__empty" role="status">
          @if (search().trim()) {
            <h3>No matching labs</h3>
            <p>Check the spelling or clear your search to see available labs.</p>
            <button class="lab-ui__link" (click)="find(''); field.focus()">Clear search</button>
          } @else if (progress()) {
            <h3>No labs in progress</h3>
            <button class="lab-ui__link" (click)="choose(false)">Explore all labs</button>
          } @else {
            <h3>New challenges are on their way</h3>
            <p>Published coding labs will appear here.</p>
          }
        </div>
      }
    </section>
    @if (matches().length) {
      <footer>
        <p>
          {{ active().size }} in progress &nbsp; · &nbsp; {{ total() }}
          {{ total() === 1 ? 'lab' : 'labs' }} available
        </p>
        <div class="lab-catalog__pages lab-ui__card">
          <span
            >Items per page &nbsp; <strong>{{ size() }}</strong></span
          >
          <mat-paginator
            aria-label="Lab pages"
            [length]="matches().length"
            [pageIndex]="page()"
            [pageSize]="size()"
            hidePageSize
            (page)="offset.set($event.pageIndex * $event.pageSize)"
          />
        </div>
      </footer>
    }`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.tabs;
      :host {
        --icon: var(--al);
        container-type: inline-size;
      }
      :host-context([data-ngx-theme='academy-dark']) {
        --icon: var(--ad);
      }
      :host-context([data-ngx-theme='rewind-light']) {
        --icon: var(--rl);
      }
      :host-context([data-ngx-theme='rewind-dark']) {
        --icon: var(--rd);
      }
      header,
      footer,
      .lab-catalog__pages {
        display: flex;
        align-items: center;
        gap: 18px 32px;
        flex-wrap: wrap;
      }
      header {
        margin-bottom: 8px;
      }
      h2 {
        font-size: clamp(32px, 3.3cqi, 41px);
      }
      b {
        border-radius: var(--ngx-filter-radius);
        padding: 5px 13px;
        font-size: 14px;
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
      }
      input {
        font: inherit;
        background: var(--panel) var(--icon) 14px center / 18px no-repeat;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        height: 48px;
        padding: 0 12px 0 46px;
        margin-left: auto;
        width: min(428px, 45%);
        color: var(--ink);
      }
      input::placeholder {
        color: var(--muted);
      }
      section {
        padding-inline: 22px;
        margin: 24px 0 20px;
      }
      ngx-lab-row + ngx-lab-row {
        border-top: 1px solid var(--line);
      }
      footer {
        justify-content: space-between;
      }
      .lab-catalog__pages {
        padding: 4px 12px 4px 18px;
        color: var(--muted);
        font-size: 14px;
        box-shadow: none;
      }
      mat-paginator {
        background: none;
        --mat-paginator-container-text-size: 14px;
        --mat-paginator-container-text-font: var(--ngx-font-body);
      }
      .lab-catalog__empty {
        text-align: center;
        padding: 50px 0;
      }
      .lab-catalog__empty p {
        margin-block: 14px;
      }
      @container (max-width:760px) {
        header {
          justify-content: space-between;
          gap: 20px 8px;
        }
        input {
          width: 100%;
          font-size: 15px;
        }
        footer p,
        .lab-catalog__pages span {
          display: none;
        }
        .lab-catalog__pages,
        section.lab-ui__card {
          padding: 0;
          background: none;
          border: 0;
          box-shadow: none;
        }
        section {
          display: grid;
          gap: 16px;
        }
        ngx-lab-row + ngx-lab-row {
          border: 0;
        }
        mat-paginator {
          margin: auto;
        }
      }
    `,
  ],
})
export class LabCatalogComponent {
  readonly icons = [1, 2, 3, 4].map((n) => artwork('search-' + n));
  readonly labs = input.required<LabSummary[]>();
  readonly available = input<LabSummary[]>();
  readonly attempts = input.required<LabAttempt[]>();
  readonly busy = input(false);
  readonly search = input('');
  readonly start = output<string>();
  readonly searchChange = output<string>();
  readonly progress = signal(false);
  readonly offset = signal(0);
  private readonly mobile = toSignal(inject(BreakpointObserver).observe('(max-width: 760px)'));
  readonly size = computed(() => (this.mobile()?.matches ? 2 : 4));
  readonly total = computed(() => (this.available() ?? this.labs()).length);
  readonly active = computed(() => {
    const ids = new Set((this.available() ?? this.labs()).map((l) => l.labId));
    return new Set(
      this.attempts()
        .filter((a) => a.status === 'in-progress' && ids.has(a.labId))
        .map((a) => a.labId)
    );
  });
  readonly matches = computed(() =>
    this.progress() ? this.labs().filter((l) => this.active().has(l.labId)) : this.labs()
  );
  readonly page = computed(() =>
    Math.floor(Math.min(this.offset(), Math.max(0, this.matches().length - 1)) / this.size())
  );
  readonly rows = computed(() =>
    this.matches().slice(this.page() * this.size(), (this.page() + 1) * this.size())
  );
  find(value: string) {
    this.offset.set(0);
    this.searchChange.emit(value);
  }
  choose(active: boolean) {
    this.offset.set(0);
    this.progress.set(active);
  }
}
