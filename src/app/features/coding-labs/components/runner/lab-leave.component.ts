import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  output,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';

@Component({
  selector: 'ngx-lab-leave',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxButton],
  template: ` <dialog
    #prompt
    class="lab-ui__card"
    aria-labelledby="leave-title"
    aria-describedby="leave-desc"
    (cancel)="decide.emit('cancel')"
  >
    <h2 id="leave-title">Save before leaving?</h2>
    <p id="leave-desc">
      Your latest edits haven’t been saved. Leaving now will restore your last saved version.
    </p>
    <div>
      <button class="lab-ui__link" autofocus (click)="decide.emit('cancel')">Keep editing</button>
      <button mat-button ngxButton surface="outline" motion="none" (click)="decide.emit('discard')">
        Discard edits
      </button>
      <button mat-flat-button ngxButton motion="none" (click)="decide.emit('save')">
        Save and leave
      </button>
    </div>
  </dialog>`,
  styles: [
    `
      @use '../../styles/shared' as ui;
      @include ui.foundation;
      @include ui.commands;
      dialog {
        padding: clamp(20px, 3cqi, 38px);
        width: min(610px, 92vw);
        color: var(--ink);
      }
      dialog::backdrop {
        background: color-mix(in srgb, var(--ngx-color-deep) 60%, transparent);
      }
      p {
        font-size: 17px;
        margin: 22px 0 32px;
      }
      div {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }
      .lab-ui__link {
        margin-right: auto;
      }
      @media (max-width: 560px) {
        button {
          width: 100%;
        }
      }
    `,
  ],
})
export class LabLeaveComponent implements AfterViewInit {
  readonly decide = output<'save' | 'cancel' | 'discard'>();
  private readonly prompt = viewChild.required<ElementRef<HTMLDialogElement>>('prompt');
  ngAfterViewInit() {
    this.prompt().nativeElement.showModal();
  }
}
