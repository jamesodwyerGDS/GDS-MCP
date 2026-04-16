---
name: gds:new-component
description: End-to-end workflow for creating a brand new GDS component from scratch. Orchestrates five agents — Intake, Research, Design, Build, and Release — to take a component request from raw idea through to published documentation and team announcement.
triggers:
  - "I need a new component"
  - "create a new component"
  - "build a new component"
  - "add a new component to GDS"
  - gds:new-component
---

# Workflow: New Component

## Overview

This workflow handles the full lifecycle of creating a net-new component in the Global Design System. It is the most comprehensive workflow, spanning five sequential agents. Each agent produces a structured context object that is passed to the next agent as its input.

Use this workflow when:
- A component type does not exist in GDS at all
- No existing component can reasonably be extended to cover the need
- The request has been confirmed as a new addition (not a variant or migration)

---

## Agent Pipeline

```
Intake Agent → Research Agent → Design Agent → Build Agent → Release Agent
```

---

## Agent 1: Intake Agent

**Purpose:** Understand what is being requested, why it is needed, and where it sits in the backlog.

**Skills invoked (in order):**
1. `gds:request-intake`
2. `gds:triage`

**Instructions:**

Invoke `gds:request-intake` first. Capture the following from the requester:
- Component name (working name is fine)
- Description: what the component does and how users interact with it
- Use cases: which products or surfaces need it, and in what contexts
- Requirements: functional requirements, states (default, hover, focus, disabled, error, loading, etc.), responsive behaviour
- Design assets: links to Figma files, mockups, or reference designs if available
- Requester details: team, product, Jira ticket or GitHub issue if one exists
- Priority signal: is there a deadline, a launch, or a dependent feature driving this?

Once intake is complete, invoke `gds:triage`. Assess:
- Urgency: is there a hard deadline or blocking dependency?
- Strategic alignment: does this fit the GDS roadmap and current quarter goals?
- Effort estimate: rough sizing (S / M / L / XL) based on component complexity
- Backlog position: recommended priority relative to existing backlog items

**Context output (passed to Research Agent):**
```
intake_context:
  component_name: string
  description: string
  use_cases: string[]
  requirements:
    states: string[]
    responsive: boolean
    interactions: string[]
  design_assets: string[]         # Figma links or file paths
  requester:
    team: string
    product: string
    ticket: string
  triage:
    urgency: low | medium | high | critical
    effort: S | M | L | XL
    priority_recommendation: string
    alignment_notes: string
```

---

## Agent 2: Research Agent

**Purpose:** Investigate how other design systems have solved this problem. Identify proven API patterns, accessibility requirements, and design precedents before any design work begins. This agent is unique to the new-component workflow.

**Skills invoked:** None (research is performed directly by this agent)

**Instructions:**

Using the `intake_context.component_name`, `intake_context.description`, and `intake_context.use_cases` from the Intake Agent output, perform the following research steps:

1. **Audit existing design systems.** Examine how the following systems implement this component type. For each, capture: component name, props/API surface, design variants, interaction patterns, and accessibility notes.
   - Google Material Design 3
   - Adobe Spectrum
   - IBM Carbon Design System
   - Atlassian Design System
   - GitHub Primer
   - Any other directly relevant system

2. **Identify common API patterns.** Across the systems reviewed, what props, slots, events, and composition patterns appear consistently? What naming conventions are used? What are the divergences and why?

3. **Gather accessibility requirements.** Identify the relevant ARIA roles, properties, and patterns from the ARIA Authoring Practices Guide (APG) for this component type. Note any keyboard interaction patterns, focus management requirements, and screen reader announcements.

4. **Surface best practices.** Document any known pitfalls, anti-patterns, or implementation decisions that have caused problems in other systems.

5. **Draft an initial API proposal.** Based on the research, propose a minimal and extensible props/slots/events API for the GDS implementation. This is a draft for the Design Agent to validate and refine — not a final decision.

**Context output (passed to Design Agent):**
```
research_context:
  design_system_audit:
    - system: string           # e.g. "Material Design 3"
      component_name: string
      api_surface: string      # summary of props/slots/events
      variants: string[]
      accessibility_notes: string
      reference_url: string
  common_patterns:
    props: string[]
    events: string[]
    slots: string[]
    naming_conventions: string
    divergences: string
  accessibility_requirements:
    aria_role: string
    aria_properties: string[]
    keyboard_interactions: string[]
    focus_management: string
    screen_reader_notes: string
    apg_pattern_url: string
  best_practices: string[]
  anti_patterns: string[]
  proposed_api:
    props: { name: string, type: string, default: string, description: string }[]
    events: { name: string, payload: string, description: string }[]
    slots: { name: string, description: string }[]
```

---

## Agent 3: Design Agent

**Purpose:** Validate the component design against GDS standards and confirm it meets accessibility requirements before engineering begins.

**Skills invoked (in order):**
1. `gds:design-review`
2. `gds:accessibility-review`

**Instructions:**

Invoke `gds:design-review` using the `intake_context` (design assets, requirements) and `research_context` (proposed API, design system audit). The design review should assess:
- Correct use of GDS design tokens (colour, typography, spacing, elevation, radius)
- Consistency with existing GDS component patterns and visual language
- Coverage of all required states from the intake (default, hover, focus, disabled, error, loading, etc.)
- Responsive behaviour across breakpoints
- Alignment with the proposed API from the Research Agent
- Any deviations from GDS conventions and their justification

Then invoke `gds:accessibility-review` using the design assets and the `research_context.accessibility_requirements`. The accessibility review should confirm:
- Correct ARIA role and properties applied
- Sufficient colour contrast for all states (WCAG AA minimum, AAA where feasible)
- Focus indicator is visible and meets WCAG 2.4.11 (Focus Appearance)
- Keyboard interaction model matches the APG pattern
- Touch target sizes meet WCAG 2.5.5 (44x44px minimum)
- Motion/animation respects prefers-reduced-motion

**Context output (passed to Build Agent):**
```
design_context:
  design_review:
    status: approved | approved_with_changes | rejected
    token_compliance: boolean
    states_covered: string[]
    responsive_spec: string
    figma_link: string          # final approved Figma spec
    review_notes: string
    outstanding_issues: string[]
  accessibility_review:
    status: approved | approved_with_changes | rejected
    wcag_level: AA | AAA
    aria_role: string
    aria_properties: string[]
    keyboard_interactions: string[]
    contrast_ratios: { state: string, ratio: string }[]
    focus_indicator_compliant: boolean
    touch_target_compliant: boolean
    reduced_motion_handled: boolean
    review_notes: string
    outstanding_issues: string[]
  final_api:
    props: { name: string, type: string, default: string, description: string }[]
    events: { name: string, payload: string, description: string }[]
    slots: { name: string, description: string }[]
```

**Gate:** Both `gds:design-review` and `gds:accessibility-review` must return `status: approved` or `status: approved_with_changes` with all outstanding issues resolved before proceeding to the Build Agent. If either returns `status: rejected`, return to the requester with specific feedback and halt the workflow.

---

## Agent 4: Build Agent

**Purpose:** Implement the component to GDS engineering standards, then verify it through QA testing.

**Skills invoked (in order):**
1. `gds:engineering-build`
2. `gds:qa-testing`

**Instructions:**

Invoke `gds:engineering-build` using the full `design_context` (approved Figma spec, final API, accessibility requirements) and `intake_context` (requirements, states). The build should:
- Implement the component according to the approved Figma spec
- Implement the finalised props/slots/events API from `design_context.final_api`
- Apply all GDS design tokens — no hardcoded values
- Implement all required states
- Implement keyboard interactions per `design_context.accessibility_review.keyboard_interactions`
- Apply ARIA role and properties per `design_context.accessibility_review`
- Handle `prefers-reduced-motion` for any animations
- Write unit tests and interaction tests
- Write Storybook stories covering all variants and states

Then invoke `gds:qa-testing` using the build output. QA testing should cover:
- Visual verification against the approved Figma spec for all states
- Cross-browser testing (Chrome, Firefox, Safari, Edge — latest two versions each)
- Cross-device testing (desktop, tablet, mobile)
- Screen reader testing (NVDA + Chrome on Windows, VoiceOver + Safari on macOS, TalkBack on Android)
- Keyboard-only navigation testing
- Automated accessibility checks (axe or equivalent)
- Performance: no render-blocking, no excessive re-renders, bundle size impact assessed

**Context output (passed to Release Agent):**
```
build_context:
  engineering_build:
    status: complete | blocked
    component_path: string       # path in the GDS repo
    storybook_url: string
    api_implemented: boolean
    states_implemented: string[]
    token_compliance: boolean
    test_coverage_percent: number
    bundle_size_delta: string    # e.g. "+1.2kB gzipped"
    build_notes: string
  qa_testing:
    status: passed | failed
    visual_regression: passed | failed
    cross_browser_results: { browser: string, result: passed | failed }[]
    cross_device_results: { device: string, result: passed | failed }[]
    screen_reader_results: { tool: string, result: passed | failed }[]
    keyboard_navigation: passed | failed
    accessibility_audit_score: string
    performance_assessment: string
    defects_found: { severity: string, description: string, resolved: boolean }[]
    qa_notes: string
```

**Gate:** `gds:qa-testing` must return `status: passed` with no unresolved defects of severity `high` or `critical` before proceeding to the Release Agent. Lower-severity defects may be logged as known issues with resolution timelines.

---

## Agent 5: Release Agent

**Purpose:** Document the component and release it to consumers with a formal announcement.

**Skills invoked (in order):**
1. `gds:documentation`
2. `gds:release-and-announce`

**Instructions:**

Invoke `gds:documentation` using the full workflow context. Create the component documentation page including:
- Component overview and intended use cases (from `intake_context`)
- When to use / when not to use
- Live interactive examples (Storybook embed or equivalent)
- All variants and states with visual examples
- Full props/slots/events API table (from `design_context.final_api`)
- Keyboard interaction table
- Accessibility guidance for consuming teams
- Design tokens used by this component
- Changelog entry for this initial release

Then invoke `gds:release-and-announce` to publish the component and notify teams. This should:
- Determine the correct semantic version bump (new component = minor version increment)
- Update the package changelog
- Publish to the GDS package registry
- Post announcement to GDS Slack channels (#gds-announcements, #gds-releases)
- Notify teams listed in `intake_context.requester` and any other teams that expressed interest during intake
- Link to the new documentation page and Storybook in the announcement

**Context output (workflow complete):**
```
release_context:
  documentation:
    status: published | draft
    docs_url: string
    changelog_entry: string
  release:
    version: string              # semver, e.g. "3.4.0"
    package_published: boolean
    announcement_sent: boolean
    notified_teams: string[]
    release_notes_url: string
```

---

## Full Context Flow Summary

```
Intake Agent
  └─ gds:request-intake  ──┐
  └─ gds:triage            ├──► intake_context
                           │
Research Agent             │
  └─ (direct research) ◄───┘
  └─────────────────────────────► research_context
                           │
Design Agent               │
  └─ gds:design-review  ◄──┴─── intake_context + research_context
  └─ gds:accessibility-review
  └─────────────────────────────► design_context
                           │
Build Agent                │
  └─ gds:engineering-build ◄──── design_context + intake_context
  └─ gds:qa-testing
  └─────────────────────────────► build_context
                           │
Release Agent              │
  └─ gds:documentation  ◄──┴─── intake_context + design_context + build_context
  └─ gds:release-and-announce
  └─────────────────────────────► release_context (workflow complete)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Design gate | After Design Agent | Both design-review and accessibility-review return approved or approved_with_changes with all issues resolved |
| QA gate | After Build Agent | qa-testing returns passed with no unresolved high/critical defects |

If either gate fails, the workflow halts and returns to the relevant agent with specific remediation guidance. The workflow does not skip gates.
