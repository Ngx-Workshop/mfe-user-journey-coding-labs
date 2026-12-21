import {
  EnvironmentInjector,
  createEnvironmentInjector,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { LabWorkspaceViewModel } from '../../../../../../src/app/features/coding-labs/pages/journey/lab-workspace.view-model';
import { CodingLabsStore } from '../../../../../../src/app/features/coding-labs/state/coding-labs.store';
import { attempt, content } from '../../../../../fixtures/labs';

describe('Scoped lab workspace', () => {
  let http: HttpTestingController;
  let firstScope: EnvironmentInjector | null;
  let secondScope: EnvironmentInjector;
  let first: LabWorkspaceViewModel;
  let second: LabWorkspaceViewModel;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const parent = TestBed.inject(EnvironmentInjector);
    firstScope = createEnvironmentInjector(
      [LabWorkspaceViewModel],
      parent
    );
    secondScope = createEnvironmentInjector(
      [LabWorkspaceViewModel],
      parent
    );
    first = firstScope.get(LabWorkspaceViewModel);
    second = secondScope.get(LabWorkspaceViewModel);
  });
  afterEach(() => {
    firstScope?.destroy();
    secondScope.destroy();
    http.verify();
  });
  function load(vm: LabWorkspaceViewModel) {
    vm.load(attempt._id).subscribe();
    http
      .expectOne('/api/user-metadata/coding-lab-attempts/attempt')
      .flush(attempt);
    http
      .expectOne(
        '/api/coding-labs/published-labs/abc?versionId=version'
      )
      .flush(content);
  }
  it('keeps drafts isolated while both scopes share authoritative saved progress', () => {
    load(first);
    load(second);
    first.edit('first scope draft');
    expect(second.code()).toBe(attempt.code);
    expect(second.dirty()).toBeFalse();
    first.save();
    http
      .expectOne('/api/user-metadata/coding-lab-attempts/attempt')
      .flush({ ...attempt, code: 'first scope draft', revision: 1 });
    expect(
      TestBed.inject(CodingLabsStore).attempts()[0].revision
    ).toBe(1);
    expect(second.code()).toBe(attempt.code);
    expect(first.dirty()).toBeFalse();
  });
  it('blocks another scope during a transaction and cancels commands on scope destruction', () => {
    load(first);
    load(second);
    first.edit('solution');
    first.submit(null);
    const save = http.expectOne(
      '/api/user-metadata/coding-lab-attempts/attempt'
    );
    second.save();
    http.expectNone('/api/user-metadata/coding-lab-attempts/attempt');
    firstScope!.destroy();
    firstScope = null;
    expect(save.cancelled).toBeTrue();
    expect(TestBed.inject(CodingLabsStore).busy()).toBeFalse();
    first.submit(null);
    http.expectNone('/api/user-metadata/coding-lab-attempts/attempt');
    second.save();
    http
      .expectOne('/api/user-metadata/coding-lab-attempts/attempt')
      .flush(attempt);
  });
  it('distinguishes failed saves from grading failures and retries the saved revision', () => {
    const path = '/api/user-metadata/coding-lab-attempts/attempt';
    const failure = { status: 503, statusText: 'Unavailable' };
    load(first);
    first.edit('draft');
    first.submit(null);
    expect(first.phase()).toBe('save');
    http.expectOne(path).flush({}, failure);
    expect(first.failure()).toBe('save');
    expect(first.dirty()).toBeTrue();
    expect(first.code()).toBe('draft');
    first.edit(attempt.code);
    expect(first.failure()).toBeNull();
    first.edit('draft');
    first.submit(null);
    http.expectOne(path).flush({ ...attempt, code: 'draft', revision: 2 });
    expect(first.phase()).toBe('submit');
    http.expectOne(path + '/submit').flush({}, failure);
    expect(first.failure()).toBe('submit');
    expect(first.dirty()).toBeFalse();
    first.edit('revised');
    expect(first.failure()).toBeNull();
    first.edit('draft');
    expect(first.failure()).toBe('submit');
    first.submit(null);
    const retry = http.expectOne(path + '/submit');
    expect(retry.request.body).toEqual({ code: 'draft', revision: 2 });
    retry.flush({ ...attempt, code: 'draft', status: 'completed' });
    expect(first.failure()).toBeNull();
    expect(first.phase()).toBeNull();
  });
});
