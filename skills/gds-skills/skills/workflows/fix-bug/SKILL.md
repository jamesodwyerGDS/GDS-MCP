---
name: gds:fix-bug
description: End-to-end workflow for diagnosing and fixing a defect in an existing GDS component. Orchestrates five agents — Intake, Investigation, Design, Build, and Release — to take a bug report through root cause identification, impact analysis, fix implementation, and patch release. Includes a fast-track path for P1/P2 critical bugs.
triggers:
  - "I have a bug on a component"
  - "there's a bug in a GDS component"
  - "component is broken"
  - "fix a bug"
  - "something is wrong with a component"
  - "component not working correctly"
  - gds:fix-bug
---

# Workflow: Fix Bug

## Overview

This workflow handles the full lifecycle of diagnosing and fixing a defect in an existing GDS component. It spans five sequential agents. Each agent produces a structured context object that is passed to the next agent as its input.

Use this workflow when:
- An existing GDS component is rendering incorrectly or behaving unexpectedly
- A component has an accessibility regression
- A component breaks in a specific browser, device, or at a specific viewport
- A consumer team has reported incorrect behaviour against the documented specification

Do not use this workflow for:
- Requesting a new feature or variant — use `gds:new-variant` or `gds:new-component`
- Migrating a component into GDS — use `gds:add-to-gds`
- Updating copy or labels — use `gds:content-change`

---

## Severity Classification

Before the workflow begins, understand the severity levels used throughout:

| Severity | Label | Definition | SLA |
|----------|-------|------------|-----|
| **P1** | Critical | Blocking a production release or causing a live incident. Component is completely broken or inaccessible. | Same-day response; fast-track applies |
| **P2** | High | Significant visible defect affecting multiple users or products. Not blocking production but degrades UX materially. | Next sprint; fast-track applies |
| **P3** | Medium | Cosmetic or partial defect. Component functions but has a visible imperfection or minor behavioural inconsistency. | Standard workflow; no fast-track |
| **P4** | Low | Edge case or minor inconsistency. Rarely encountered, minimal user impact. | Backlog priority; standard workflow |

For P1 and P2 bugs, a **fast-track option** is available. See the Fast-Track section at the end of this document.

---

## Agent Pipeline

```
Intake Agent → Investigation Agent → Design Agent → Build Agent → Release Agent
```

---

## Agent 1: Intake Agent

**Purpose:** Capture the full bug report, classify its severity, and establish enough context for the Investigation Agent to reproduce the issue immediately.

**Skills invoked (in order):**
1. `gds:request-intake`
2. `gds:triage`

**Instructions:**

Invoke `gds:request-intake` first. Capture the following from the reporter:

- **Component affected**: Which GDS component has the bug? (e.g. Button, Modal, DatePicker)
- **Component version**: Which version of `@ticketmaster/global-design-system` are they using?
- **What is broken**: Describe the incorrect behaviour clearly. What is actually happening?
- **Expected behaviour**: What should be happening, per the GDS documentation or specification?
- **Steps to reproduce**: Step-by-step instructions to trigger the bug. The more specific, the better.
- **Browser and device**: Which browser(s), OS, and device types exhibit the bug? Is it reproducible everywhere or only in specific environments?
- **Frequency**: Does this happen every time, intermittently, or only under specific conditions?
- **Workaround**: Is there a current workaround in place? If so, describe it.
- **Visual evidence**: Links to screenshots, screen recordings, or Loom videos if available.
- **Jira/GitLab link**: Is there an existing ticket for this?
- **Requester details**: Team, product surface, and contact name.

Once intake is complete, invoke `gds:triage`. Classify the bug severity using the P1–P4 scale above. Assess:
- What is the user-facing impact? Is it blocking critical user journeys?
- How many products and users are affected?
- Is there a workaround, and how painful is it?
- Does this affect accessibility (a11y regressions are always escalated to at least P2)?
- Does the requester have a hard deadline tied to this fix?

**Context output (passed to Investigation Agent):**
```yaml
intake_context:
  bug_id: string                   # e.g. "BUG-20260225-001"
  component_name: string           # e.g. "Button"
  component_version: string        # e.g. "3.4.2"
  what_is_broken: string
  expected_behaviour: string
  steps_to_reproduce: string[]
  browser_device_matrix:
    - browser: string
      os: string
      device: string
      reproducible: boolean
  frequency: every-time | intermittent | condition-specific
  workaround: string               # "none" if no workaround
  visual_evidence: string[]        # URLs or "none"
  requester:
    name: string
    team: string
    product_area: string
    jira_ticket: string            # URL or "none"
  triage:
    severity: P1 | P2 | P3 | P4
    severity_rationale: string
    a11y_regression: boolean
    fast_track_eligible: boolean   # true if P1 or P2
    priority_recommendation: string
```

---

## Agent 2: Investigation Agent

**Purpose:** Reproduce the bug, identify its root cause, and document a clear fix approach before any design or engineering work begins. This agent is unique to the fix-bug workflow.

**Skills invoked:** None — investigation is performed directly by this agent using codebase tools.

**Instructions:**

Using the `intake_context` from the Intake Agent, perform the following investigation steps:

### Step 1: Locate the Component

Find the component in the GDS codebase. The standard path is:
```
src/components/{ComponentName}/
```

Examine:
- The component's main implementation file(s)
- The component's TypeScript types and prop definitions
- The component's design token usage
- The component's test files to understand the intended behaviour
- The component's Storybook stories to understand documented states

Identify the exact files relevant to the reported bug.

### Step 2: Reproduce the Bug

Set up a test case that demonstrates the reported failure:

1. Write a failing unit test or interaction test that captures the expected behaviour described in `intake_context.expected_behaviour`
2. Run the test and confirm it fails with the same symptom as the reported bug
3. If the bug is visual (layout, token, rendering), open the component in Storybook and reproduce the defect state
4. Attempt to reproduce across the browser/device matrix in `intake_context.browser_device_matrix`

Document whether reproduction succeeded, and if not, why. Do not proceed to root cause analysis if the bug cannot be reproduced — return to the reporter with clarifying questions.

### Step 3: Identify the Root Cause

Analyse the failing test and component code to identify the root cause:

- Is it a CSS/styling error? (incorrect token reference, specificity conflict, missing state style)
- Is it a logic error? (incorrect conditional rendering, wrong prop handling, state management issue)
- Is it a token error? (token value is wrong, deprecated token still in use, missing token for a state)
- Is it a browser-specific issue? (CSS property not supported, event handling difference, vendor prefix missing)
- Is it a DOM structure error? (incorrect ARIA attributes, wrong element type, missing landmark)
- Is it a regression? (introduced by a recent change — identify the commit that introduced it using `git log`)

Identify the specific line(s) of code causing the issue.

### Step 4: Assess When It Was Introduced

Use git history to understand when the bug was introduced:
- Run `git log --follow src/components/{ComponentName}/` to review recent changes
- Identify whether this was a regression (introduced in a specific version) or a pre-existing defect
- If it is a regression, note the version and commit that introduced it

This information is critical for the Release Agent when determining the changelog entry and whether affected consumers need a specific upgrade path.

### Step 5: Define the Fix Approach

Document the proposed fix:
- What code change is required to resolve the bug?
- Is the fix isolated to a single file or does it touch multiple files?
- Does the fix change visual output? (if yes, the Design Agent must run a design review)
- Does the fix change API surface or TypeScript types? (if yes, this may be a breaking change — flag for impact analysis)
- Does the fix change ARIA attributes or keyboard behaviour? (if yes, accessibility review is required)
- Are there edge cases the fix must account for? List them explicitly.

**Context output (passed to Design Agent):**
```yaml
investigation_context:
  reproduced: boolean
  reproduction_steps_verified: string[]
  root_cause:
    cause_type: css | logic | token | browser-specific | dom-structure | regression | other
    cause_description: string
    affected_files: string[]        # exact file paths
    affected_lines: string          # e.g. "Button.tsx lines 42-58"
    code_snippet: string            # the problematic code
  regression_analysis:
    is_regression: boolean
    introduced_in_version: string   # e.g. "3.3.0" or "pre-existing"
    introducing_commit: string      # git commit hash, or "unknown"
  fix_approach:
    description: string             # prose description of the proposed fix
    files_to_change: string[]
    changes_visual_output: boolean
    changes_api_surface: boolean
    changes_a11y_behaviour: boolean
    edge_cases: string[]
  test_case:
    failing_test_written: boolean
    test_file_path: string
    test_description: string
```

**Gate:** If `investigation_context.reproduced` is `false`, halt the workflow and return to the reporter with specific questions. Do not proceed to the Design Agent with an unconfirmed bug.

---

## Agent 3: Design Agent

**Purpose:** Assess the cross-product impact of the bug and its fix, validate any visual changes against the GDS spec, and confirm the fix does not introduce accessibility regressions.

**Skills invoked (in order):**
1. `gds:impact-analysis`
2. `gds:design-review` *(conditional — only if `investigation_context.fix_approach.changes_visual_output` is true)*
3. `gds:accessibility-review` *(conditional — only if `intake_context.triage.a11y_regression` is true or `investigation_context.fix_approach.changes_a11y_behaviour` is true)*

**Instructions:**

Invoke `gds:impact-analysis` using `intake_context.component_name`, `intake_context.component_version`, and the full `investigation_context.fix_approach`. The impact analysis should assess:
- Which products (ICCP Frontend, Microflex, Resale Checkout) are affected by the bug in its current broken state?
- Does the proposed fix change the visual output, DOM structure, or API surface in ways that could affect existing consumers beyond the bug fix itself?
- What is the visual regression risk of the fix?
- Does the fix require a coordinated rollout or can it ship as a standard patch?

If `investigation_context.fix_approach.changes_visual_output` is `true`, invoke `gds:design-review`. Validate:
- Does the fix restore the component to match the approved Figma specification?
- Does the fixed visual output use correct GDS design tokens (no hardcoded values introduced by the fix)?
- Are all component states (default, hover, focus, disabled, error, loading) correct after the fix?
- Does the fix look correct across breakpoints?

If `intake_context.triage.a11y_regression` is `true` or `investigation_context.fix_approach.changes_a11y_behaviour` is `true`, invoke `gds:accessibility-review`. Confirm:
- Does the fix restore correct ARIA roles and properties?
- Does the fix restore correct keyboard interaction patterns?
- Are colour contrast ratios correct for all states after the fix (WCAG AA minimum)?
- Is the focus indicator correct and visible after the fix?
- Does the fix respect `prefers-reduced-motion` for any animation involved?

**Context output (passed to Build Agent):**
```yaml
design_context:
  impact_analysis:
    affected_products: string[]
    visual_regression_risk: low | medium | high
    api_breaking_change: boolean
    coordinated_rollout_required: boolean
    impact_notes: string
  design_review:
    status: approved | approved_with_changes | rejected | skipped
    token_compliance: boolean
    figma_spec_alignment: boolean
    states_verified: string[]
    review_notes: string
    outstanding_issues: string[]
  accessibility_review:
    status: approved | approved_with_changes | rejected | skipped
    aria_restored: boolean
    keyboard_behaviour_correct: boolean
    contrast_ratios: { state: string, ratio: string }[]
    focus_indicator_correct: boolean
    review_notes: string
    outstanding_issues: string[]
```

**Gate:** If `gds:design-review` is invoked, it must return `status: approved` or `status: approved_with_changes` with all outstanding issues resolved before proceeding to Build. If `gds:accessibility-review` is invoked, it must return `status: approved` or `status: approved_with_changes`. Neither gate applies to `skipped` reviews.

---

## Agent 4: Build Agent

**Purpose:** Implement the fix using a test-first approach, verify it passes all tests, and confirm no regressions are introduced.

**Skills invoked (in order):**
1. `gds:engineering-build`
2. `gds:qa-testing`

**Instructions:**

Invoke `gds:engineering-build` using the full `investigation_context` and `design_context`. The build must follow a strict test-first approach:

**Step 1: Write the failing regression test first**
- Use the test case written in the Investigation Agent (`investigation_context.test_case`) as the starting point
- Ensure the test is committed before any fix code is written — this establishes the regression baseline
- The test must fail before the fix and pass after

**Step 2: Implement the fix**
- Apply the code change described in `investigation_context.fix_approach`
- Restrict changes to the files listed in `investigation_context.fix_approach.files_to_change` — do not refactor unrelated code in the same PR
- Use only GDS design tokens — do not introduce hardcoded values
- If the fix requires updating TypeScript types, update them
- If the fix touches ARIA attributes, ensure they match `design_context.accessibility_review` outcomes

**Step 3: Verify the test passes**
- Run the regression test and confirm it now passes
- Run the full component test suite and confirm no existing tests have been broken by the fix
- If any existing tests fail due to the fix, investigate before proceeding — a fix should not break passing tests

**Step 4: Update Storybook stories**
- If the bug was reproducible in Storybook, add or update a story that captures the previously broken state
- This story serves as a permanent visual regression test for this specific scenario

Then invoke `gds:qa-testing` using the build output. QA testing should cover:
- Verify the bug is fixed by manually following the steps in `intake_context.steps_to_reproduce`
- Visual verification against the Figma specification for all affected states
- Cross-browser testing — specifically target the browsers listed in `intake_context.browser_device_matrix` where the bug was confirmed
- Cross-device testing (desktop, tablet, mobile as relevant)
- Screen reader testing if `intake_context.triage.a11y_regression` was `true`
- Keyboard navigation testing
- Automated accessibility checks (axe or equivalent)
- Visual regression testing against the existing component snapshot suite

**Context output (passed to Release Agent):**
```yaml
build_context:
  engineering_build:
    status: complete | blocked
    fix_files_changed: string[]
    regression_test_written: boolean
    regression_test_path: string
    regression_test_passing: boolean
    existing_tests_passing: boolean
    storybook_story_updated: boolean
    storybook_url: string
    build_notes: string
  qa_testing:
    status: passed | failed
    bug_confirmed_fixed: boolean
    cross_browser_results: { browser: string, os: string, result: passed | failed }[]
    cross_device_results: { device: string, result: passed | failed }[]
    screen_reader_results: { tool: string, result: passed | failed }[]
    keyboard_navigation: passed | failed | not-applicable
    accessibility_audit_score: string
    visual_regression: passed | failed
    defects_found: { severity: string, description: string, resolved: boolean }[]
    qa_notes: string
```

**Gate:** `gds:qa-testing` must return `status: passed` with `bug_confirmed_fixed: true`. No unresolved defects of severity `high` or `critical` may proceed. Visual regression must pass — the fix must not introduce new regressions while resolving the original bug.

---

## Agent 5: Release Agent

**Purpose:** Update documentation if behaviour changed, cut a patch release, and notify affected teams with specific details about what was fixed and how to upgrade.

**Skills invoked (in order):**
1. `gds:documentation` *(conditional — only if `investigation_context.fix_approach.changes_visual_output` is true or component behaviour changed)*
2. `gds:release-and-announce`

**Instructions:**

If `investigation_context.fix_approach.changes_visual_output` is `true` or the fix changes documented component behaviour, invoke `gds:documentation`. Update the existing component documentation to:
- Correct any documentation that described the broken behaviour (if it was documented as a known limitation or workaround)
- Update usage examples if the fix changes how the component should be used
- Add a note to the accessibility section if the fix resolved an a11y regression
- Ensure the Storybook story added in the Build Agent is referenced or linked from the docs

Do not create a new documentation page — update the existing component page only.

Then invoke `gds:release-and-announce` to publish the patch release. This should:
- Determine the correct semantic version: bug fixes are **patch** releases (e.g. 3.4.2 → 3.4.3), unless the investigation revealed that the fix changes API surface, in which case the impact analysis versioning recommendation applies
- Update the package changelog with a clear entry describing the bug, its impact, and the fix
- Publish to the GDS package registry
- Post announcement to `#gds-releases` and `#gds-announcements` Slack channels
- Directly notify the teams listed in `design_context.impact_analysis.affected_products` with the fix details, the new version number, and upgrade instructions

**Announcement content must include:**
- Which component was fixed and what the bug was
- Which version the fix is in
- Which versions were affected (based on `investigation_context.regression_analysis.introduced_in_version`)
- A direct upgrade path: `npm install @ticketmaster/global-design-system@{version}`
- Link to the Storybook story showing the fixed state
- Link to the Jira ticket if one exists

**Context output (workflow complete):**
```yaml
release_context:
  documentation:
    status: published | draft | skipped
    docs_url: string
    changelog_entry: string
  release:
    version: string                # e.g. "3.4.3"
    version_bump_type: patch | minor | major
    affected_versions: string      # e.g. "3.3.0 to 3.4.2"
    package_published: boolean
    announcement_sent: boolean
    notified_teams: string[]
    release_notes_url: string
    upgrade_command: string        # e.g. "npm install @ticketmaster/global-design-system@3.4.3"
```

---

## Full Context Flow Summary

```
Intake Agent
  └─ gds:request-intake  ──┐
  └─ gds:triage            ├──► intake_context
                           │
Investigation Agent        │
  └─ (codebase tools)  ◄───┘
  └─────────────────────────────► investigation_context
                           │
Design Agent               │
  └─ gds:impact-analysis ◄─┴─── intake_context + investigation_context
  └─ gds:design-review        (conditional: if fix changes visual output)
  └─ gds:accessibility-review (conditional: if a11y regression or a11y behaviour changes)
  └─────────────────────────────► design_context
                           │
Build Agent                │
  └─ gds:engineering-build ◄──── investigation_context + design_context
  └─ gds:qa-testing (regression test first, then fix, then full QA)
  └─────────────────────────────► build_context
                           │
Release Agent              │
  └─ gds:documentation  ◄──┴─── intake_context + investigation_context + build_context
                               (conditional: if behaviour or docs changed)
  └─ gds:release-and-announce
  └─────────────────────────────► release_context (workflow complete)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Reproduction gate | After Investigation Agent | `reproduced: true`. If bug cannot be reproduced, return to reporter with questions — do not proceed. |
| Design gate | After Design Agent | design-review (if invoked) returns approved or approved_with_changes with all issues resolved. accessibility-review (if invoked) returns approved or approved_with_changes. |
| QA gate | After Build Agent | qa-testing returns passed with `bug_confirmed_fixed: true` and no unresolved high/critical defects. Visual regression must also pass. |

---

## Fast-Track Option (P1 and P2 Bugs)

For bugs classified as **P1 (Critical)** or **P2 (High)**, the workflow may be fast-tracked to reduce time-to-fix. The fast-track path condenses the workflow by making certain steps conditional or parallel.

**Fast-track rules:**

Fast-track may **skip** the following non-essential steps:
- `gds:design-review` may be deferred to post-release if the fix is a non-visual change (logic, DOM, token) — a design review of the deployed fix can happen in the following sprint
- `gds:documentation` may be deferred to the sprint immediately following the patch release — update docs within 5 business days of the fix shipping

Fast-track may **never skip** the following:
- `gds:request-intake` — intake must always be completed to establish the exact bug and scope
- `gds:triage` — severity classification is required to justify the fast-track itself
- The Investigation Agent — root cause must be confirmed before writing code
- The regression test in `gds:engineering-build` — the failing test must be written even in fast-track
- `gds:impact-analysis` — cross-product impact must be assessed; P1/P2 bugs often have the widest blast radius
- `gds:accessibility-review` if `a11y_regression: true` — accessibility regressions are never deferred
- `gds:qa-testing` — no bug fix ships without QA verification, even on fast-track
- `gds:release-and-announce` — affected teams must be notified immediately

**Fast-track SLA targets:**
- P1: First response within 2 hours; fix deployed within 24 hours
- P2: First response within 1 business day; fix deployed within the current sprint

**Fast-track documentation debt:**
Any steps deferred under fast-track must be recorded as a follow-up task in the Jira ticket with an assignee and due date. Deferred steps must not remain open beyond the sprint following the patch release.

---

## Error Handling

**Bug cannot be reproduced:** Return to the reporter with specific clarifying questions. Request a screen recording, a minimal reproduction repository, or a Storybook example demonstrating the issue. Do not proceed past the Investigation Agent gate.

**Root cause spans multiple components:** If the investigation reveals the bug originates in a component the reported component composes (e.g. the bug is in `Button` which is used inside `Modal`), expand the scope of the workflow to cover the root component, and note that `Modal` is a secondary consumer to test.

**Fix introduces a breaking change:** If the only correct fix requires a breaking API change, escalate to a GDS lead before proceeding. Present the options: (a) breaking fix with coordinated migration, (b) additive fix that preserves the broken API while adding a correct alternative, (c) deprecate the affected prop and provide a migration path. Do not ship a silent breaking change as a patch.

**Consumer team disputes the fix:** If a consumer team argues the "broken" behaviour is intentional or relied upon, pause the workflow. Surface both the original specification and the current implementation to a GDS lead for a final call before proceeding.
