import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { App } from '../../src/app/app';
import { lab, attempt } from '../fixtures/labs';

describe('Learner coding journey', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('shows published labs, progress counts and local search', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/api/coding-labs/published-labs').flush([lab]);
    http
      .expectOne('/api/user-metadata/coding-lab-attempts')
      .flush([attempt]);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain(
      attempt.title
    );
    expect(element.textContent).toContain('Sum an array');
    expect(element.textContent).toContain('Resume lab');
    const search = element.querySelector('input')!;
    search.value = 'Missing';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.textContent).toContain('No matching labs');
  });
  it('shows recoverable failure, refresh and an honest empty state', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('mat-progress-bar')
    ).toBeTruthy();
    http
      .expectOne('/api/user-metadata/coding-lab-attempts')
      .flush([]);
    http
      .expectOne('/api/coding-labs/published-labs')
      .flush({}, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[role="alert"]')
    ).toBeTruthy();
    const refresh = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        'button'
      )
    ).find((b) => b.textContent?.includes('Try again'))!;
    refresh.click();
    http.expectOne('/api/coding-labs/published-labs').flush([]);
    http
      .expectOne('/api/user-metadata/coding-lab-attempts')
      .flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'New challenges are on their way'
    );
  });
  it('searches beyond page one and combines search with draft filtering', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const labs = Array.from({length:9}, (_,i) => ({
      ...lab, title: 'Exercise ' + i, labId: String(i), tags: [i===8?'Streams':'Events']
    }));
    http.expectOne('/api/coding-labs/published-labs').flush(labs);
    http.expectOne('/api/user-metadata/coding-lab-attempts').flush([{...attempt,labId:'7'}]);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const rows = () => Array.from(host.querySelectorAll('article h3')).map(h=>h.textContent);
    const next = host.querySelector<HTMLButtonElement>('.mat-mdc-paginator-navigation-next')!;
    expect(rows()[0]).toBe('Exercise 0');
    next.click();
    fixture.detectChanges();
    expect(rows()[0]).not.toBe('Exercise 0');
    const field = host.querySelector('input')!;
    field.value=' sTrEams ';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(rows()).toEqual(['Exercise 8']);
    host.querySelector<HTMLButtonElement>('button[aria-pressed="false"]')!.click();
    fixture.detectChanges();
    expect(rows()).toEqual([]);
    host.querySelector<HTMLButtonElement>('.lab-catalog__empty button')!.click();
    fixture.detectChanges();
    expect(rows()).toEqual(['Exercise 7']);
    expect(document.activeElement).toBe(field);
  });
});
