import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { NgxButton, NgxPanel, NgxStatus, NgxCodeBlock } from '@tmdjr/ngx-workshop-design-system';
import { LabRunnerComponent } from '../../src/app/features/coding-labs/components/runner/lab-runner.component';
import { LabResultComponent } from '../../src/app/features/coding-labs/components/result/lab-result.component';
import { LabCatalogComponent } from '../../src/app/features/coding-labs/components/catalog/lab-catalog.component';
import { LabHistoryComponent } from '../../src/app/features/coding-labs/components/history/lab-history.component';
import { LabWorkshopBannerComponent } from '../../src/app/features/coding-labs/components/journey/lab-workshop-banner.component';
import { LabRequestStatusComponent } from '../../src/app/features/coding-labs/components/journey/lab-request-status.component';
import { JourneyContentComponent } from '../../src/app/features/coding-labs/pages/journey/journey-content.component';
import { JourneyViewModel } from '../../src/app/features/coding-labs/pages/journey/journey.view-model';
import { LabAttempt, LabView } from '../../src/app/features/coding-labs/models/coding-labs.models';
import { attempt, content, lab } from '../fixtures/labs';

@Component({
  imports: [MatButtonModule, NgxPanel],
  template: `<ngx-panel heading="Standalone lab" background="solid">
    <button mat-flat-button>Start lab</button>
  </ngx-panel>`,
})
class StandaloneLabTheme {}

const longNames = [
  'Build and revisit a solution with a very long descriptive workshop and coding lab title',
  'UnbrokenWorkshopAndCodingLabTitle'.repeat(8),
];

function expectTextFits(container: HTMLElement, label: HTMLElement) {
  const bounds = container.getBoundingClientRect();
  expect(container.isConnected).toBeTrue();
  expect(bounds.width).toBeGreaterThan(0);
  expect(bounds.height).toBeGreaterThan(0);
  expect(label.textContent?.trim().length).toBeGreaterThan(0);
  const range = document.createRange();
  range.selectNodeContents(label);
  const rectangles = Array.from(range.getClientRects())
    .filter(rect => rect.width > 0 && rect.height > 0);
  expect(rectangles.length).toBeGreaterThan(0);
  for (const rect of rectangles) {
    expect(rect.left).toBeGreaterThanOrEqual(bounds.left - 1);
    expect(rect.right).toBeLessThanOrEqual(bounds.right + 1);
    expect(rect.top).toBeGreaterThanOrEqual(bounds.top - 1);
    expect(rect.bottom).toBeLessThanOrEqual(bounds.bottom + 1);
  }
  expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth + 1);
}

function expectCommand<T>(fixture: ComponentFixture<T>, button: HTMLButtonElement) {
  const debug = fixture.debugElement.queryAll(By.directive(NgxButton))
    .find(element => element.nativeElement === button);
  expect(debug).withContext(button.textContent ?? '').toBeDefined();
  if (!debug) throw new Error('The lifecycle command has no NgxButton instance');
  expect(debug.injector.get(NgxButton)).toBeInstanceOf(NgxButton);
  expect(debug.nativeElement).toBe(button);
  expect(debug.injector.get(MatButton).disabled).toBe(button.disabled);
  expect(button.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
  const label = button.querySelector<HTMLElement>('.mdc-button__label');
  if (!label) throw new Error('The lifecycle command has no Material label');
  expect(getComputedStyle(button).whiteSpace).toBe('normal');
  expect(getComputedStyle(button).visibility).toBe('visible');
  expectTextFits(button, label);
  const host = fixture.nativeElement as HTMLElement;
  const bounds = button.getBoundingClientRect();
  const hostBounds = host.getBoundingClientRect();
  expect(bounds.left).toBeGreaterThanOrEqual(hostBounds.left - 1);
  expect(bounds.right).toBeLessThanOrEqual(hostBounds.right + 1);
}

describe('Coding-lab design-system integration', () => {
  let previousTheme: string | null;

  beforeEach(() => {
    previousTheme = document.documentElement.getAttribute('data-ngx-theme');
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  afterEach(() => {
    if (previousTheme === null) document.documentElement.removeAttribute('data-ngx-theme');
    else document.documentElement.setAttribute('data-ngx-theme', previousTheme);
  });

  it('uses the released standalone palettes with matching Material roles in both schemes', () => {
    const fixture = TestBed.createComponent(StandaloneLabTheme);
    fixture.detectChanges();
    const palettes = [
      ['neon', 'dark'], ['neutral', 'dark'], ['light', 'light'],
      ['amber-light', 'light'], ['amber', 'dark'],
      ['teal-light', 'light'], ['teal-dark', 'dark'],
      ['nasa-light', 'light'], ['nasa-dark', 'dark'],
      ['reeses-light', 'light'], ['reeses-dark', 'dark'],
    ];
    const colors = new Set<string>();
    for (const [theme, scheme] of palettes) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      const root = getComputedStyle(document.documentElement);
      const button = getComputedStyle(fixture.nativeElement.querySelector('button'));
      const primary = root.getPropertyValue('--ngx-color-primary').trim();
      expect(primary).not.toBe('');
      colors.add(primary);
      expect(button.getPropertyValue('--mat-sys-primary').trim()).toBe(primary);
      expect(button.colorScheme).toBe(scheme);
    }
    expect(colors.size).toBe(11);
  });

  it('retains start/resume intent, difficulty and the active-attempt status with narrow long names', async () => {
    const fixture = TestBed.createComponent(LabCatalogComponent);
    fixture.componentRef.setInput('labs', [lab]);
    fixture.componentRef.setInput('attempts', []);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('h3')?.textContent).toBe(lab.title);
    expect(host.textContent?.match(/intro/g)?.length).toBe(1);
    expect(host.querySelector('ngx-status')).toBeNull();
    expect(host.textContent).toContain('Start lab');
    host.style.width = '260px';
    const start = spyOn(fixture.componentInstance.start, 'emit');
    const button = host.querySelector<HTMLButtonElement>('article button')!;
    expect(button.disabled).toBeFalse();
    button.focus();
    expect(document.activeElement).toBe(button);
    button.click();
    expect(start).toHaveBeenCalledOnceWith(lab.labId);
    fixture.componentRef.setInput('attempts', [attempt]);
    fixture.detectChanges();
    expect(host.textContent?.match(/intro/g)?.length).toBe(1);
    expect(host.querySelector('article')?.textContent?.match(/In progress/g)?.length).toBe(1);
    expect(host.textContent).toContain('Resume lab');
    expect(host.querySelector('article button')).toBe(button);
    button.click();
    expect(start.calls.allArgs()).toEqual([[lab.labId], [lab.labId]]);
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const title of longNames) {
        fixture.componentRef.setInput('labs', [{ ...lab, title }]);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(host.querySelector('article')?.getAttribute('aria-label')).toBe(title);
        expectTextFits(host, host.querySelector<HTMLElement>('h3')!);
        expectCommand(fixture, button);
      }
    }
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(button.disabled).toBeTrue();
    expectCommand(fixture, button);
    button.click();
    expect(start).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('labs', [{ ...lab, difficulty: undefined }]);
    fixture.componentRef.setInput('attempts', []);
    fixture.detectChanges();
    expect(host.textContent?.match(/Practice/g)?.length).toBe(1);
    fixture.componentRef.setInput('busy', false);
    fixture.detectChanges();
    expect(host.querySelector('article button')).toBe(button);
    expect(button.disabled).toBeFalse();
    expect(button.textContent).toContain('Start lab');
    fixture.componentRef.setInput('labs', []);
    fixture.detectChanges();
    expect(host.querySelector('article button')).toBeNull();
    expect(host.textContent).toContain('New challenges are on their way');
  });

  it('keeps the live editor mounted and preserves save/submit intent and disabled states', async () => {
    const fixture = TestBed.createComponent(LabRunnerComponent);
    fixture.componentRef.setInput('attempt', attempt);
    fixture.componentRef.setInput('content', {
      ...content,
      sampleTests: [{ name: 'Example', input: [1, 2], expected: 3 }],
    });
    fixture.componentRef.setInput('code', attempt.code);
    fixture.componentRef.setInput('dirty', true);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const editor = host.querySelector('.cm-editor');
    expect(editor).toBeTruthy();
    expect(host.querySelectorAll('td')[0].textContent).toContain('solve([1,2])');
    expect(host.querySelectorAll('td')[1].textContent).toContain('3');
    const instructions = host.querySelector<HTMLElement>('[aria-label="Challenge instructions"]')!;
    expect(instructions.tabIndex).toBe(0);
    instructions.focus();
    expect(document.activeElement).toBe(instructions);
    expect(host.querySelector('table')?.getAttribute('aria-label')).toBe('Sample tests');
    const save = spyOn(fixture.componentInstance.save, 'emit');
    const submit = spyOn(fixture.componentInstance.submit, 'emit');
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button'));
    const saveButton = buttons.find(button => button.textContent?.includes('Save progress'))!;
    const submitButton = buttons.find(button => button.textContent?.includes('Submit solution'))!;
    const backButton = buttons.find(button => button.textContent?.includes('Back to labs'))!;
    const back = spyOn(fixture.componentInstance.back, 'emit');
    host.style.width = '260px';
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const title of longNames) {
        fixture.componentRef.setInput('attempt', { ...attempt, title });
        fixture.detectChanges();
        await fixture.whenStable();
        expect(host.querySelector('h1')?.textContent).toBe(title);
        expectTextFits(host, host.querySelector<HTMLElement>('h1')!);
        for (const button of [backButton, saveButton, submitButton]) expectCommand(fixture, button);
      }
    }
    saveButton.focus();
    expect(document.activeElement).toBe(saveButton);
    for (const button of [backButton, saveButton, submitButton]) expect(button.disabled).toBeFalse();
    backButton.click();
    saveButton.click();
    submitButton.click();
    expect(back).toHaveBeenCalledOnceWith();
    expect(save).toHaveBeenCalledOnceWith();
    expect(submit).toHaveBeenCalledOnceWith();
    expect(host.textContent).toContain('Unsaved changes');
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(saveButton.disabled).toBeTrue();
    expect(submitButton.disabled).toBeTrue();
    expect(backButton.disabled).toBeTrue();
    expect(submitButton.textContent).toContain('Working…');
    for (const button of [backButton, saveButton, submitButton]) {
      expectCommand(fixture, button);
      button.click();
      expect(button.isConnected).toBeTrue();
    }
    expect(back).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.cm-editor')).toBe(editor);
    expect(host.querySelector('.cm-content')?.getAttribute('contenteditable')).toBe('false');
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('dirty', false);
    fixture.componentRef.setInput('saved', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.textContent).toContain('Progress saved');
    expect(saveButton.disabled).toBeTrue();
    expect(submitButton.disabled).toBeFalse();
    expect(backButton.disabled).toBeFalse();
    expect(submitButton.textContent).toContain('Submit solution');
    expect(host.querySelector('.lab-runner__actions button')).toBe(saveButton);
    saveButton.click();
    expect(save).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('dirty', true);
    fixture.componentRef.setInput('code', ' \n ');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(saveButton.disabled).toBeFalse();
    expect(submitButton.disabled).toBeTrue();
    submitButton.click();
    expect(submit).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('code', attempt.code);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(submitButton.disabled).toBeFalse();
    submitButton.focus();
    expect(document.activeElement).toBe(submitButton);
    expect(host.querySelector('.cm-editor')).toBe(editor);
  });

  it('renders persisted result code and feedback with retry/back intent unchanged', async () => {
    const fixture = TestBed.createComponent(LabResultComponent);
    const source = '<img src=x onerror=alert(1)>\nfunction solve() { return 3; }';
    fixture.componentRef.setInput('attempt', {
      ...attempt, status: 'completed', code: source,
      result: {
        passed: false, passedTests: 1, totalTests: 2, durationMs: 10,
        results: [{ name: 'Example', status: 'failed', message: 'Try another approach.' }],
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const code = fixture.debugElement.query(By.directive(NgxCodeBlock)).componentInstance as NgxCodeBlock;
    expect(code.code()).toBe(source);
    expect(host.querySelector('pre code')?.textContent).toBe(source);
    const region = host.querySelector<HTMLElement>('pre')!;
    expect(region.tabIndex).toBe(0);
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Submitted solution code');
    region.focus();
    expect(document.activeElement).toBe(region);
    expect(host.querySelector('img')).toBeNull();
    const status = fixture.debugElement.query(By.directive(NgxStatus)).componentInstance as NgxStatus;
    expect(status.label()).toBe('failed');
    expect(status.tone()).toBe('error');
    expect(host.textContent).toContain('Try another approach.');
    const retry = spyOn(fixture.componentInstance.retry, 'emit');
    const back = spyOn(fixture.componentInstance.back, 'emit');
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button'));
    const retryButton = buttons.find(button => button.textContent?.includes('Retry lab'))!;
    const backButton = buttons.find(button => button.textContent?.includes('Back to history'))!;
    host.style.width = '260px';
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const title of longNames) {
        fixture.componentRef.setInput('attempt', { ...fixture.componentInstance.attempt(), title });
        fixture.detectChanges();
        await fixture.whenStable();
        expect(host.querySelector('.lab-result__summary p')?.textContent).toContain(title);
        expectTextFits(host, host.querySelector<HTMLElement>('.lab-result__summary p')!);
        expectCommand(fixture, retryButton);
        expectCommand(fixture, backButton);
      }
    }
    retryButton.focus();
    expect(document.activeElement).toBe(retryButton);
    expect(retryButton.disabled).toBeFalse();
    expect(backButton.disabled).toBeFalse();
    retryButton.click();
    backButton.click();
    expect(retry).toHaveBeenCalledOnceWith(attempt.labId);
    expect(back).toHaveBeenCalledOnceWith();
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(retryButton.disabled).toBeTrue();
    expect(backButton.disabled).toBeFalse();
    expectCommand(fixture, retryButton);
    retryButton.click();
    backButton.click();
    expect(retry).toHaveBeenCalledTimes(1);
    expect(back).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('attempt', {
      ...fixture.componentInstance.attempt(),
      result: { passed: true, passedTests: 2, totalTests: 2, durationMs: 10, results: [] },
    });
    fixture.detectChanges();
    expect(host.textContent).toContain('You solved it!');
    expect(host.querySelector('.lab-result__summary button.lab-ui__link')).toBe(retryButton);
    expect(retryButton.disabled).toBeFalse();
    retryButton.click();
    expect(retry.calls.allArgs()).toEqual([[attempt.labId], [attempt.labId]]);
    expect(code.code()).toBe(source);
  });

  it('retains original history payloads, passed/practice states and every busy guard with long names', async () => {
    const fixture = TestBed.createComponent(LabHistoryComponent);
    const passed: LabAttempt = {
      ...attempt, _id: 'passed', labId: 'passed-lab', status: 'completed',
      result: { passed: true, passedTests: 2, totalTests: 2, durationMs: 10, results: [] },
    };
    const failed: LabAttempt = {
      ...passed, _id: 'failed', labId: 'failed-lab',
      result: { passed: false, passedTests: 1, totalTests: 2, durationMs: 10, results: [] },
    };
    const attempts = [attempt, passed, failed];
    fixture.componentRef.setInput('attempts', attempts);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '260px';
    const open = spyOn(fixture.componentInstance.open, 'emit');
    const retry = spyOn(fixture.componentInstance.retry, 'emit');
    const rows = Array.from(host.querySelectorAll('article'));
    expect(rows.length).toBe(3);
    const labels = ['In progress', 'Passed', 'Needs practice'];
    const statuses = fixture.debugElement.queryAll(By.directive(NgxStatus))
      .map(element => element.componentInstance as NgxStatus);
    expect(statuses.map(status => status.label())).toEqual(labels);
    expect(statuses.map(status => status.tone())).toEqual(['info', 'success', 'warning']);
    rows.forEach((row, index) => {
      const status = row.querySelector('ngx-status')!;
      expect(status.textContent).toContain(labels[index]);
      expect(status.querySelector('[aria-hidden="true"]')).not.toBeNull();
    });
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('article button'));
    expect(buttons.length).toBe(5);
    for (const button of buttons) {
      expect(button.disabled).toBeFalse();
      button.focus();
      expect(document.activeElement).toBe(button);
      button.click();
    }
    expect(open.calls.allArgs()).toEqual(attempts.map(item => [item]));
    expect(open.calls.argsFor(0)[0]).toBe(attempt);
    expect(open.calls.argsFor(1)[0]).toBe(passed);
    expect(open.calls.argsFor(2)[0]).toBe(failed);
    expect(retry.calls.allArgs()).toEqual([[passed.labId], [failed.labId]]);
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const title of longNames) {
        fixture.componentRef.setInput('attempts', attempts.map(item => ({ ...item, title })));
        fixture.detectChanges();
        await fixture.whenStable();
        for (const row of rows) {
          const titleElement = row.querySelector<HTMLElement>('.lab-ui__row-title strong')!;
          expect(titleElement.textContent).toBe(title);
          expectTextFits(row.querySelector<HTMLElement>('.lab-ui__row-title')!, titleElement);
        }
        for (const button of buttons) expectCommand(fixture, button);
      }
    }
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    for (const button of buttons) {
      expect(button.disabled).toBeTrue();
      expectCommand(fixture, button);
      button.click();
    }
    expect(open).toHaveBeenCalledTimes(3);
    expect(retry).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('busy', false);
    fixture.detectChanges();
    expect(Array.from(host.querySelectorAll('article button'))).toEqual(buttons);
    for (const button of buttons) expect(button.disabled).toBeFalse();
    fixture.componentRef.setInput('attempts', []);
    fixture.detectChanges();
    expect(host.querySelector('article button')).toBeNull();
    expect(host.textContent).toContain('Your first lab starts here');
  });

  it('retains workshop return intent and busy protection beside narrow long workshop names', async () => {
    const fixture = TestBed.createComponent(LabWorkshopBannerComponent);
    fixture.componentRef.setInput('name', longNames[0]);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '260px';
    const button = host.querySelector<HTMLButtonElement>('button')!;
    const returned = spyOn(fixture.componentInstance.returnToWorkshop, 'emit');
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const name of longNames) {
        fixture.componentRef.setInput('name', name);
        fixture.detectChanges();
        await fixture.whenStable();
        const title = host.querySelector<HTMLElement>('strong')!;
        expect(title.textContent).toBe(name);
        expectTextFits(title, title);
        expectCommand(fixture, button);
      }
    }
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.disabled).toBeFalse();
    button.click();
    expect(returned).toHaveBeenCalledOnceWith();
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(button.disabled).toBeTrue();
    expectCommand(fixture, button);
    button.click();
    expect(returned).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('busy', false);
    fixture.detectChanges();
    expect(host.querySelector('button')).toBe(button);
    expect(button.disabled).toBeFalse();
  });

  it('keeps recoverable alerts, refresh guards and loading announcements without narrow clipping', async () => {
    const fixture = TestBed.createComponent(LabRequestStatusComponent);
    fixture.componentRef.setInput('error', longNames[0]);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '260px';
    const button = host.querySelector<HTMLButtonElement>('button')!;
    const refresh = spyOn(fixture.componentInstance.refresh, 'emit');
    expect(host.querySelector('[role="status"] mat-progress-bar')?.getAttribute('aria-label'))
      .toBe('Loading coding labs');
    for (const theme of ['academy-light', 'academy-dark', 'rewind-light', 'rewind-dark']) {
      document.documentElement.setAttribute('data-ngx-theme', theme);
      for (const error of longNames) {
        fixture.componentRef.setInput('error', error);
        fixture.detectChanges();
        await fixture.whenStable();
        const paragraph = host.querySelector<HTMLElement>('[role="alert"] p')!;
        expect(paragraph.textContent).toBe(error);
        expectTextFits(paragraph, paragraph);
        expectCommand(fixture, button);
      }
    }
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.disabled).toBeFalse();
    button.click();
    expect(refresh).toHaveBeenCalledOnceWith();
    fixture.componentRef.setInput('refreshDisabled', true);
    fixture.detectChanges();
    expect(button.disabled).toBeTrue();
    expectCommand(fixture, button);
    button.click();
    expect(refresh).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('refreshDisabled', false);
    fixture.detectChanges();
    expect(host.querySelector('button')).toBe(button);
    expect(button.disabled).toBeFalse();
    button.click();
    expect(refresh).toHaveBeenCalledTimes(2);
    fixture.componentRef.setInput('error', '');
    fixture.componentRef.setInput('loading', false);
    fixture.detectChanges();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelector('[role="status"]')).toBeNull();
    expect(button.isConnected).toBeFalse();
  });

  for (const missing of [false, true]) {
    it(`retains Explore all labs intent in the ${missing ? 'unavailable' : 'scoped catalog'} branch`, async () => {
      const vm: Pick<JourneyViewModel,
        'view' | 'loading' | 'openingAssignment' | 'missingLab' | 'labId' |
        'available' | 'filtered' | 'attempts' | 'busy' | 'search' | 'showAllLabs' | 'setSearch' | 'start'
      > = {
        view: signal<LabView>('explore'), loading: signal(false), openingAssignment: signal(false),
        missingLab: signal(missing), labId: signal(lab.labId), filtered: signal([lab]), available: signal([lab]),
        attempts: signal([]), busy: signal(false), search: signal(''),
        showAllLabs: jasmine.createSpy('showAllLabs'), setSearch: jasmine.createSpy('setSearch'),
        start: jasmine.createSpy('start'),
      };
      TestBed.configureTestingModule({ providers: [{ provide: JourneyViewModel, useValue: vm }] });
      const fixture = TestBed.createComponent(JourneyContentComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement;
      host.style.width = '260px';
      const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button'));
      const button = buttons.find(item => item.textContent?.includes('Explore all labs'))!;
      expect(button).toBeDefined();
      expectCommand(fixture, button);
      expect(button.disabled).toBeFalse();
      if (missing) expect(host.querySelector('[role="status"]')?.textContent).toContain('Workshop lab unavailable');
      button.focus();
      expect(document.activeElement).toBe(button);
      button.click();
      expect(vm.showAllLabs).toHaveBeenCalledOnceWith();
      expect(vm.start).not.toHaveBeenCalled();
    });
  }

  for (const status of ['passed', 'failed', 'error', 'timeout'] as const) {
    it(`preserves the contract meaning of ${status} sample feedback`, () => {
      const fixture = TestBed.createComponent(LabResultComponent);
      fixture.componentRef.setInput('attempt', {
        ...attempt, status: 'completed',
        result: {
          passed: status === 'passed', passedTests: status === 'passed' ? 1 : 0,
          totalTests: 1, durationMs: 10, results: [{ name: 'Example', status }],
        },
      });
      fixture.detectChanges();
      const feedback = fixture.debugElement.query(By.directive(NgxStatus)).componentInstance as NgxStatus;
      expect(feedback.label()).toBe(status);
      expect(feedback.tone()).toBe(status === 'passed' ? 'success' : 'error');
    });
  }
});
