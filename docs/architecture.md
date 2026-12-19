# Learner coding labs architecture

Updated 2026-10-11. This remote owns published lab discovery, a coding workspace, saved progress, server-scored results, history and retry. Authoring remains in mfe-user-journey-admin-coding-labs. Coding service owns challenge definitions and grading; user metadata owns authenticated attempt persistence.

## Source map and flow

`src/app/features/coding-labs`: stateless `api/`, generated DTO snapshots in `models/`, singleton `state/`, scoped `pages/journey/` journey and workspace view models, focused `components/` (hero/catalog/history/editor/runner/result), shared theme `styles/`, user errors in `utils/`. Tests mirror production under `testing/app`; fixtures are test-only.

HTTP → store → scoped view model → OnPush presentation. Angular routes `explore`, `history`, `attempts/:attemptId` and `results/:attemptId` own navigation and reload. Route data selects the view; path parameters select the attempt. Settled NavigationEnd snapshots avoid mixing old and new route state. Server attempt status reconciles workspace/result paths using replaceUrl. Legacy empty/hello-world entry links migrate view/attempt query parameters to paths while preserving workshop context. Replaceable reads use switchMap; duplicate-sensitive commands use exhaustMap. Submission first saves edited code, then grades using the saved revision. The store holds one busy transaction across ordered save/submit and emits the saved revision before grading so failures can retry using authoritative progress. Conflicts retain local code; refresh requires confirmation before replacing unsaved edits. A route exit guard, same-route activation guard and beforeunload protect unsaved work; active writes block route exits. A root navigation coordinator holds only the active scoped VM callback and clears it on destruction. Button navigation confirms once. Scoped drafts survive query navigation; accepting an exit to another page discards its unsaved draft without placing it in singleton state or browser storage.

CodeMirror owns only the editor view, emits code changes and releases resources on destruction. Tab remains available for keyboard navigation. Markdown uses Angular sanitized innerHTML with no trust bypass. Completed results need only the persisted attempt, so archiving a lab does not hide historical solutions. Retry uses current publication or resumes an existing unfinished attempt, preserving prior results.

## Federation and providers

Preserved named/default App, named Routes, ./Component, ./Routes, remoteEntry.js, mfe-user-journey-coding-labs identity and Angular 21.1 shared compatibility. Standalone bootstrap renders a lightweight RouterOutlet root; appConfig provides HttpClient and Router; federated consumers use host providers/session interceptors/theme. Existing production webpack concatenation repair remains. No remote nesting.

### Design-system slice

The official `@tmdjr/ngx-workshop-design-system` 21.0.11 package peers exactly
with Angular/Common/CDK/Material 21.1.0 and shares that exact version with the
host. Standalone global Sass emits `theme()` once, replacing the Azure theme;
federation exposes App/Routes, not standalone bootstrap/global styles.
Catalog, instructions, solution and result panels use `NgxPanel`; progress
labels use `NgxStatus`; static samples and persisted code use `NgxCodeBlock`.
The editable CodeMirror view, hero/pause artwork, routes, guards, drafts,
save-before-grade transaction and persistent submission feedback remain intact.

App's outer `ngx-learner-theme` host and inner `ngx-design-system` scope are
intentionally separate. Dark workshop scopes use the released Neon token mixin;
light scopes resolve semantic colors from the inherited Material theme on the
outer element before applying the released Material adapter on the inner scope.
This avoids circular CSS variables and
does not promote a new global Material theme. Standalone uses the actual eleven
packaged palettes; the legacy host retains inherited colors with light/dark
schemes. Exact Storybook family palettes in that host remain a theme-ownership
blocker: 21.0.11 has no public semantic-palette-only or `theme-scope()` mixin.
Do not copy private palette implementations or load the remote's global theme
into the shell. A full shell root migration requires broad remote regressions.

Future CDK overlays must mark their panel `ngx-design-system-overlay`
(selects also `ngx-select-panel`) and modal backdrop `ngx-design-system-backdrop`.
The shell supplies scoped portal policy on public CDK hooks; transparent
menu/select dismissal backdrops stay transparent. No overlay behavior or
editor implementation is replaced by this slice.

## Browser contracts

All requests use credentials and gateway paths; no production service address is embedded.

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /api/coding-labs/published-labs | Published redacted catalog |
| GET | /api/coding-labs/published-labs/:labId?versionId=... | Pinned published content |
| GET | /api/user-metadata/coding-lab-attempts | Owned history including in-progress attempts |
| GET | /api/user-metadata/coding-lab-attempts/:id | Owned code/result/revision |
| POST | /api/user-metadata/coding-lab-attempts | Start/resume, labId + UUID requestId |
| PATCH | /api/user-metadata/coding-lab-attempts/:id | Save code + revision |
| POST | /api/user-metadata/coding-lab-attempts/:id/submit | Server grade, code + revision |

The metadata service calls authenticated POST /published-labs/:labId/grade on its configured CODING_LABS_BASE_URL. Neither browser nor metadata chooses tests or claims a score. Sample feedback is visible; hidden test inputs, names, outputs, expected answers, references and hashes are excluded.

Generated `*.contract.ts` snapshots remain the active DTO imports for the additive
learner endpoints; the manifest currently declares coding-labs-contracts 0.0.8.
This refactor preserves those generated types. Verify package endpoint coverage
before replacing snapshots with published imports. LABS_API and ATTEMPTS_API
injection tokens permit configured local test gateways.

Deployment directory remains /opt/mfe-remotes/mfe-user-journey-coding-labs. Source implementation does not deploy services, publish packages, change remote registration or install host providers.

## Workshop continuity — 2026-10-11

See [003 continuity](../specs/003-workshop-continuity/handoff.md). Workshop reader route is `/workshops/overview`, matching its executable Routes. Activities accept `returnTo` (validated to that reader route and workshop/page query keys) and `workshopName`. Assessments accept an exact `test` definition ID; labs accept an exact published `lab` ID. Activity navigation merges query context; return reloads the server catalog and restores the lesson. No automatic starts or altered completion policy. Host Router owns cross-remote navigation; no nested remotes.

### Automatic workshop return
Workshop context now returns automatically on confirmed assignment submission: assessment finish or a completed coding-lab submit response. Return uses the validated workshop/page destination with replaceUrl. Save-only, failures and historical loads keep their current views; ordinary result navigation remains for assignments without workshop context. Workshop return reloads authoritative progress. Learner copy explains the automatic return.

### Direct workshop assignment links
Explicit resource links include `launch=direct`. After authoritative catalog/history loading, the scoped activity VM starts or resumes the exact eligible resource once, removes launch on internal navigation, and preserves returnTo/workshopName. Assessment completed references open saved results. Missing/locked resources and failed starts do not loop; explicit Refresh retries. This supersedes discovery-only entry for workshop assignment links. Ordinary discovery and placement remain available.

## Journey routing — 2026-10-11

See [004 routing](../specs/004-journey-routing/handoff.md). Empty entry defaults to explore; hello-world is only a compatibility redirect. Host consumers should mount the exported Routes beneath coding-labs (or another prefix). App remains the exposed/default journey component and renders route data, while standalone bootstrap uses JourneyRootComponent. Components mounted directly without the exported routes must provide equivalent view data and attemptId params. Query parameters carry lab filters and workshop context, not journey state. Loading/error stay on the requested route with Refresh recovery. No API or federation export changed.


## MVVM quality refactor — 2026-10-11

See [005 refactor](../specs/005-code-quality-refactor/handoff.md).

| Layer | Owner | Responsibility |
| --- | --- | --- |
| Stateless data access | `api/coding-labs-api.service.ts` | Credentialed HTTP, configured gateway paths, contract DTOs; no retained state |
| Singleton server state | `state/coding-labs.store.ts` | Catalog/history, read composition, start/save and ordered save-before-submit transaction; no routing or drafts |
| Scoped workspace model | `pages/journey/lab-workspace.view-model.ts` | Attempt/content snapshot, local drafts, dirty/saved state, command exhaustion and outcomes |
| Scoped journey model | `pages/journey/journey.view-model.ts` | Settled route state, workshop context, discovery filters, navigation and draft exit policy |
| Root orchestration | `src/app/app.ts` | Provides both scoped VMs, composes journey chrome/content, owns focus and beforeunload |
| Nested orchestration | `pages/journey/journey-content.component.ts` | Uses the same parent journey VM to compose catalog/history/runner/result; declares no new providers |
| Presentation | `components/` | Typed signal inputs and intent outputs; editor additionally owns CodeMirror lifecycle; hero artwork is separately encapsulated |

Only the store imports the API. View models expose readonly signals and use methods
for user intent. Replaceable reads use switchMap; ordered save/grade uses concatMap;
workspace commands use exhaustMap plus shared busy checks; subscriptions end with
DestroyRef/takeUntilDestroyed. Reading saved progress before grading preserves the
revision on grade failure. Loading resets in the subscribed read after cancellation.

All component HTML/SCSS is inline, BEM classes and theme tokens remain, and all
components are under 230 lines (App: 188; largest: catalog, 217). The 269-line
journey VM is routing/workshop policy, not a component-size exception. The checker
now rejects presentation imports of data/view models, reverse data dependencies,
UI dependencies in API/state and root-provided view models. It is a lightweight
source check, not a full semantic dependency graph.

## Shared hero — 2026-10-12

LabHeroComponent is a content/theme adapter around NgxHero from shared headers
21.0.3. LabHeroBackgroundComponent owns rising translucent bubbles; LabHeroArtComponent owns
a glass test-tube rack with colored liquids and bubbling reactions. They project into heroBackground/heroArt slots and
consume the inherited animation-play-state property, with reduced-motion support.
NgxHero owns typography, responsive layout, decorative semantics and pause state.
No API/store/VM dependencies were added to these presentation components. The
consumer uses a checked-in vendor archive; no sibling source or new federation
singleton is required. See [006 handoff](../specs/006-shared-hero/handoff.md).
