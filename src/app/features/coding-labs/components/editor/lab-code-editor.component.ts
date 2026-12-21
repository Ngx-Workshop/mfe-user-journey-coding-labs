import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  signal,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword], color: 'var(--ngx-code-pink)' },
  { tag: [tags.string, tags.typeName, tags.bool], color: 'var(--ngx-code-green)' },
  { tag: [tags.function(tags.variableName), tags.number], color: 'var(--ngx-code-yellow)' },
  { tag: tags.comment, color: 'var(--ngx-code-comment)' },
]);
@Component({
  selector: 'ngx-lab-code-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <header>
      <b>{{ language() === 'typescript' ? 'TS' : 'JS' }}</b
      ><span>{{ file() }}.{{ language() === 'typescript' ? 'ts' : 'js' }}</span
      ><span>{{ language() === 'typescript' ? 'TypeScript' : 'JavaScript' }}</span>
    </header>
    <div class="lab-editor__host" #editor></div>
    <footer>
      <span>Ln {{ line() }} &nbsp; Col {{ column() }}</span
      ><span>Spaces &nbsp; 2 &nbsp; / &nbsp; UTF-8</span>
    </footer>`,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        border-radius: var(--radius);
        overflow: hidden;
        background: var(--ngx-code-header);
        color: var(--ngx-code-foreground);
        font: 14px/1.5 var(--ngx-code-font);
        color-scheme: dark;
      }
      :host:focus-within {
        outline: 3px solid var(--link);
        outline-offset: 2px;
      }
      header,
      footer {
        display: flex;
        align-items: center;
        gap: 8px 18px;
        padding: 12px 18px;
        flex-wrap: wrap;
      }
      header {
        min-height: 52px;
        box-sizing: border-box;
      }
      b {
        color: var(--ngx-code-yellow);
      }
      span:last-child {
        margin-left: auto;
      }
      footer {
        font-size: 13px;
      }
      @container (max-width:720px) {
        header,
        footer {
          gap: 8px;
          padding-inline: 12px;
        }
        footer {
          font-size: 12px;
        }
      }
    `,
  ],
})
export class LabCodeEditorComponent implements AfterViewInit, OnDestroy {
  readonly file = input('solution');
  readonly line = signal(1);
  readonly column = signal(1);
  readonly code = input.required<string>();
  readonly language = input.required<string>();
  readonly readOnly = input(false);
  readonly changed = output<string>();
  private readonly element = viewChild.required<ElementRef<HTMLElement>>('editor');
  private editor?: EditorView;
  private readonly editability = new Compartment();
  constructor() {
    effect(() => {
      const code = this.code();
      if (this.editor && code !== this.editor.state.doc.toString())
        this.editor.dispatch({
          changes: {
            from: 0,
            to: this.editor.state.doc.length,
            insert: code,
          },
        });
    });
    effect(() => {
      const readOnly = this.readOnly();
      if (this.editor)
        this.editor.dispatch({
          effects: this.editability.reconfigure([
            EditorState.readOnly.of(readOnly),
            EditorView.editable.of(!readOnly),
          ]),
        });
    });
  }
  ngAfterViewInit() {
    this.editor = new EditorView({
      parent: this.element().nativeElement,
      state: EditorState.create({
        doc: this.code(),
        extensions: [
          this.editability.of([
            EditorState.readOnly.of(this.readOnly()),
            EditorView.editable.of(!this.readOnly()),
          ]),
          lineNumbers(),
          history(),
          drawSelection(),
          highlightActiveLine(),
          javascript({
            typescript: this.language() === 'typescript',
          }),
          syntaxHighlighting(highlight),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({
            'aria-label': 'Lab solution code',
            'aria-describedby': 'lab-editor-help',
          }),
          EditorView.theme({
            '&': {
              backgroundColor: 'var(--ngx-code-background)',
              color: 'var(--ngx-code-foreground)',
              fontSize: 'clamp(13px,1.25cqi,15px)',
            },
            '.cm-content': {
              minHeight: 'clamp(195px,24cqi,287px)',
              fontFamily: 'var(--ngx-code-font)',
              padding: '16px 0',
            },
            '.cm-scroller': {
              overflow: 'auto',
              fontFamily: 'var(--ngx-code-font)',
              lineHeight: '2',
              maxHeight: '60vh',
            },
            '.cm-gutters': {
              backgroundColor: 'var(--ngx-code-background)',
              color: 'var(--ngx-code-muted)',
              border: 'none',
            },
            '.cm-activeLine': { backgroundColor: 'var(--ngx-code-header)' },
            '.cm-cursor': { borderLeftColor: 'var(--ngx-code-foreground)' },
            '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
              backgroundColor: 'var(--ngx-code-selection)',
            },
            '.cm-activeLineGutter': {
              backgroundColor: 'var(--ngx-code-header)',
            },
          }),
          EditorView.updateListener.of((update) => {
            const pos = update.state.selection.main.head;
            const line = update.state.doc.lineAt(pos);
            this.line.set(line.number);
            this.column.set(pos - line.from + 1);
            if (update.docChanged) this.changed.emit(update.state.doc.toString());
          }),
        ],
      }),
    });
  }
  ngOnDestroy() {
    this.editor?.destroy();
  }
}
