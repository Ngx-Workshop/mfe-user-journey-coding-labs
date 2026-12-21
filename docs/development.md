# Development and verification

Use Node 22 and the committed lockfile. Preserve Angular/Material 21.1 compatibility with the shell.

| Purpose | Command |
| --- | --- |
| Install | npm ci |
| Architecture | npm run check:architecture |
| Dev server | npm start |
| Local bundle watcher | npm run dev:bundle |
| Production federation build | npm run build |
| Isolated verification build | npm run build -- --output-path dist/learner-verification |
| Behavior tests | npm test -- --watch=false --browsers=ChromeHeadless |
| Source types | npx tsc --noEmit --noUnusedLocals --noUnusedParameters -p tsconfig.app.json |

Existing local servers should keep their port/output; use the isolated build during verification. Tests use HTTP doubles. Source has no browser execution fallback or synthetic production catalog.

The Angular builders are pinned together to 21.2.27 so production builds keep
generating `3rdpartylicenses.txt`. Builder releases starting with 21.2.28 pair
Webpack 5.112.0 with `license-webpack-plugin` 4.0.2, which crashes on the newer
shared-module identifier format. The root Webpack pin keeps federation and the
builder on the same Webpack instance. When updating the pins, verify that
production emits both `remoteEntry.js` and `3rdpartylicenses.txt` with license
extraction enabled.

## Academy and Rewind verification — 2026-12-21

Design-system 21.0.13 supports both families in light and dark modes.
Run the full suite and verification build above. Check the emitted remote entry,
license file and all 24 SVGs against `public/coding-labs/`. Review Explore,
History, Challenge, Your solution and Results at desktop and phone widths.
Test save and leave with a failed save, then retry using the retained draft.

All 63 tests passed in Chrome 159 attached to a loopback Karma server
(`ng test --karma-config=/tmp/labs-karma.cjs --watch=true --progress=false`).
The temporary launcher allowed manual browser capture. Use the standard
headless command above for CI. Both TypeScript projects, the architecture
check and the production build passed. See the [handoff](../specs/008-coding-labs-designs/handoff.md)
for coverage and remaining hosted checks.

## Historical design-system verification — 21.0.11

Use the exact official 21.0.11 package and committed lockfile; its four Angular
peers must remain 21.1.0. The addition was installed with `--ignore-scripts`;
unrelated optional entries and original lock ordering are retained.
Run the focused integration and existing route suites:

```sh
npm test -- --watch=false --browsers=ChromeHeadless --include=../testing/app/design-system.spec.ts --include=../testing/app/app.spec.ts --include=../testing/app/app.routes.spec.ts
```

The new cases cover actual released palette/Material roles, retained editor
identity and command disabling, static sample fidelity and persisted result
code/feedback/retry. The workshop shell's theme integration suite checks scoped
inheritance, light/dark portals, transparent select dismissal and an unmigrated
control. HTTP doubles do not prove authenticated federation or server grading.

### Coding-lab command adoption (focused tests verified)

All 12 active Material command template branches now use the public `NgxButton`
from installed 21.0.11, retaining their existing Material directives and native
buttons. Motion is disabled; filled actions remain filled and secondary actions
use the outline surface.

| Area | Commands | Existing behavior retained |
| --- | --- | --- |
| Catalog | Start / Resume lab | Original lab ID; busy disables the same button |
| Workspace | Back, Save progress, Submit solution | Busy guards; dirty/save and trimmed-code/submit guards; editor identity |
| History | Resume / View result, Retry lab | Original attempt object or lab ID; busy guards |
| Result | Back to history, Retry lab | Back remains available while busy; retry is disabled |
| Workshop banner | Return to workshop | Busy guard and original return event |
| Request status | Refresh labs and history | Refresh-disabled guard, alert and loading announcements |
| Journey content | Explore all labs (scoped / unavailable) | Original view-model command; busy/unsaved navigation guards remain view-model-owned |

The workshop banner's flex row wraps independently of viewport breakpoints so
an embedded narrow container does not compress the return command into overflow.
The two custom view-navigation buttons keep their original styling,
`aria-current`, native keyboard behavior and events. Search, editor, disclosure
and design-system-owned code controls are not replaced. Shared command Sass
allows wrapping without changing these retained controls.

The focused integration tests check actual `NgxButton` and Material instances,
native button focus/click dispatch, payloads, same-node state changes, error
recovery and nonempty positive text geometry. Real multi-word and unbroken
lab/workshop names are supplied through existing inputs in 260px component
containers, under both light and dark palettes. Command captions are fixed;
tests do not invent new caption inputs or substitute DOM text.

Export `CHROME_BIN` to the existing loopback-only Chrome wrapper, then run:

```sh
NG_CLI_ANALYTICS=false ./node_modules/.bin/ng test --watch=false --browsers=ChromeHeadless --source-map=false \
  --include='../testing/app/design-system.spec.ts' \
  --include='../testing/app/app.spec.ts' \
  --include='../testing/app/app.routes.spec.ts' \
  --include='../testing/app/features/coding-labs/pages/journey/journey.view-model.spec.ts' \
  --include='../testing/app/features/coding-labs/pages/journey/lab-workspace.view-model.spec.ts'
```

On 2026-12-19, the exact focused command above passed 45/45 tests with exit 0
using the existing loopback-only wrapper and ChromeHeadless 159. This is
standalone synthetic Karma/HTTP-double evidence, not native keyboard or actual
host/federation parity. Initial failures
were a test accessing a private published directive field, the compressed
banner command, and a status expectation including an aria-hidden decorative
bullet. The fixes retain actual directive/Material instances, status meaning
and the original nonvacuous geometry assertions.

Synthetic component focus/click dispatch and Angular router tests do not establish trusted browser
Enter/Space/Tab activation, actual phone media-query behavior, authenticated
cross-remote continuity or full design-system parity. The unresolved Workshop
host-target and BrowserServer cleanup failures remain open; its standalone
failure is not a pass and its browser helper is not rerun for this slice.

## GitHub Actions

GitHub executes only workflows in [`.github/workflows`](../.github/workflows).
The active [deployment workflow](../.github/workflows/deploy.yml) deploys pushes
to `main` and supports manual dispatch on `main`. It installs dependencies,
checks architecture, builds the production bundle and copies assets to the
frontend host using the configured Actions secrets.

[`.ngx-workshop/workflows`](../.ngx-workshop/workflows) contains saved seed
examples, not active Actions workflows. Its deployment example already includes
the push trigger; its check workflow is not registered with GitHub. The workshop
CLI manages the active deployment file, so after running `ngx-workshop deploy .`,
verify that it has not replaced the push trigger with a manual-only configuration.

## Live integration

Deploy service-coding-labs before service-user-metadata, set metadata CODING_LABS_BASE_URL to the coding service base (without /published-labs), and forward platform authentication. Gateway must forward /api/coding-labs/* and /api/user-metadata/* with the existing prefix conventions. The new metadata collection is coding_lab_attempts, with unique per-user request IDs and a partial unique active attempt per user/lab. Ensure its indexes exist before serving concurrent starts.

For direct local tests override the two API injection tokens or provide a local gateway. Browser auth and host providers remain host-owned. Do not relax authentication to get a screenshot. The beta URL redirected the verification browser to sign-in; local browser tests used a disposable Mongo database, real Docker grading, and a controlled test identity.

## Verification evidence

[002 handoff](../specs/002-learner-journey/handoff.md) records test/build results and integration scope. Validate catalog, saved-code reload, passing/failing results, historical views, retry, keyboard access and narrow layouts. To regenerate snapshots: run producers' build/OpenAPI and contract generation commands, then copy their generated components/paths types into models/*.contract.ts. Publish fresh contract versions in a separate release before switching to package imports.

## Continuity verification — 2026-10-11

17 ChromeHeadless tests and an isolated optimized build passed for this checkout. Synthetic desktop (1366px) and phone (390px) browser previews had no page errors or horizontal overflow. See [handoff](../specs/003-workshop-continuity/handoff.md) for evidence and the pending signed-in shell walkthrough. Use `/workshops/overview` for workshop returns; earlier `hello-world` workshop examples are outdated. Standalone lab providers now register exported Routes; cross-remote return paths still require host routing.

## Route verification — 2026-10-11

[004 routing](../specs/004-journey-routing/handoff.md) adds Angular RouterTestingHarness coverage beneath a host prefix, including legacy redirects, workspace/result reconciliation, direct launch, unsaved exits and same-route parameter changes. Browser Back uses Location test doubles with the router location listener enabled; production bootstrap installs that listener through provideRouter. Hosted signed-in deep-link/refresh and workshop return still require deployment verification.


## Quality refactor verification — 2026-10-11

[005 handoff](../specs/005-code-quality-refactor/handoff.md) records 44 passing
ChromeHeadless tests, strict source types, architecture checks without size warnings
and the optimized isolated federation build. The suite now covers configured HTTP
paths/credentials/payloads, save/grade ordering and busy lifetime, refresh/detail
cancellation, scoped draft isolation and destroyed-scope command cleanup in addition
to existing route/continuity/command/rendering tests.

The signed-in beta discovery page was inspected as a baseline. The modified isolated
build was previewed at 1366×900 and 390×844 with no horizontal overflow; search and
history navigation worked. The static preview had no API gateway, so it exercised
honest error/empty states. Successful data/workspace/result flows were tested with
HTTP doubles; a signed-in host walkthrough of the new bundle remains a release
check. The temporary preview server was stopped; the existing server/output remained
untouched. Verification used the available Node 24.9.0; project guidance remains Node 22.

## Shared hero verification — 2026-10-12

The remote consumes `vendor/tmdjr-ngx-shared-headers-21.0.3.tgz`, matching workshop
and assessment consumers. Shared-library changes require a fresh producer archive
and consumer manifest/lockfile update; registry publication is separate release work.

46 ChromeHeadless tests, isolated production build, source types and architecture
checks pass. Focused composition/motion tests are in
`testing/app/features/coding-labs/components/journey/lab-hero.component.spec.ts`.
Desktop/phone optimized previews at 1366px/390px have no horizontal overflow, hide
artwork on phones and honor reduced motion. Both renders were visually reviewed;
static preview catalog calls showed expected errors because no gateway was supplied.
See [006 handoff](../specs/006-shared-hero/handoff.md).

The laboratory visual revision replaces circuits/terminal with rising background
bubbles and test-tube artwork. Its 2 focused hero tests, production build and
architecture checks pass; desktop/phone and reduced-motion renders were rechecked.
The preceding full-suite result belongs to initial shared-layout adoption.
