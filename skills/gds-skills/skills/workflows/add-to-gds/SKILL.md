---
name: gds:add-to-gds
description: Workflow for migrating an existing product component into the Global Design System. Orchestrates five agents — Intake, Design, Build, Governance, and Release — including a mandatory governance approval gate before any release can proceed. This workflow is used when a component already exists in one or more products and is being proposed for adoption as an official GDS component.
triggers:
  - "I have a component that needs adding to GDS"
  - "migrate a component to GDS"
  - "promote a component to GDS"
  - "add existing component to GDS"
  - "contribute a component to GDS"
  - gds:add-to-gds
---

# Workflow: Add to GDS

## Overview

This workflow handles the promotion of a component that already exists in one or more product codebases or design libraries into the Global Design System as an official, shared component. Unlike `gds:new-component`, the component being added already has real-world usage and a proven design. Unlike `gds:new-variant`, this is an entirely new entry in the GDS component catalogue.

The key distinction of this workflow is the **Governance Agent** — a unique step that requires formal approval from the GDS steering group before the component can be released. This gate protects the GDS from component sprawl and ensures every addition to the system has cross-product value and meets the quality bar.

Use this workflow when:
- A component exists in a product codebase and is being proposed for GDS adoption
- Multiple products have built similar components and the team wants to consolidate into a single shared version
- A component has been prototyped outside GDS and is ready to be formally adopted

Do not use this workflow for:
- Completely new components with no prior implementation — use `gds:new-component`
- Adding a variant to an existing GDS component — use `gds:new-variant`

---

## Agent Pipeline

```
Intake Agent → Design Agent → Build Agent → Governance Agent → Release Agent
                                                    │
                                            [Approval Gate]
                                            (requires steering group sign-off)
```

---

## Agent 1: Intake Agent

**Purpose:** Understand the existing component, where it currently lives, what problem it solves, and confirm it does not already exist in GDS under a different name.

**Skills invoked (in order):**
1. `gds:request-intake`
2. `gds:duplicate-check`

**Note:** `gds:triage` is not invoked in this workflow. Components being proposed for GDS adoption are treated as a special intake category — they go through governance rather than standard backlog triage.

**Instructions:**

Invoke `gds:request-intake` first. Capture the following from the requester:
- Component name: what is it called in the product today?
- Current location: which product(s) or repo(s) does it live in? Provide links.
- Design assets: where does it live in Figma today? Provide links to the current Figma frames.
- Codebase reference: links to the current source code implementation(s)
- Description: what does the component do and how do users interact with it?
- Use cases: which products currently use it, on which surfaces, and how broadly?
- Cross-product evidence: are there other products that have built the same or similar component? Gather evidence of this (links to implementations, Figma frames, etc.)
- Known limitations: what are the known issues or limitations of the current implementation?
- Motivation for GDS adoption: why should this be a GDS component rather than staying product-specific?
- Requester details: team, product, Jira ticket or GitHub issue, and the proposed GDS owner

Then invoke `gds:duplicate-check`. This is critical to avoid adding something that already exists. Check:
- Does a GDS component already exist that covers this use case, even under a different name?
- Does a GDS component exist that could be extended with a new variant to cover this need? (If so, redirect to `gds:new-variant`)
- Are there open proposals in the GDS backlog for the same or similar component?
- Has this component been proposed for GDS before and declined? If so, what was the rationale and has it changed?

**Context output (passed to Design Agent):**
```
intake_context:
  component_name: string              # name in the product today
  proposed_gds_name: string           # proposed name in GDS (may differ)
  current_locations:
    - product: string
      repo_url: string
      figma_url: string
  description: string
  use_cases: string[]
  cross_product_usage:
    products_using: string[]          # list of products with this or similar component
    evidence_links: string[]          # links to each implementation
    usage_frequency: string           # e.g. "Used on 8 pages across 3 products"
  known_limitations: string[]
  motivation: string
  requester:
    team: string
    product: string
    ticket: string
    proposed_gds_owner: string
  duplicate_check:
    already_in_gds: boolean
    existing_gds_component: string    # populated if already_in_gds is true
    should_be_variant_instead: boolean
    variant_recommendation: string    # populated if should_be_variant_instead is true
    prior_proposal_found: boolean
    prior_proposal_outcome: string
    open_backlog_item: boolean
    open_backlog_url: string
    duplicate_check_notes: string
```

**Gate:** If `duplicate_check.already_in_gds` is true, halt the workflow and direct the requester to the existing GDS component. If `duplicate_check.should_be_variant_instead` is true, halt this workflow and redirect to `gds:new-variant` with a handoff summary.

---

## Agent 2: Design Agent

**Purpose:** Validate that the existing component design meets GDS quality standards, has sufficient cross-product need to justify inclusion, and is fully accessible.

**Skills invoked (in order):**
1. `gds:impact-analysis`
2. `gds:design-review`
3. `gds:accessibility-review`

**Instructions:**

Invoke `gds:impact-analysis` using `intake_context.cross_product_usage` and the current component implementations. The impact analysis for add-to-gds has a different focus than for new-variant — here it validates cross-product need rather than assessing disruption risk. Assess:
- How many distinct products use this component or a near-identical version? (GDS adoption threshold: minimum 2 products)
- What is the total surface area and user impact of this component across those products?
- Are the implementations consistent enough to be unified, or are there significant divergences that would require reconciliation?
- What is the anticipated adoption benefit if this becomes a GDS component? (Estimated reduction in duplication, maintenance overhead, etc.)
- Are there teams that would adopt the GDS version if it existed?
- What is the risk of not adopting it? (Further proliferation of divergent implementations?)

Then invoke `gds:design-review` using the current Figma designs from `intake_context.current_locations`. The design review should assess:
- Does the existing design use GDS design tokens, or does it use hardcoded or product-specific values?
- Is the component visually consistent with the GDS design language?
- What design changes are required to bring it up to GDS standards?
- Does the component have a complete set of states (default, hover, focus, disabled, error, loading, etc.)?
- Is the component API (props, variants) clean and generalised, or is it too product-specific?
- What is the scope of design work required before it can be accepted into GDS?

Then invoke `gds:accessibility-review` using the existing design. Since this component already exists, the review should also look at real-world implementation evidence:
- Does the current implementation have known accessibility issues?
- Correct ARIA role and semantic HTML
- Sufficient colour contrast in all states (WCAG AA minimum)
- Keyboard interaction completeness
- Focus indicator compliance (WCAG 2.4.11)
- Touch target sizes (WCAG 2.5.5)
- Screen reader compatibility evidence from the existing implementation if available
- List all accessibility issues found in the current implementation — these must be resolved before GDS adoption

**Context output (passed to Build Agent):**
```
design_context:
  impact_analysis:
    products_confirmed_using: string[]
    meets_adoption_threshold: boolean   # requires minimum 2 products
    implementation_consistency: consistent | minor_divergences | significant_divergences
    adoption_benefit_summary: string
    proliferation_risk: string
    additional_teams_would_adopt: string[]
    impact_notes: string
  design_review:
    status: approved | approved_with_changes | rejected
    token_compliance: boolean
    design_changes_required: string[]   # list of changes needed for GDS standards
    states_complete: boolean
    missing_states: string[]
    api_generalised: boolean
    api_changes_required: string[]
    figma_rework_scope: S | M | L | XL
    review_notes: string
    outstanding_issues: string[]
  accessibility_review:
    status: approved | approved_with_changes | rejected
    existing_accessibility_issues: string[]   # issues found in current implementation
    aria_role: string
    keyboard_interactions_complete: boolean
    missing_keyboard_interactions: string[]
    contrast_ratios: { state: string, ratio: string }[]
    focus_indicator_compliant: boolean
    touch_target_compliant: boolean
    accessibility_changes_required: string[]
    review_notes: string
    outstanding_issues: string[]
```

**Gate:** `impact_analysis.meets_adoption_threshold` must be true (minimum 2 products confirmed) to proceed. If this threshold is not met, halt the workflow and advise the requester that the component needs broader adoption before it can be considered for GDS inclusion. All design and accessibility outstanding issues must be resolved or have a documented resolution plan before the Build Agent begins.

---

## Agent 3: Build Agent

**Purpose:** Refactor or rebuild the component to GDS engineering standards and verify it through QA testing.

**Skills invoked (in order):**
1. `gds:engineering-build`
2. `gds:qa-testing`

**Instructions:**

Invoke `gds:engineering-build` using the full `design_context`, `intake_context`, and the existing source code references from `intake_context.current_locations`. The build for add-to-gds is a refactor or rebuild — not a greenfield implementation. The build should:
- Start from the existing implementation(s) identified in `intake_context.current_locations`
- Refactor or rebuild to address all issues identified in `design_context.design_review.design_changes_required` and `design_context.accessibility_review.accessibility_changes_required`
- Replace all hardcoded or product-specific values with GDS design tokens
- Generalise the props API per `design_context.design_review.api_changes_required` — remove product-specific props, rename props to follow GDS conventions
- Implement all missing states identified in `design_context.design_review.missing_states`
- Implement all missing keyboard interactions from `design_context.accessibility_review.missing_keyboard_interactions`
- Apply correct ARIA role and properties per the accessibility review
- Write unit tests, interaction tests, and Storybook stories covering all variants and states
- If `design_context.impact_analysis.implementation_consistency` is `significant_divergences`, document the reconciliation decisions made and the rationale

Then invoke `gds:qa-testing`. Since this is an existing component with real-world usage, QA testing should additionally cover:
- Visual comparison against the existing product implementations — the GDS version should be recognisably consistent with what teams are already using, modulo intentional GDS-standard improvements
- Cross-browser testing (Chrome, Firefox, Safari, Edge — latest two versions)
- Cross-device testing (desktop, tablet, mobile)
- Screen reader testing (NVDA + Chrome on Windows, VoiceOver + Safari on macOS, TalkBack on Android)
- Keyboard-only navigation testing
- Automated accessibility checks (axe or equivalent) — must show resolution of all issues found in `design_context.accessibility_review.existing_accessibility_issues`
- Performance: bundle size impact assessed, no render-blocking, no excessive re-renders

**Context output (passed to Governance Agent):**
```
build_context:
  engineering_build:
    status: complete | blocked
    component_path: string
    storybook_url: string
    refactor_notes: string            # summary of what changed from the existing implementation
    api_changes_summary: string       # what props were renamed, removed, or added
    token_compliance: boolean
    states_implemented: string[]
    reconciliation_decisions: string  # populated if significant_divergences
    test_coverage_percent: number
    bundle_size_delta: string
    build_notes: string
  qa_testing:
    status: passed | failed
    visual_consistency_with_existing: passed | failed
    cross_browser_results: { browser: string, result: passed | failed }[]
    cross_device_results: { device: string, result: passed | failed }[]
    screen_reader_results: { tool: string, result: passed | failed }[]
    keyboard_navigation: passed | failed
    accessibility_audit_score: string
    accessibility_issues_resolved: boolean   # confirms all prior issues are fixed
    performance_assessment: string
    defects_found: { severity: string, description: string, resolved: boolean }[]
    qa_notes: string
```

**Gate:** `gds:qa-testing` must return `status: passed` with no unresolved high or critical defects. `accessibility_issues_resolved` must be true — all accessibility issues identified in the design review must be fixed before governance review.

---

## Agent 4: Governance Agent

**Purpose:** Present the component to the GDS steering group for formal approval. This is a mandatory gate. No component can be added to GDS without steering group sign-off. This agent is unique to the add-to-gds workflow.

**Skills invoked:** None (governance is performed directly by this agent through the GDS steering group process)

**Instructions:**

Using the full context accumulated from all previous agents, prepare a **Governance Brief** for the GDS steering group. The brief should be clear, concise, and evidence-based. It is not a design document — it is a decision document. The steering group needs to evaluate whether this component should become part of the GDS.

**Governance Brief contents:**

1. **Executive summary** (2-3 sentences): What is the component, and why is it being proposed for GDS?

2. **Component overview**
   - Name and description
   - Link to the approved Figma spec
   - Link to the Storybook implementation
   - Key props and variants (summary, not exhaustive)

3. **Cross-product evidence** (from `intake_context.cross_product_usage` and `design_context.impact_analysis`)
   - Which products currently use this component or a variant of it?
   - Usage frequency and surface area
   - Additional teams that have confirmed they would adopt the GDS version
   - Total estimated user impact

4. **Design quality evidence** (from `design_context.design_review`)
   - Confirmation that the component meets GDS design standards
   - Summary of changes made from the existing implementation to meet GDS standards
   - GDS token compliance confirmed

5. **Accessibility compliance** (from `design_context.accessibility_review` and `build_context.qa_testing`)
   - WCAG compliance level achieved (AA minimum)
   - Confirmation that all previously identified accessibility issues have been resolved
   - Screen reader testing results

6. **Engineering quality evidence** (from `build_context`)
   - Test coverage
   - Bundle size impact
   - Performance assessment
   - QA pass status

7. **Risks and mitigations**
   - Any known risks, edge cases, or limitations
   - Migration path for teams currently using divergent implementations

8. **Recommendation**
   - Clear recommendation: approve for GDS inclusion

**Steering group approval process:**

Present the governance brief to the GDS steering group through the established steering group process (Slack channel, Jira ticket, or meeting — per current GDS governance procedures). Record the outcome:

- **Approved:** Proceed to the Release Agent
- **Approved with conditions:** Document the conditions. If conditions can be met without returning to Build, address them and confirm approval before proceeding. If conditions require engineering changes, return to the Build Agent.
- **Deferred:** Document the reason for deferral and the conditions under which the proposal can be resubmitted. Halt the workflow and notify the requester.
- **Rejected:** Document the reason for rejection. Halt the workflow and notify the requester with a clear explanation and any guidance for the future.

**Context output (passed to Release Agent):**
```
governance_context:
  governance_brief:
    prepared: boolean
    brief_url: string              # link to the prepared governance brief document
  steering_group_review:
    status: approved | approved_with_conditions | deferred | rejected
    review_date: string
    reviewers: string[]
    approval_conditions: string[]  # populated if approved_with_conditions
    conditions_met: boolean        # populated if approved_with_conditions
    deferral_reason: string        # populated if deferred
    rejection_reason: string       # populated if rejected
    resubmission_guidance: string  # populated if deferred or rejected
    review_notes: string
  requester_notified: boolean
```

**Gate:** `steering_group_review.status` must be `approved` (or `approved_with_conditions` with `conditions_met: true`) to proceed to the Release Agent. Any other outcome halts the workflow.

---

## Agent 5: Release Agent

**Purpose:** Document the component as a new GDS addition and release it with a full announcement, since this is a meaningful expansion of the GDS component catalogue.

**Skills invoked (in order):**
1. `gds:documentation`
2. `gds:release-and-announce`

**Instructions:**

Invoke `gds:documentation` to create a complete new documentation page for the component. Because this is a formally approved new GDS addition, the documentation should be comprehensive:
- Component overview and intended use cases
- When to use / when not to use
- Live interactive examples (Storybook embed)
- All variants and states with visual examples
- Full props/slots/events API table
- Keyboard interaction table
- Accessibility guidance for consuming teams
- Design tokens used by this component
- Migration guide for teams currently using the product-specific implementations: how to migrate from the product version to the GDS version, what props have changed, what has been removed
- Changelog entry: this is a minor version increment (new component addition = non-breaking)
- Governance approval reference: document that this component went through the steering group approval process and was approved

Then invoke `gds:release-and-announce` for a full announcement. Because this is a new GDS component (not just a variant update), the announcement should be broader and more prominent:
- Semantic version: minor increment (e.g. 3.4.0 → 3.5.0)
- Publish to the GDS package registry
- Post to #gds-announcements with a detailed announcement (not just a release note) — include what the component is, why it was added, who asked for it, and how to adopt it
- Post to #gds-releases with the technical release details
- Directly notify all products and teams identified in `intake_context.cross_product_usage.products_using` and `design_context.impact_analysis.additional_teams_would_adopt` — these teams were part of the evidence for adoption and should be first to know
- Include links to: new documentation page, Storybook, migration guide
- Thank the contributing team (from `intake_context.requester`) in the announcement — this workflow is community-driven and contributions should be celebrated

**Context output (workflow complete):**
```
release_context:
  documentation:
    status: published | draft
    docs_url: string
    migration_guide_url: string
    changelog_entry: string
    governance_reference_included: boolean
  release:
    version: string
    version_bump_type: minor
    package_published: boolean
    announcement_sent: boolean
    notified_teams: string[]
    contributing_team_acknowledged: boolean
    release_notes_url: string
```

---

## Full Context Flow Summary

```
Intake Agent
  └─ gds:request-intake      ──┐
  └─ gds:duplicate-check       ├──► intake_context
                               │
        [Early exit gates]     │
        already_in_gds? ───────┴──► Halt: redirect to existing GDS component
        should_be_variant? ────────► Halt: redirect to gds:new-variant
                               │
Design Agent                   │
  └─ gds:impact-analysis    ◄──┘
  └─ gds:design-review
  └─ gds:accessibility-review
  └────────────────────────────────► design_context

        [Adoption threshold gate]
        meets_adoption_threshold? ─► Halt if false: insufficient cross-product evidence

Build Agent
  └─ gds:engineering-build  ◄───── design_context + intake_context
  └─ gds:qa-testing
  └────────────────────────────────► build_context

        [QA gate]
        qa_testing.status === passed? ─► Halt if failed

Governance Agent              ◄───── intake_context + design_context + build_context
  └─ Prepare governance brief
  └─ Present to steering group
  └────────────────────────────────► governance_context

        [Governance approval gate]
        steering_group_review.status? ─► Halt if deferred or rejected

Release Agent
  └─ gds:documentation       ◄───── intake_context + design_context + build_context + governance_context
  └─ gds:release-and-announce
  └────────────────────────────────► release_context (workflow complete)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Already in GDS | After Intake Agent | duplicate_check.already_in_gds must be false. If true, halt and redirect to existing component. |
| Should be variant | After Intake Agent | duplicate_check.should_be_variant_instead must be false. If true, halt and redirect to gds:new-variant. |
| Adoption threshold | After Design Agent | impact_analysis.meets_adoption_threshold must be true. Minimum 2 products must be confirmed users. |
| Design and accessibility gate | After Design Agent | All three design skills must return approved or approved_with_changes with all issues resolved and all accessibility issues from the existing implementation documented with a resolution plan. |
| QA gate | After Build Agent | qa-testing must return passed. accessibility_issues_resolved must be true. No unresolved high or critical defects. |
| Governance gate | After Governance Agent | steering_group_review.status must be approved or approved_with_conditions with all conditions met. Deferred or rejected outcomes halt the workflow. |
