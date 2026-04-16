---
name: gds:new-variant
description: Workflow for adding a new variant to an existing GDS component. Orchestrates four agents — Intake, Design, Build, and Release — with a critical early decision gate to prevent unnecessary variant proliferation by checking whether existing props already solve the need.
triggers:
  - "I need a new variant"
  - "add a variant to a component"
  - "create a new variant"
  - "new variant for existing component"
  - gds:new-variant
---

# Workflow: New Variant

## Overview

This workflow handles the addition of a new visual or behavioural variant to an existing GDS component. It is shorter than the new-component workflow but includes a critical early decision gate: before any design or engineering work begins, the workflow confirms that existing props, composition patterns, or configuration cannot already solve the need. This gate exists to protect the GDS API surface from unnecessary proliferation.

Use this workflow when:
- An existing GDS component almost meets the need but requires a distinct visual or behavioural variation
- A new variant is genuinely warranted and cannot be achieved through existing props or composition

Do not use this workflow for:
- Net-new component types — use `gds:new-component`
- Migrating an existing component into GDS — use `gds:add-to-gds`

---

## Agent Pipeline

```
Intake Agent → [Decision Gate] → Design Agent → Build Agent → Release Agent
                     │
                     └─ (if existing props suffice) → Documentation guidance → Close
```

---

## Agent 1: Intake Agent

**Purpose:** Understand the variant request, assess its priority, and critically determine whether it is genuinely needed or whether existing component capabilities already cover it.

**Skills invoked (in order):**
1. `gds:request-intake`
2. `gds:triage`
3. `gds:duplicate-check`

**Instructions:**

Invoke `gds:request-intake` first. Capture the following from the requester:
- Target component: which existing GDS component is this a variant of?
- Variant name/description: what does this variant look, feel, or behave like differently?
- Use cases: which products or surfaces need this variant, and in what contexts?
- Visual reference: Figma links, screenshots, or mockups showing the desired variant
- Current workaround: how is the team solving this today without the variant?
- Requester details: team, product, Jira ticket or GitHub issue if one exists
- Priority signal: is there a deadline or blocking dependency driving this?

Then invoke `gds:triage`. Assess:
- Urgency and deadline pressure
- Cross-product demand: is this needed by one team or multiple?
- Effort estimate: variants are typically smaller than new components, but note if the requested variant requires significant structural changes
- Backlog priority recommendation

Then invoke `gds:duplicate-check`. This is the most critical step in this agent. Check:
- Can the desired output be achieved by combining existing props on the target component? (e.g. `size="compact"` + `variant="ghost"` already achieves the look)
- Can it be achieved through composition with other GDS components?
- Has this variant been requested and declined before? If so, what was the rationale?
- Does a similar variant exist under a different name in GDS?
- Are there open PRs or issues in the GDS backlog for this same variant?

**Context output (passed to Decision Gate):**
```
intake_context:
  target_component: string       # e.g. "Button", "Badge", "Card"
  variant_name: string           # working name for the new variant
  variant_description: string
  use_cases: string[]
  visual_reference: string[]     # Figma links or file paths
  current_workaround: string
  requester:
    team: string
    product: string
    ticket: string
  triage:
    urgency: low | medium | high | critical
    cross_product_demand: single | multiple
    effort: S | M | L | XL
    priority_recommendation: string
  duplicate_check:
    can_existing_props_solve: boolean
    existing_props_solution: string  # populated if can_existing_props_solve is true
    prior_request_found: boolean
    prior_request_outcome: string
    similar_variant_exists: boolean
    similar_variant_name: string
    open_backlog_item: boolean
    open_backlog_url: string
    duplicate_check_notes: string
```

---

## Decision Gate: Can Existing Props Solve It?

**Location:** Immediately after the Intake Agent, before the Design Agent.

**Condition:**

Evaluate `intake_context.duplicate_check.can_existing_props_solve`.

- **If `true`:** The new variant is not needed. Skip the Design, Build, and Release agents entirely. Proceed to the **Existing Props Resolution** path below.
- **If `false`:** The new variant is warranted. Proceed to the Design Agent.

### Existing Props Resolution Path

If existing props can solve the need, do not create a new variant. Instead:

1. Document the existing solution clearly. Explain exactly which props, values, and composition patterns achieve the desired output using `intake_context.duplicate_check.existing_props_solution`.
2. If the requester's confusion indicates a documentation gap (the solution exists but was not discoverable), flag this for the GDS documentation team to improve the relevant component docs.
3. Close the request with a written response to the requester that includes:
   - A clear explanation of why a new variant is not being created
   - The exact code snippet or Figma configuration that achieves their goal using existing capabilities
   - A link to the relevant GDS documentation
   - An invitation to re-open the request if the existing solution genuinely does not cover an edge case

Output for the closed request:
```
resolution_context:
  outcome: closed_no_variant_needed
  solution_provided: string       # code snippet or config guidance
  docs_gap_identified: boolean
  docs_gap_description: string
  requester_notified: boolean
  closed_by: string               # agent/skill that closed it
```

---

## Agent 2: Design Agent

**Purpose:** Assess the cross-product impact of adding the variant, validate the design, and confirm accessibility compliance before any engineering begins.

**Skills invoked (in order):**
1. `gds:impact-analysis`
2. `gds:design-review`
3. `gds:accessibility-review`

**Instructions:**

Invoke `gds:impact-analysis` first, using `intake_context.target_component`, `intake_context.variant_name`, and `intake_context.use_cases`. Assess:
- Which products and surfaces currently use the target component?
- Does adding a new variant risk breaking or confusing the existing component API?
- Will the new variant require changes to the component's underlying token structure or DOM shape that could affect existing consumers?
- Is there a risk of visual regressions in existing usages?
- Does the new variant conflict with any existing variants in terms of naming or visual language?

Then invoke `gds:design-review` using the `intake_context.visual_reference` and `impact_analysis` output. The design review should assess:
- Correct use of GDS design tokens (colour, typography, spacing, elevation, radius) — no hardcoded values
- Visual consistency with the existing variants of the target component
- Whether the variant is sufficiently distinct to justify its own name (i.e. it is not just a minor tweak)
- All required states are covered (default, hover, focus, disabled, error, etc.)
- The variant's name follows GDS naming conventions
- Impact on the component's Figma documentation — what needs updating?

Then invoke `gds:accessibility-review`. Focus on:
- Does the new variant maintain the same ARIA role and semantic meaning as the existing component?
- If the variant changes interactive behaviour, are keyboard interactions updated accordingly?
- Sufficient colour contrast for all states (WCAG AA minimum)
- Focus indicator meets WCAG 2.4.11 requirements
- Touch target sizes meet WCAG 2.5.5 if interactive

**Context output (passed to Build Agent):**
```
design_context:
  impact_analysis:
    affected_products: string[]
    api_breaking_change: boolean
    token_structure_change: boolean
    visual_regression_risk: low | medium | high
    naming_conflict: boolean
    impact_notes: string
  design_review:
    status: approved | approved_with_changes | rejected
    token_compliance: boolean
    visually_distinct: boolean
    states_covered: string[]
    naming_approved: boolean
    figma_updates_required: string[]
    review_notes: string
    outstanding_issues: string[]
  accessibility_review:
    status: approved | approved_with_changes | rejected
    aria_unchanged: boolean
    keyboard_interactions_updated: boolean
    contrast_ratios: { state: string, ratio: string }[]
    focus_indicator_compliant: boolean
    touch_target_compliant: boolean
    review_notes: string
    outstanding_issues: string[]
```

**Gate:** All three skills must return `status: approved` or `status: approved_with_changes` with all outstanding issues resolved. If `impact_analysis` surfaces a high visual regression risk or an API breaking change, this must be explicitly reviewed and signed off by a GDS lead before the workflow continues.

---

## Agent 3: Build Agent

**Purpose:** Implement the new variant and verify it through QA testing, with specific emphasis on visual regression testing against existing variants.

**Skills invoked (in order):**
1. `gds:engineering-build`
2. `gds:qa-testing`

**Instructions:**

Invoke `gds:engineering-build` using the full `design_context` and `intake_context`. The build should:
- Add the new variant to the existing component — do not create a new component file unless the architecture strictly requires it
- Use only GDS design tokens — no hardcoded values
- Implement all required states for the new variant
- Update TypeScript types/prop definitions to include the new variant value
- Update Storybook stories to include the new variant with all states
- Ensure existing variant stories and tests are unaffected
- Write unit tests and interaction tests specific to the new variant
- If `design_context.impact_analysis.api_breaking_change` is true, implement migration guidance (deprecation notices, codemod if appropriate)

Then invoke `gds:qa-testing` with specific emphasis on visual regression. QA testing should cover:
- **Visual regression testing against all existing variants** — this is mandatory for variant changes. No existing variant should be visually altered by this change
- Visual verification of the new variant against the approved Figma spec for all states
- Cross-browser testing (Chrome, Firefox, Safari, Edge — latest two versions)
- Cross-device testing (desktop, tablet, mobile)
- Screen reader testing to confirm existing semantic behaviour is unchanged
- Keyboard-only navigation testing
- Automated accessibility checks (axe or equivalent)
- Bundle size impact: adding a variant should have minimal impact

**Context output (passed to Release Agent):**
```
build_context:
  engineering_build:
    status: complete | blocked
    component_path: string
    storybook_url: string
    variant_implemented: boolean
    states_implemented: string[]
    types_updated: boolean
    existing_tests_passing: boolean
    new_test_coverage_percent: number
    bundle_size_delta: string
    migration_guide: string        # populated if api_breaking_change was true
    build_notes: string
  qa_testing:
    status: passed | failed
    visual_regression_existing_variants: passed | failed  # critical: must be passed
    visual_regression_new_variant: passed | failed
    cross_browser_results: { browser: string, result: passed | failed }[]
    cross_device_results: { device: string, result: passed | failed }[]
    screen_reader_results: { tool: string, result: passed | failed }[]
    keyboard_navigation: passed | failed
    accessibility_audit_score: string
    bundle_size_delta: string
    defects_found: { severity: string, description: string, resolved: boolean }[]
    qa_notes: string
```

**Gate:** `gds:qa-testing` must return `status: passed`. Critically, `visual_regression_existing_variants` must be `passed` — any regression in existing variants is a blocking issue regardless of severity classification. No unresolved high or critical defects may proceed.

---

## Agent 4: Release Agent

**Purpose:** Update the existing component documentation with the new variant and release with an appropriate announcement.

**Skills invoked (in order):**
1. `gds:documentation`
2. `gds:release-and-announce`

**Instructions:**

Invoke `gds:documentation` to update — not replace — the existing component documentation. The documentation update should:
- Add the new variant to the component's documentation page (do not create a new page)
- Add a live example and Storybook embed for the new variant and all its states
- Update the props/API table to include the new variant value
- Add a "when to use this variant" section specific to the new variant
- Add an accessibility note if the variant has any specific accessibility considerations
- Update the Figma component library documentation to reflect the new variant
- Add a changelog entry: this is a minor version increment (new variant = non-breaking addition)
- If a migration guide was produced (for API changes), include it prominently in the changelog and docs

Then invoke `gds:release-and-announce` to publish and notify. This should:
- Determine the correct version bump: minor for a new variant (e.g. 3.4.0 → 3.5.0), patch if the variant is purely additive with no API changes
- Publish to the GDS package registry
- Post announcement to relevant Slack channels (#gds-announcements, #gds-releases)
- Notify the requesting team and any other teams that expressed interest
- Link to the updated documentation and the specific new variant in Storybook

**Context output (workflow complete):**
```
release_context:
  documentation:
    status: published | draft
    docs_url: string              # link to the updated component page
    changelog_entry: string
    migration_guide_published: boolean
  release:
    version: string
    version_bump_type: minor | patch
    package_published: boolean
    announcement_sent: boolean
    notified_teams: string[]
    release_notes_url: string
```

---

## Full Context Flow Summary

```
Intake Agent
  └─ gds:request-intake   ──┐
  └─ gds:triage             ├──► intake_context
  └─ gds:duplicate-check    │
                            │
           [DECISION GATE]  │
           can_existing_props_solve?
                  │
         YES ─────┴─────► Existing Props Resolution → Close (no further agents)
                  │
         NO       │
                  ▼
Design Agent      │
  └─ gds:impact-analysis    ◄── intake_context
  └─ gds:design-review
  └─ gds:accessibility-review
  └─────────────────────────────► design_context
                            │
Build Agent                 │
  └─ gds:engineering-build  ◄── design_context + intake_context
  └─ gds:qa-testing (incl. visual regression of existing variants)
  └─────────────────────────────► build_context
                            │
Release Agent               │
  └─ gds:documentation      ◄── intake_context + design_context + build_context
  └─ gds:release-and-announce
  └─────────────────────────────► release_context (workflow complete)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Existing props gate | After Intake Agent | duplicate-check confirms existing props cannot solve the need. If they can, close the request with guidance — do not continue. |
| Impact gate | During Design Agent | If impact-analysis finds a high regression risk or API breaking change, explicit sign-off from a GDS lead is required before continuing. |
| Design gate | After Design Agent | All three design skills return approved or approved_with_changes with all issues resolved. |
| Visual regression gate | After Build Agent | visual_regression_existing_variants must be passed. Any regression in existing variants is a hard blocker. |
| QA gate | After Build Agent | qa-testing returns passed with no unresolved high/critical defects. |
