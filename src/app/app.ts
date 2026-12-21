import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  ViewEncapsulation,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { LabNavigationComponent } from './features/coding-labs/components/journey/lab-navigation.component';
import { LabWorkshopBannerComponent } from './features/coding-labs/components/journey/lab-workshop-banner.component';
import { LabRequestStatusComponent } from './features/coding-labs/components/journey/lab-request-status.component';
import { LabWorkspaceViewModel } from './features/coding-labs/pages/journey/lab-workspace.view-model';
import { JourneyViewModel } from './features/coding-labs/pages/journey/journey.view-model';
import { JourneyContentComponent } from './features/coding-labs/pages/journey/journey-content.component';
@Component({
  selector: 'mfe-user-journey-coding-labs',
  host: { class: 'ngx-learner-theme' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [JourneyViewModel, LabWorkspaceViewModel],
  imports: [
    LabNavigationComponent,
    LabWorkshopBannerComponent,
    LabRequestStatusComponent,
    JourneyContentComponent,
  ],
  template: `
    <div class="lab-journey__journey ngx-design-system">
      <ngx-lab-navigation [view]="vm.view()" [busy]="vm.busy()" (navigate)="vm.navigate($event)" />
      <main #content tabindex="-1" [attr.aria-busy]="vm.loading() || vm.busy() || vm.detailLoading()">
        @if (vm.returnTo() && !vm.attempt()) {
          <ngx-lab-workshop-banner
            [name]="vm.workshopName()"
            [busy]="vm.busy()"
            (returnToWorkshop)="vm.returnToWorkshop()"
          />
        }
        <ngx-lab-request-status
          [loading]="vm.loading() || vm.detailLoading() || vm.openingAssignment()"
          [error]="vm.hasCommandError() ? '' : vm.error() || vm.detailError()"
          [refreshDisabled]="vm.loading() || vm.busy()"
          (refresh)="vm.refresh()"
        />
        <ngx-lab-journey-content />
      </main>
    </div>
  `,
  // Scope overrides for elements rendered inside the shared controls.
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      .lab-journey__journey.ngx-design-system {
        .ngx-button .ngx-button-decoration {
          display: none;
        }
        button.ngx-button[data-ngx-surface]:not(.lab-ui__link):not(.lab-ui__primary) {
          color: var(--ngx-color-on-action);
          background: var(--ngx-color-action);
          border: var(--ngx-action-border, none);
          box-shadow: var(--ngx-depth);
          &[data-ngx-surface='outline'] {
            color: var(--link);
            background: var(--panel);
            border: var(--ngx-rule-width) solid var(--ngx-color-outline);
            box-shadow: none;
          }
          &:disabled {
            color: var(--muted);
            background: var(--line);
            border-color: transparent;
            box-shadow: none;
            opacity: 0.62;
          }
        }
        button.ngx-button.lab-ui__link {
          color: var(--link);
          background: none;
        }
        .lab-ui__band button.ngx-button.lab-ui__link {
          color: white;
        }
        button.ngx-button:enabled:hover {
          filter: brightness(0.94);
        }
        ngx-lab-history ngx-status mat-chip[data-tone] {
          --mat-chip-container-height: 32px;
          --mat-chip-container-shape-radius: var(--ngx-filter-radius);
          --mat-chip-outline-width: 0;
          --mat-chip-elevated-container-color: var(--ngx-color-tint);
          --mat-chip-label-text-color: var(--tint-ink);
          &[data-tone='warning'] {
            --mat-chip-elevated-container-color: var(--ngx-color-accent);
            --mat-chip-label-text-color: var(--ngx-color-deep);
          }
          &[data-tone='success'] {
            --mat-chip-elevated-container-color: var(--ngx-color-mint);
          }
          span[aria-hidden='true'] {
            display: none;
          }
        }
        ngx-lab-result ngx-status mat-chip[data-tone] {
          --mat-chip-outline-width: 0;
          --mat-chip-container-height: 32px;
          text-transform: capitalize;
        }
        ngx-lab-result ngx-code-block .ngx-code-surface {
          border: 0;
          border-radius: var(--radius);
          overflow: hidden;
          header {
            background: var(--ngx-code-header);
          }
          pre {
            min-height: clamp(105px, 22cqi, 280px);
            line-height: 1.8;
            box-sizing: border-box;
          }
        }
        .lab-challenge__prompt {
          p:first-child {
            margin-top: 0;
          }
          ul {
            list-style: '✓   ';
            padding-left: 28px;
          }
          li::marker {
            color: var(--link);
          }
          li {
            margin: 6px 0;
          }
          img {
            max-width: 100%;
          }
        }
      }
    `,
    `
      mfe-user-journey-coding-labs {
        display: block;
        min-width: 0;
        width: 100%;
      }
      .lab-journey__journey {
        --ink: var(--ngx-color-text);
        --panel: var(--ngx-color-surface);
        --muted: var(--ngx-color-muted);
        --line: var(--ngx-color-border);
        --rule: var(--ngx-rule-width) solid var(--line);
        --radius: calc(var(--ngx-radius) + 2px);
        --link: var(--ngx-color-secondary);
        --tint-ink: var(--ink);
        --primary-soft: var(--ngx-color-tint);
        --on-primary-soft: var(--tint-ink);
        --on-error-soft: var(--ngx-color-error);
        --error-soft: var(--panel);
        --hero-size: 50px;
        --large: 46px;
        --content-width: calc(100% - 2 * clamp(18px, 6.66%, 96px));
        font: 400 16px/1.5 var(--ngx-font-body);
        background: var(--ngx-color-canvas);
        color: var(--ink);
        container-type: inline-size;
        min-height: 100dvh;
      }
      [data-ngx-theme^='rewind-'] .lab-journey__journey {
        --tint-ink: var(--ngx-color-deep);
        --hero-size: 42px;
        --large: 38px;
        --stripe: 8px;
        --band-cta: var(--ngx-color-accent);
        --band-border: var(--rule);
      }
      .lab-journey__journey > main {
        max-width: 1248px;
        margin: auto;
        width: var(--content-width);
        padding: clamp(22px, 2.2cqi, 32px) 0 48px;
        outline: none;
      }
      @container (max-width:720px) {
        .lab-journey__journey > main {
          width: calc(100% - 36px);
        }
      }
    `,
  ],
})
export class App {
  readonly vm = inject(JourneyViewModel);
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  private readonly viewKey = computed(
    () => `${this.vm.view()}/${this.vm.attempt()?._id ?? ''}/${this.vm.attempt()?.status ?? ''}`
  );
  constructor() {
    const injector = inject(Injector);
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    effect(() => {
      const key = this.viewKey();
      afterNextRender(
        () => {
          if (key !== this.viewKey()) return;
          this.content()?.nativeElement.focus({
            preventScroll: true,
          });
          host.nativeElement.scrollIntoView({ block: 'start' });
        },
        { injector }
      );
    });
  }
  @HostListener('window:beforeunload', ['$event'])
  protectDraft(event: BeforeUnloadEvent) {
    if (this.vm.dirty() && this.vm.attempt()?.status !== 'completed') {
      event.preventDefault();
      event.returnValue = '';
    }
  }
}
export default App;
