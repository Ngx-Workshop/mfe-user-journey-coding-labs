# Coding Labs handoff

Implemented and verified locally on 2026-12-21. Hosted integration pending.

[Spec](spec.md) · [Plan](plan.md) · [Tasks](tasks.md)

## Delivered behavior

Explore, History & progress, workspace and results use Academy and Rewind
in both color modes. The shell owns branding. Workshop submissions open
the result before the learner chooses to return to the lesson.

## Acceptance and verification evidence

| Scenario | Method | Result |
| --- | --- | --- |
| AC-001 | Catalog tests and Chrome preview | Passed search, draft filtering, pagination and resume. Checked all four theme variants. |
| AC-002 | History tests and preview | Passed progress, saved result navigation and prior attempt handling. |
| AC-003 | Router and workspace tests plus phone preview | Passed mobile pane switching, editor input and protected exit. A simulated HTTP 503 retained edits. Retry used the saved revision in tests. |
| AC-004 | Router tests and desktop and phone preview | Passed submitted code and feedback rendering. Workshop navigation used test routes. |
| Verification | Angular Karma with Chrome 159 | 63 passed with HTTP doubles. |
| Build | Architecture, app and spec type checks, production build | Passed. Verified remote entry, third-party licenses and all 24 SVGs. |

## Contract and consumer handoff

No API, host or registration changes required. Deploy the complete remote
including the coding-labs artwork directory. Existing route exports,
published lab data and attempt revision contracts are unchanged.

## Remaining work and next action

All local tasks are complete. The preview used local fixtures. Authenticated
launch from a workshop, live grading and return to the deployed reader
remain unverified.

## Context maintenance

Updated the architecture, development guide and feature index. No changes
to installation or repository policy were needed.
