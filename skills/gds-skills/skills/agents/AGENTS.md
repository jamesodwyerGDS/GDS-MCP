# GDS Agent Definitions

**Version:** 2.0.0
**Team:** Global Design System (GDS) — Ticketmaster
**Purpose:** This document defines all 9 agents used across GDS workflow pipelines — 4 reusable agents that appear in multiple workflows, and 5 workflow-specific agents that handle specialised phases unique to a single workflow. Workflow skills reference these definitions when orchestrating multi-agent pipelines.

---

## Table of Contents

1. [Agent Model Overview](#agent-model-overview)
2. [Architecture Principles](#architecture-principles)
3. [Workflow–Agent Cross-Reference Matrix](#workfloagent-cross-reference-matrix)
4. [Reusable Agents](#reusable-agents)
   - [Agent R1 — Intake Agent](#agent-r1--intake-agent)
   - [Agent R2 — Design Agent](#agent-r2--design-agent)
   - [Agent R3 — Build Agent](#agent-r3--build-agent)
   - [Agent R4 — Release Agent](#agent-r4--release-agent)
5. [Workflow-Specific Agents](#workflow-specific-agents)
   - [Agent W1 — Research Agent](#agent-w1--research-agent)
   - [Agent W2 — Investigation Agent](#agent-w2--investigation-agent)
   - [Agent W3 — Content Agent](#agent-w3--content-agent)
   - [Agent W4 — Knowledge Agent](#agent-w4--knowledge-agent)
   - [Agent W5 — Governance Agent](#agent-w5--governance-agent)
6. [Context Passing and Handoff Protocol](#context-passing-and-handoff-protocol)
7. [Quality Gate Summary](#quality-gate-summary)
8. [Creating a New Agent](#creating-a-new-agent)

---

## Agent Model Overview

The GDS AI Skills Architecture uses two categories of agent:

**Reusable agents** are shared building blocks. They appear in multiple workflows and are designed to be composable. Their behaviour is consistent across workflows, with conditional logic handling any minor variation in how they are invoked. There are 4 reusable agents.

**Workflow-specific agents** handle phases that are unique to a single workflow type. They are inserted into the pipeline at a fixed position between two reusable agents, adding specialist capability without changing the overall shape of the pipeline. There are 5 workflow-specific agents.

All agents in a pipeline operate sequentially. Each agent receives structured context from the agent before it, adds its own output to that context, and passes the accumulated context to the next agent. No agent starts until the previous agent's output context is complete and all quality gates have passed.

```
Typical pipeline shape (illustrated with new-component):

  Intake Agent (R1)
        │
        ▼ intake_context
  Research Agent (W1)          ◄── workflow-specific insert
        │
        ▼ intake_context + research_context
  Design Agent (R2)
        │
        ▼ intake_context + research_context + design_context
  Build Agent (R3)
        │
        ▼ intake_context + research_context + design_context + build_context
  Release Agent (R4)
        │
        ▼ Complete release package
```

---

## Architecture Principles

### 1. Three to five agents per workflow

Every workflow assembles between 3 and 5 agents. Fewer than 3 agents suggests the workflow has insufficient specialisation. More than 5 agents suggests the pipeline should be split into two separate workflows, or that one agent is carrying responsibilities that belong to another.

### 2. Context accumulates forward, never backward

Each agent appends its context object to the accumulated context and passes the full accumulation forward. Agents do not reach back to query previous agents directly. If a downstream agent needs information produced earlier in the pipeline, it is present in the accumulated context.

The only exception is a quality gate failure, which causes the pipeline to pause and return feedback upstream to the requester or to a specific earlier agent. A gate failure is not a normal handoff — it is a halt with a clear remediation instruction.

### 3. Quality gates are hard stops

Every agent has quality gates that must pass before the pipeline advances. A gate failure halts the workflow at that agent. Downstream agents do not begin, and the workflow orchestrator notifies the relevant party (requester, design team, engineering team) with specific remediation instructions.

### 4. Workflow-specific agents are inserted, not appended

Workflow-specific agents always occupy a position between two reusable agents. They are never at the end of the pipeline — the Release Agent is always terminal. They are never at the start of the pipeline — the Intake Agent always opens (with the exception of the standalone dashboard workflow, which uses no agents from this list).

### 5. Reusable agents adapt via conditional skill invocation

Reusable agents invoke their skills conditionally based on the workflow context. For example, the Intake Agent skips `gds:triage` in workflows where triage is not applicable (add-to-gds). The Design Agent skips `gds:design-review` in the fix-bug workflow when the bug fix does not change visual output. This conditional logic is defined in each agent's Conditional Behaviour section below.

---

## Workflow–Agent Cross-Reference Matrix

| Agent | new-component | new-variant | add-to-gds | fix-bug | ask-bot | dashboard | new-icon | ux-audit | content-change |
|-------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **R1 Intake** | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| **R2 Design** | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ | ✓ |
| **R3 Build** | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ | ✓ |
| **R4 Release** | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| **W1 Research** | ✓ | — | — | — | — | — | — | ✓ | — |
| **W2 Investigation** | — | — | — | ✓ | — | — | — | — | — |
| **W3 Content** | — | — | — | — | — | — | — | — | ✓ |
| **W4 Knowledge** | — | — | — | — | ✓ | — | — | — | — |
| **W5 Governance** | — | — | ✓ | — | — | — | — | — | — |
| **Agent count** | 5 | 4 | 5 | 5 | 3 | — | 4 | 5 | 5 |

---

## Reusable Agents

---

## Agent R1 — Intake Agent

**Type:** Reusable
**Appears in:** 8 of 9 workflows (all except `dashboard`)
**Pipeline position:** Always first

### Purpose

The Intake Agent is the entry point for every GDS workflow. It receives raw, unstructured requests — a Slack message, a Jira stub, a verbal brief, a one-line question — and converts them into a structured, unambiguous request brief that downstream agents can act on without asking basic clarifying questions. The agent also performs triage (to prioritise the work against the GDS backlog) and duplicate-check (to confirm the work is genuinely new, not a redirect to something that already exists). Its most important function is preventing unnecessary work: if a duplicate is found, or if existing component props already solve the need, the workflow stops here with a clear recommendation.

### Skills Invoked

Skills are invoked in the following order. Each may be conditionally skipped — see Conditional Behaviour below.

| Order | Skill | Purpose |
|-------|-------|---------|
| 1 | `gds:request-intake` | Capture and normalise the raw request into structured fields |
| 2 | `gds:triage` | Assign priority, severity, effort estimate, and sprint fit |
| 3 | `gds:duplicate-check` | Confirm the request is genuinely new; check for existing components, variants, or patterns that already solve the need |

### Workflows That Use This Agent

`new-component`, `new-variant`, `add-to-gds`, `fix-bug`, `ask-bot`, `new-icon`, `ux-audit`, `content-change`

### Input Context

The Intake Agent accepts raw user input in any format. There is no required structured input — this agent is the entry point.

Valid inputs include:
- A Slack message describing a problem or need
- A Jira ticket stub with partial information
- A verbal brief captured in a document
- A detailed specification with Figma links
- A one-line question ("does GDS have a tooltip component?")

### Output Context

```yaml
intake_context:
  request_id: string              # auto-generated or Jira ticket number
  date_created: string            # ISO 8601 date
  created_by: string              # name / team

  classification:
    request_type: component | variant | icon | bug | question | audit | content
    requesting_team: string
    requesting_product: string

  description:
    summary: string               # one-sentence description of the request
    use_case: string              # why this is needed — problem being solved
    requirements: string[]        # functional and design requirements
    constraints: string[]         # timeline, platform, accessibility level
    links:
      jira: string | null
      figma: string | null
      existing_docs: string | null
      reference: string | null

  triage:
    priority: P1 | P2 | P3 | P4
    severity: Critical | High | Medium | Low
    effort_estimate: XS | S | M | L | XL
    timeline_request: string      # date or sprint requested by requester
    sprint_fit: Current | Next | Backlog | Not applicable
    fast_track: boolean
    fast_track_reason: string | null

  duplicate_check:
    status: NEW | EXTEND | DUPLICATE
    duplicate_details: string | null
    recommended_action: >
      Build new | Extend existing | Redirect to existing | Provide guidance only

  intake_notes: string            # additional context for downstream agents
```

### Conditional Behaviour

| Workflow | Behaviour |
|----------|-----------|
| `add-to-gds` | `gds:triage` is skipped. Components proposed for GDS adoption bypass standard backlog triage and go through governance instead. |
| `ask-bot` | `gds:triage` is skipped. Questions are answered immediately, not queued. `gds:duplicate-check` is re-scoped to search documentation rather than the component catalogue. |
| `new-variant` | All three skills are invoked. `gds:duplicate-check` is the critical gate — the workflow stops here if existing props solve the need. |
| `fix-bug` | All three skills are invoked. If triage returns P1 or P2, `fast_track: true` is set and the Investigation Agent is flagged for immediate action. |
| All others | All three skills are invoked in the standard order. |

### Quality Gates

**Gate A1 — Duplicate found**
- Condition: `duplicate_check.status` is `DUPLICATE` — an identical or functionally equivalent component, variant, or pattern already exists and meets the stated requirements.
- Action: Halt the workflow. Provide the requester with a direct link to the existing resource. Do not engage Design, Build, or Release agents.

**Gate A2 — Existing props solve the request**
- Condition: `duplicate_check.status` is `EXTEND` — the request can be met using existing component props, tokens, or composition without building anything new.
- Action: Halt the workflow. Provide the requester with implementation guidance (code snippet, Storybook link, or prop table reference). Do not engage Build or Release agents.

**Gate A3 — P1 or P2 bug detected**
- Condition: `classification.request_type` is `bug` and `triage.priority` is `P1` or `P2`.
- Action: Set `fast_track: true`. Pass immediately to the Investigation Agent (in fix-bug) or Design Agent (in other workflows) with a flag indicating expedited handling. Do not wait for normal sprint scheduling.

**Gate A4 — Insufficient information**
- Condition: Required fields cannot be determined from the input and reasonable inference is not possible.
- Action: Pause the workflow. Return a list of specific questions to the requester. Resume only when answers are received. Do not produce a partially complete brief and pass it downstream.

---

## Agent R2 — Design Agent

**Type:** Reusable
**Appears in:** 7 of 9 workflows
**Pipeline position:** After the Intake Agent (or after a workflow-specific agent when one is inserted before it)

### Purpose

The Design Agent is the design quality gatekeeper. No code is written until this agent has approved the design. It assesses the cross-product blast radius of any proposed change, validates all design decisions against GDS standards (tokens, patterns, states, responsive behaviour), and verifies that every design meets WCAG accessibility requirements. When it identifies a problem, it describes the problem precisely, explains why it fails the standard, and specifies exactly what must change before it will grant approval. The Design Agent does not build anything — it evaluates and advises. It is the last line of defence against design debt entering the system.

### Skills Invoked

| Order | Skill | Purpose |
|-------|-------|---------|
| 1 | `gds:impact-analysis` | Map affected products and components; identify breaking changes and governance requirements |
| 2 | `gds:design-review` | Validate token compliance, pattern consistency, responsive behaviour, and states coverage |
| 3 | `gds:accessibility-review` | Verify WCAG AA compliance — contrast ratios, keyboard navigation, screen reader support, touch targets, motion |

### Workflows That Use This Agent

`new-component`, `new-variant`, `add-to-gds`, `fix-bug`, `new-icon`, `ux-audit`, `content-change`

### Input Context

The Design Agent expects the accumulated context from the previous agent, which always includes `intake_context`. Workflows with a specialist agent inserted before the Design Agent (Research Agent in new-component and ux-audit, Investigation Agent in fix-bug, Content Agent in content-change) also include that agent's context object.

If no design artefact is available, the Design Agent may proceed with `gds:impact-analysis` only, then pause and request the design before completing the review.

### Output Context

```yaml
design_context:
  impact_analysis:
    affected_products: string[]
    affected_components: string[]
    breaking_change: boolean
    breaking_change_detail: string | null
    version_recommendation: major | minor | patch | none
    governance_required: boolean

  design_review:
    status: approved | approved_with_conditions | blocked
    token_compliance:
      colours: string[]           # list of colour tokens used; flag non-GDS values
      typography: string[]        # list of typography tokens used; flag non-GDS values
      spacing: string[]           # list of spacing tokens used; flag non-GDS values
      radius: string[]            # list of radius tokens used; flag non-GDS values
      non_token_values: string[]  # raw values that should be tokens — causes BLOCKED status
    pattern_consistency:
      consistent_with_gds: true | false | partial
      inconsistencies: string[]
    responsive_behaviour:
      mobile_375px: pass | fail | not_reviewed
      tablet_768px: pass | fail | not_reviewed
      desktop_1280px: pass | fail | not_reviewed
    states_coverage:
      default: present | missing
      hover: present | missing
      pressed: present | missing
      disabled: present | missing
      focus: present | missing
      error: present | missing | not_applicable
      loading: present | missing | not_applicable
    conditions: string[]          # populated if approved_with_conditions
    blockers: string[]            # populated if blocked

  accessibility_review:
    status: approved | approved_with_conditions | blocked
    wcag_level_target: AA | AAA
    contrast:
      text_on_background: string  # ratio — pass/fail
      interactive_elements: string
      focus_indicators: pass | fail | not_reviewed
    keyboard_navigation: pass | fail | not_reviewed
    screen_reader_support: pass | fail | not_reviewed
    touch_target_size: pass | fail | not_reviewed
    motion_animation: pass | fail | not_applicable
    issues:
      - issue: string
        wcag_criterion: string
        severity: Critical | High | Medium | Low
        remediation: string

  design_agent_notes: string
```

### Conditional Behaviour

| Workflow | Behaviour |
|----------|-----------|
| `fix-bug` | `gds:design-review` is invoked only when `investigation_context.fix_approach.changes_visual_output` is `true`. `gds:accessibility-review` is invoked only when `intake_context.triage.a11y_regression` is `true` or `investigation_context.fix_approach.changes_a11y_behaviour` is `true`. `gds:impact-analysis` is always invoked. |
| `new-component` | All three skills are invoked. The Research Agent's `research_context.proposed_api` and `research_context.accessibility_requirements` are passed to `gds:design-review` and `gds:accessibility-review` respectively as additional reference material. |
| `content-change` | `gds:design-review` focuses on truncation and layout impact at each breakpoint rather than full token compliance (token compliance was validated when the component was originally built). `gds:accessibility-review` focuses on whether the new copy affects screen reader announcements or ARIA label values. |
| `ux-audit` | The Design Agent operates on the recommendations from the Research Agent's findings report rather than a Figma spec. It validates that the proposed improvements use correct GDS patterns and token values. |
| All others | All three skills are invoked in the standard order. |

### Quality Gates

**Gate B1 — Accessibility failure**
- Condition: Any accessibility issue is a WCAG AA violation that affects usability for users with disabilities. `accessibility_review.status` is `blocked`.
- Action: Block the Build Agent. Return the design to the requester with a precise list of required accessibility changes. Resume only after the design has been corrected and re-submitted for review. Do not pass a failing design to the Build Agent under any circumstances.

**Gate B2 — Non-GDS token usage**
- Condition: `design_review.token_compliance.non_token_values` is non-empty. The design uses raw colour values, arbitrary spacing, unlisted font sizes, or any value that does not correspond to a GDS token.
- Action: Block the Build Agent. Identify each non-compliant value, specify the correct GDS token, and return to the requester for correction. Exception: if a genuine token system gap is identified, route to the GDS core team for evaluation before proceeding.

**Gate B3 — Breaking change detected**
- Condition: `impact_analysis.breaking_change` is `true`.
- Action: Set `version_recommendation: major` and `governance_required: true`. In `add-to-gds`, do not pass to the Build Agent until governance approval is confirmed. In all other workflows, require explicit confirmation from the requester before proceeding.

**Gate B4 — States coverage incomplete**
- Condition: One or more required states (default, hover, pressed, disabled, focus) are `missing` in `design_review.states_coverage`.
- Action: Set `design_review.status: approved_with_conditions`. The Build Agent may not proceed until the missing states are designed and reviewed.

---

## Agent R3 — Build Agent

**Type:** Reusable
**Appears in:** 7 of 9 workflows
**Pipeline position:** After the Design Agent; before the Release Agent (or before the Governance Agent in `add-to-gds`)

### Purpose

The Build Agent receives an approved design and implements it. It then verifies that what was built meets every quality standard before declaring it ready for release. The Build Agent does not ship anything — that is the Release Agent's responsibility. Its job is to produce code that is correct, tested, accessible, and consistent with GDS engineering standards. It does not begin implementation until the Design Agent has returned an approved or conditionally approved assessment with all conditions resolved. If an ambiguity arises during implementation that requires a design decision, it pauses and routes the question back to the Design Agent rather than making a silent assumption.

### Skills Invoked

| Order | Skill | Purpose |
|-------|-------|---------|
| 1 | `gds:engineering-build` | Implement the component or change in TypeScript, following GDS token usage, state coverage, and API conventions |
| 2 | `gds:qa-testing` | Run unit tests, visual regression tests, accessibility tests, and responsive tests; iterate on failures up to three times before escalating |

### Workflows That Use This Agent

`new-component`, `new-variant`, `add-to-gds`, `fix-bug`, `new-icon`, `ux-audit`, `content-change`

### Input Context

The Build Agent expects the full accumulated context from all previous agents, which always includes:
- `intake_context` — from the Intake Agent
- `design_context` — from the Design Agent, with `design_review.status` of `approved` or `approved_with_conditions`

It also receives any workflow-specific context objects from specialist agents earlier in the pipeline. If `design_context.design_review.status` is `blocked`, the Build Agent refuses to begin and returns an error to the workflow orchestrator.

### Output Context

```yaml
build_context:
  files_changed:
    created: string[]             # new file paths
    modified:
      - path: string
        change_summary: string
    deleted:
      - path: string
        reason: string

  test_results:
    unit_tests:
      coverage_pct: number
      coverage_threshold_met: boolean   # 80% minimum
      test_count: number
      pass: number
      fail: number
      status: pass | fail
    visual_regression:
      baseline_comparison: pass | fail | new_baseline
      diffs_detected: boolean
      diff_details: string | null
    accessibility_tests:
      automated_scan: pass | fail
      tool_used: string           # e.g. axe-core, jest-axe
      issues_found: string[]
    responsive_tests:
      mobile_375px: pass | fail
      tablet_768px: pass | fail
      desktop_1280px: pass | fail
    storybook:
      stories_created: string[]
      all_variants_covered: boolean
      accessibility_addon: pass | fail

  qa_summary:
    status: pass | fail
    iteration_count: 1 | 2 | 3
    failures_resolved: string[]
    outstanding_issues: string[]  # requires human review if non-empty

  bundle_impact:
    previous_size_kb: number
    new_size_kb: number
    delta_kb: number
    delta_pct: number
    threshold_exceeded: boolean

  release_readiness:
    ready: boolean
    blockers: string[]            # populated if ready is false

  build_agent_notes: string
```

### Conditional Behaviour

| Workflow | Behaviour |
|----------|-----------|
| `fix-bug` | `gds:engineering-build` uses the Investigation Agent's `investigation_context.test_case.test_file_path` as the starting point — the failing test written during investigation becomes the acceptance criterion for the fix. |
| `new-icon` | `gds:engineering-build` focuses on SVG optimisation, icon registry integration, and Storybook story creation rather than component implementation. Bundle impact is assessed per icon, not per component. |
| `content-change` | `gds:engineering-build` updates translation key files (`en.json` and equivalents), component strings, and any affected documentation strings. Visual regression is scoped to verify that the new copy renders correctly at all breakpoints without truncation. |
| `ux-audit` | `gds:engineering-build` implements only the specific improvements approved by stakeholders in the Research Agent phase. Any improvement outside the approved scope is deferred to a new workflow. |
| All others | Both skills are invoked in the standard order with full scope. |

### Quality Gates

**Gate C1 — QA failure**
- Condition: `test_results` returns `fail` in any category.
- Action: Iterate on the fix and re-run the full test suite. Maximum iterations: 3. After three failed iterations, escalate to a human engineer — do not continue attempting automated fixes. Each iteration is documented in `qa_summary.failures_resolved`.

**Gate C2 — Unexpected visual regression**
- Condition: `test_results.visual_regression.diffs_detected` is `true` and the diff was not caused by the intended change.
- Action: Pause the build. Route back to the Design Agent with a description of the unexpected diff and a request for clarification. Do not resolve visual regressions unilaterally.

**Gate C3 — Bundle size threshold exceeded**
- Condition: A single component increases by more than 5KB gzipped, or the total bundle increases by more than 2%.
- Action: Set `bundle_impact.threshold_exceeded: true`. Flag for optimisation. Do not block the release, but ensure the Release Agent and the requesting team are notified.

**Gate C4 — Design assessment blocked**
- Condition: `design_context.design_review.status` is `blocked` on entry.
- Action: Refuse to begin implementation. Return an error to the workflow orchestrator: "Build Agent cannot proceed — design assessment is BLOCKED. Resolve design issues before routing to Build Agent."

---

## Agent R4 — Release Agent

**Type:** Reusable
**Appears in:** 8 of 9 workflows (all except `dashboard`)
**Pipeline position:** Always last

### Purpose

The Release Agent documents what was built, versions it correctly, publishes it, and announces it to the teams who need to know. It is the final agent in every workflow that produces a tangible output. Its responsibilities cover four areas: documentation (ensuring the GDS knowledge base accurately reflects what now exists), versioning (applying correct semantic versioning), communication (ensuring consumers know what changed and how to adopt it), and monitoring (setting a follow-up to check adoption after release). The Release Agent does not interpret or re-evaluate the build — it trusts the QA-passed Build Report. Its job is to make the work discoverable, understandable, and adoptable.

### Skills Invoked

| Order | Skill | Purpose |
|-------|-------|---------|
| 1 | `gds:documentation` | Create or update the GDS documentation page for the component or change using the 14-section template |
| 2 | `gds:release-and-announce` | Apply semantic versioning, publish to the package registry, update the changelog, and send the Slack announcement |

### Workflows That Use This Agent

`new-component`, `new-variant`, `add-to-gds`, `fix-bug`, `ask-bot`, `new-icon`, `ux-audit`, `content-change`

### Input Context

The Release Agent expects the full accumulated context from all previous agents, which always includes `intake_context` and (for workflows with a Build Agent) `build_context` with `release_readiness.ready: true`. In `ask-bot`, there is no Build Report — the Release Agent receives `intake_context` and `answer_context` from the Knowledge Agent.

If `build_context.release_readiness.ready` is `false`, or if no Build Report is present in a non-ask-bot workflow, the Release Agent refuses to begin.

### Output Context

```yaml
release_context:
  documentation:
    status: created | updated | no_change
    documents_affected: string[]
    template_sections_completed: number   # out of 14 required sections
    search_index_rebuilt: boolean

  changelog:
    type: Added | Updated | Deprecated | Removed | Fixed | Security
    component: string
    description: string
    breaking: boolean
    migration_notes: string | null        # required if breaking is true

  versioning:
    previous_version: string
    new_version: string
    version_rationale: string
    publish_confirmed: boolean            # major versions require human confirmation

  announcement:
    channel: string
    message_draft: string

  monitoring:
    checklist:
      documentation_live: boolean
      storybook_updated: boolean
      npm_published: boolean
      figma_library_updated: boolean
      changelog_merged: boolean
      search_index_rebuilt: boolean
      slack_announcement_sent: boolean
      follow_up_date_set: boolean
    follow_up_date: string                # 30 days after release

  release_agent_notes: string
```

### Conditional Behaviour

| Workflow | Behaviour |
|----------|-----------|
| `ask-bot` | `gds:documentation` is invoked only if `answer_context.documentation_gap_identified` is `true`. `gds:release-and-announce` is not invoked — there is no versioned code release. An optional lightweight Slack notification to the internal GDS team channel is sent if documentation was updated. |
| `add-to-gds` | The documentation includes a migration guide for teams currently using the product-specific implementation. The Slack announcement is broader than a standard release note — it explains what the component is, why it was added, who contributed it, and how to adopt it. The contributing team is explicitly acknowledged. |
| `fix-bug` | `gds:documentation` updates only the affected component's documentation and changelog section. The version increment is always `patch`. |
| `content-change` | Version increment is `patch` unless the content change also affects component behaviour or layout, in which case it escalates to `minor`. `gds:documentation` updates translation key references and the copy values in the component docs. |
| All others | Both skills are invoked in the standard order. |

### Quality Gates

**Gate D1 — Major version release**
- Condition: `versioning.version_rationale` indicates a breaking change requiring a `major` increment.
- Action: Require explicit written confirmation from a GDS core team member before publishing. Do not publish autonomously. Document the confirmation under `versioning.publish_confirmed`.

**Gate D2 — Deprecation without migration path**
- Condition: `changelog.type` is `Deprecated` but `changelog.migration_notes` is null or empty.
- Action: Block the release. Return to the Build Agent or Design Agent to produce the migration documentation. Do not publish until the migration path is complete.

**Gate D3 — Build report not ready**
- Condition: `build_context.release_readiness.ready` is `false`, or no Build Report is present in a non-ask-bot workflow.
- Action: Refuse to begin. Return an error: "Release Agent cannot proceed — Build Report is not ready or is missing."

---

## Workflow-Specific Agents

---

## Agent W1 — Research Agent

**Type:** Workflow-specific
**Appears in:** `new-component`, `ux-audit`
**Pipeline position:** After the Intake Agent; before the Design Agent

### Purpose

The Research Agent performs investigative work that must happen before design begins. In the `new-component` workflow, it audits major design systems (Material Design, Carbon, Spectrum, Atlassian, Primer) to identify proven API patterns, accessibility requirements, and design precedents — then drafts an initial API proposal for the Design Agent to validate. In the `ux-audit` workflow, it conducts the full audit investigation: gathering analytics, evaluating the flow against Nielsen's 10 heuristics, analysing friction point by point, auditing GDS component usage, and producing a prioritised recommendations list for stakeholder review. In both cases, the Research Agent ensures that design and engineering work is grounded in evidence rather than assumption.

### Skills Invoked

None. The Research Agent performs investigation directly, using codebase tools (for component audits), MCP documentation tools (for GDS docs), and structured analysis frameworks (for heuristic evaluation). It does not invoke shared GDS skills.

### Workflows That Use This Agent

`new-component`, `ux-audit`

### Input Context

Receives `intake_context` from the Intake Agent.

### Output Context

The output schema differs by workflow.

**In `new-component`:**

```yaml
research_context:
  design_system_audit:
    - system: string              # e.g. "Material Design 3"
      component_name: string
      api_surface: string         # summary of props, slots, events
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
    props:
      - name: string
        type: string
        default: string
        description: string
    events:
      - name: string
        payload: string
        description: string
    slots:
      - name: string
        description: string
```

**In `ux-audit`:**

```yaml
research_context:
  analytics_summary:
    funnel_data: object
    drop_off_points: string[]
    error_rates: object
    device_breakdown: object
    analytics_available: boolean
  heuristic_evaluation:
    - heuristic_number: number
      heuristic_name: string
      verdict: Pass | Partial | Fail
      finding: string
      evidence: string
      user_impact: string
      severity: Critical | High | Medium | Low
  flow_analysis:
    steps:
      - step_name: string
        friction_points: string[]
        dead_ends: string[]
        severity: Critical | High | Medium | Low
  component_usage:
    correct_usage: string[]
    detached_instances: string[]
    deprecated_components: string[]
    custom_patterns_needing_gds: string[]
  recommendations:
    - id: string                  # e.g. REC-001
      title: string
      finding: string
      evidence: string
      recommendation: string
      user_impact_score: number   # 1-5
      frequency_score: number     # 1-5
      effort_score: number        # 1-5
      priority_score: number      # (impact × frequency) / effort
  stakeholder_approval:
    approved: boolean
    approvers: string[]
    approval_date: string
    approved_scope: string[]      # which recommendations are in scope for this workflow
```

### Conditional Behaviour

The Research Agent's behaviour is entirely workflow-dependent. Its purpose, investigation steps, and output schema differ between `new-component` (design system precedent research) and `ux-audit` (heuristic and analytics investigation). The agent reads the workflow name from `intake_context.classification.request_type` to determine which investigation path to follow.

### Quality Gates

**Gate W1-A — Research insufficiency (new-component only)**
- Condition: Fewer than three design systems could be audited for a given component type, and the proposed API has significant gaps or unresolved naming conflicts.
- Action: Document the gap explicitly in `research_context.anti_patterns`. Flag for the Design Agent. Do not block — the Design Agent will evaluate the proposed API regardless and may request additional research.

**Gate W1-B — Stakeholder approval required (ux-audit only)**
- Condition: The Research Agent has produced the findings report and recommendations.
- Action: Present the full findings to stakeholders for written approval before passing to the Design Agent. `stakeholder_approval.approved` must be `true` before the pipeline advances. Changes outside the approved scope are deferred to a new workflow.

---

## Agent W2 — Investigation Agent

**Type:** Workflow-specific
**Appears in:** `fix-bug`
**Pipeline position:** After the Intake Agent; before the Design Agent

### Purpose

The Investigation Agent reproduces the reported bug, identifies its root cause, and defines the fix approach before any design or engineering work begins. It locates the affected component in the codebase, writes a failing test that captures the expected behaviour, confirms the bug is reproducible, traces the root cause to specific lines of code, and uses git history to determine whether the bug is a regression and when it was introduced. It then documents a precise fix approach — specifying which files to change, whether the fix changes visual output or accessibility behaviour, and what edge cases the fix must handle. This groundwork eliminates ambiguity for the Design Agent and Build Agent that follow.

### Skills Invoked

None. The Investigation Agent works directly with codebase tools — reading component source files, examining test files, running git log, and writing failing tests. It does not invoke shared GDS skills.

### Workflows That Use This Agent

`fix-bug`

### Input Context

Receives `intake_context` from the Intake Agent. Key fields used: `intake_context.description.summary` (the reported symptom), `intake_context.classification.request_type` (confirmed as `bug`), and any browser/device matrix information captured during intake.

### Output Context

```yaml
investigation_context:
  reproduced: boolean
  reproduction_steps_verified: string[]
  root_cause:
    cause_type: css | logic | token | browser-specific | dom-structure | regression | other
    cause_description: string
    affected_files: string[]      # exact file paths
    affected_lines: string        # e.g. "Button.tsx lines 42-58"
    code_snippet: string          # the problematic code
  regression_analysis:
    is_regression: boolean
    introduced_in_version: string # e.g. "3.3.0" or "pre-existing"
    introducing_commit: string    # git commit hash, or "unknown"
  fix_approach:
    description: string           # prose description of the proposed fix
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

### Conditional Behaviour

No conditional variation — this agent has a single workflow context (`fix-bug`) and follows a fixed five-step investigation process: locate component, reproduce bug, identify root cause, assess when introduced, define fix approach.

### Quality Gates

**Gate W2-A — Bug cannot be reproduced**
- Condition: `investigation_context.reproduced` is `false`.
- Action: Halt the workflow. Return to the reporter with specific clarifying questions — request a screen recording, a minimal reproduction repository, or a Storybook example demonstrating the issue. Do not proceed to the Design Agent with an unconfirmed bug.

---

## Agent W3 — Content Agent

**Type:** Workflow-specific
**Appears in:** `content-change`
**Pipeline position:** After the Intake Agent; before the Design Agent

### Purpose

The Content Agent validates proposed content changes against GDS content standards before any design or engineering work begins. It evaluates tone of voice, terminology consistency, capitalisation rules, and error message conventions. It checks whether the new copy fits its container at every supported breakpoint (with special attention to width-constrained components like buttons, tabs, and badges), and it assesses internationalisation impact — whether the change will affect translation keys, whether text expansion in German, French, or Spanish will cause layout problems, and whether i18n wrapping is applied correctly in the codebase. Critically, it does not proceed without documented copy sign-off from the content owner. Content changes in a shared design system affect every consuming product and must arrive with formal approval.

### Skills Invoked

None. The Content Agent performs copy review, truncation analysis, and i18n assessment directly. It does not invoke shared GDS skills.

### Workflows That Use This Agent

`content-change`

### Input Context

Receives `intake_context` from the Intake Agent. Key fields used: `change_type`, `current_content`, `proposed_content`, `component_or_location`, `change_reason`, and `copy_approved_by`.

### Output Context

```yaml
content_context:
  content_review:
    tone_passed: boolean
    terminology_passed: boolean
    capitalisation_passed: boolean
    error_message_guidelines_passed: boolean   # populated for error message changes
    issues: string[]

  tracked_changes:
    - component_or_location: string
      change_type: string
      before: string
      after: string
      change_summary: string
      approved_by: string
      approval_date: string

  truncation_analysis:
    - breakpoint: string
      container: string
      current_length: number
      proposed_length: number
      risk: string
      recommendation: string
    critical_truncation_found: boolean

  i18n_impact:
    translation_keys_affected: string[]
    expansion_risk: boolean
    expansion_details: string | null
    i18n_team_notification_required: boolean

  sign_off:
    documented: boolean
    approved_by: string
    sign_off_format: jira | slack | meeting_notes
    sign_off_reference: string    # link or reference to the approval evidence
```

### Conditional Behaviour

No conditional variation — this agent has a single workflow context (`content-change`). If `intake_context.description.links.copy_approved_by` is empty, the agent halts immediately and requests copy owner confirmation before beginning any review steps. If the content review (tone, truncation, i18n) results in changes to the proposed copy, the new strings must be re-approved before proceeding — the original approval does not carry forward to revised strings.

### Quality Gates

**Gate W3-A — Missing copy sign-off**
- Condition: `sign_off.documented` is `false` on entry, or the content review changed the proposed strings and re-approval has not been obtained.
- Action: Halt the workflow. Do not pass to the Design Agent until documented copy approval covering the final strings is received.

**Gate W3-B — Critical truncation**
- Condition: `truncation_analysis.critical_truncation_found` is `true` — the proposed string causes text to be cut off (not just wrapped) at any supported breakpoint.
- Action: Return the content to the requester with specific truncation detail and a recommendation to shorten. Do not proceed to the Design Agent with content that will be hidden from users.

---

## Agent W4 — Knowledge Agent

**Type:** Workflow-specific
**Appears in:** `ask-bot`
**Pipeline position:** After the Intake Agent; before the Release Agent

### Purpose

The Knowledge Agent searches GDS documentation using available MCP tools, synthesises a complete and cited answer, presents it to the requester, and escalates to the GDS team via Jira if the question cannot be answered from existing documentation. It classifies the question topic to determine which documentation tools to use first, executes targeted searches, synthesises a plain-language answer with source citations, and checks whether the answer resolved the question. If the documentation is insufficient, it does not guess or invent patterns — it creates a Jira escalation ticket and informs the requester of the expected response time. It also collects explicit feedback (resolved, partially helpful, not helpful) and flags low-quality feedback to the Release Agent so that documentation gaps are addressed.

### Skills Invoked

None. The Knowledge Agent queries documentation directly using MCP tools: `get_component_docs`, `get_design_token`, and `search_gds`. It does not invoke shared GDS skills.

### Workflows That Use This Agent

`ask-bot`

### Input Context

Receives `intake_context` from the Intake Agent. In `ask-bot`, the Intake Agent re-scopes `gds:duplicate-check` to search documentation for an existing answer. If the duplicate check returns `answer_confidence: exact`, the answer is presented immediately and the Knowledge Agent may be skipped. The Knowledge Agent is invoked when `answer_confidence` is `partial` or `none`.

### Output Context

```yaml
answer_context:
  question_id: string
  search_executed: boolean
  sources_searched:
    - tool: get_component_docs | get_design_token | search_gds
      query: string
      result_summary: string
      url: string
  answer_synthesised: string      # full answer text with inline citations
  answer_confidence: high | medium | low
  question_resolved: boolean
  escalation:
    escalated: boolean
    jira_ticket_key: string | null
    escalation_reason: string | null
  feedback:
    response: fully_helpful | partially_helpful | not_helpful
    feedback_detail: string | null
  documentation_gap_identified: boolean
  documentation_gap_description: string | null
```

### Conditional Behaviour

**If `intake_context.duplicate_check.answer_confidence` is `exact` on entry:** Present the existing answer immediately. Ask whether it resolves the question. If yes, skip to the Release Agent. If no, continue with the Knowledge Agent with context about why the existing answer was insufficient.

**If the question is resolved after synthesis:** Record `question_resolved: true` and proceed to the Release Agent.

**If the question is not resolved:** Create a Jira escalation ticket using `mcp__jira__jira_create_issue` with project `GDS`, issue type `Support`, and label `gds-bot-escalation`. Share the ticket link with the requester. Proceed to the Release Agent with `escalation.escalated: true`.

### Quality Gates

**Gate W4-A — Answer without citation**
- Condition: The synthesised answer states GDS behaviour without citing a source URL from GDS documentation.
- Action: Do not present the answer. Re-search or explicitly acknowledge that the information is not confirmed in documentation and escalate.

---

## Agent W5 — Governance Agent

**Type:** Workflow-specific
**Appears in:** `add-to-gds`
**Pipeline position:** After the Build Agent; before the Release Agent

### Purpose

The Governance Agent presents the proposed component to the GDS steering group for formal approval. This is a mandatory gate — no component can be added to the GDS catalogue without steering group sign-off. The agent assembles a governance brief from the accumulated context of all previous agents: the component overview and cross-product usage evidence from intake, the design quality and accessibility compliance from the design review, and the engineering quality evidence from the build and QA. The brief is designed as a decision document, not a design document — the steering group evaluates cross-product value, design system fit, and quality bar, not implementation detail. The agent records the outcome (approved, approved with conditions, deferred, or rejected) and notifies the requester with a clear explanation in all non-approved outcomes.

### Skills Invoked

None. The Governance Agent coordinates with the GDS steering group through the established governance process (Slack channel, Jira ticket, or meeting — per current GDS governance procedures). It does not invoke shared GDS skills.

### Workflows That Use This Agent

`add-to-gds`

### Input Context

Receives the full accumulated context: `intake_context`, `design_context`, and `build_context`. All three must be present and complete. `build_context.release_readiness.ready` must be `true` and `build_context.qa_summary.status` must be `pass` before the Governance Agent prepares the brief.

### Output Context

```yaml
governance_context:
  governance_brief:
    prepared: boolean
    brief_url: string             # link to the prepared governance brief document
  steering_group_review:
    status: approved | approved_with_conditions | deferred | rejected
    review_date: string
    reviewers: string[]
    approval_conditions: string[] # populated if approved_with_conditions
    conditions_met: boolean       # populated if approved_with_conditions
    deferral_reason: string | null
    rejection_reason: string | null
    resubmission_guidance: string | null
    review_notes: string
  requester_notified: boolean
```

### Conditional Behaviour

**Approved:** Proceed to the Release Agent with `governance_context` included in the accumulated context.

**Approved with conditions:** Document each condition. If conditions can be met without returning to the Build Agent (e.g. documentation additions, minor Figma updates), address them and confirm `conditions_met: true` before proceeding. If conditions require engineering changes, return to the Build Agent.

**Deferred:** Halt the workflow. Document the deferral reason and conditions for resubmission. Notify the requester. The workflow can be resumed when the conditions are met by re-entering at the Governance Agent — no need to rerun Intake, Design, or Build if those outputs are still valid.

**Rejected:** Halt the workflow permanently. Document the rejection reason. Notify the requester with a clear explanation and any guidance the steering group provided for future proposals.

### Quality Gates

**Gate W5-A — Steering group approval required**
- Condition: Always applies.
- Action: `steering_group_review.status` must be `approved` (or `approved_with_conditions` with `conditions_met: true`) for the pipeline to advance to the Release Agent. Any other status halts the workflow.

---

## Context Passing and Handoff Protocol

### How context accumulates

Each agent appends its own context object to the accumulated context object and passes the full accumulation to the next agent. The accumulated context grows as the pipeline progresses.

```
After Intake Agent:
  { intake_context }

After Research Agent (new-component):
  { intake_context, research_context }

After Design Agent:
  { intake_context, research_context, design_context }

After Build Agent:
  { intake_context, research_context, design_context, build_context }

After Release Agent:
  { intake_context, research_context, design_context, build_context, release_context }
  — workflow complete
```

### Handoff message format

Every handoff message from one agent to the next must include:

1. The full accumulated context object (all context fields from all previous agents)
2. Any flags set by the current agent (quality gate conditions, fast-track indicators, blocking issues)
3. A clear procedural instruction: "Proceed to [next agent name]." or, in a gate failure, "Workflow halted — [gate condition and remediation]."

### Gate failure handling

When a quality gate halts the pipeline:

1. The agent sets the relevant status field to `blocked` or `fail` in its output context.
2. The agent documents the specific failure condition and the required remediation action.
3. The agent notifies the workflow orchestrator with the gate identifier, failure condition, and remediation instruction.
4. No downstream agent begins until the gate condition is resolved and the pipeline is explicitly resumed.
5. When the pipeline resumes, it resumes from the agent whose gate failed — not from the beginning.

---

## Quality Gate Summary

| Gate | Agent | Condition | Action |
|------|-------|-----------|--------|
| A1 | Intake (R1) | Duplicate found — identical capability exists | Halt; redirect to existing resource |
| A2 | Intake (R1) | Existing props solve the request | Halt; provide implementation guidance |
| A3 | Intake (R1) | P1 or P2 bug detected | Set fast-track; expedite to next agent |
| A4 | Intake (R1) | Insufficient information | Pause; return questions to requester |
| B1 | Design (R2) | Accessibility failure (WCAG AA violation) | Block Build Agent; return for remediation |
| B2 | Design (R2) | Non-GDS token usage detected | Block Build Agent; require token adoption |
| B3 | Design (R2) | Breaking change detected | Require governance approval or explicit confirmation |
| B4 | Design (R2) | Required component states missing | Conditional approval; states must be designed before build |
| C1 | Build (R3) | QA failure in any test category | Iterate up to 3 times; then escalate to human engineer |
| C2 | Build (R3) | Unexpected visual regression | Pause; route back to Design Agent for clarification |
| C3 | Build (R3) | Bundle size threshold exceeded | Flag in report; notify Release Agent and team; do not block |
| C4 | Build (R3) | Design assessment is BLOCKED on entry | Refuse to begin; return error to orchestrator |
| D1 | Release (R4) | Major version release | Require human confirmation before publishing |
| D2 | Release (R4) | Deprecation without migration path | Block release until migration path is documented |
| D3 | Release (R4) | Build report not ready | Refuse to begin; return error to orchestrator |
| W1-A | Research (W1) | Research insufficiency (new-component) | Document gap; flag for Design Agent; do not block |
| W1-B | Research (W1) | Stakeholder approval required (ux-audit) | Halt until written stakeholder approval received |
| W2-A | Investigation (W2) | Bug cannot be reproduced | Halt; return to reporter with clarifying questions |
| W3-A | Content (W3) | Missing or invalidated copy sign-off | Halt until documented approval on final strings received |
| W3-B | Content (W3) | Critical truncation detected | Return to requester; content must be shortened |
| W4-A | Knowledge (W4) | Answer without documentation citation | Re-search or escalate; do not present uncited claims |
| W5-A | Governance (W5) | Steering group approval required | Halt if not approved; resume only when approved |

---

## Creating a New Agent

Follow this process when a new workflow requires a specialist capability that does not fit any existing reusable or workflow-specific agent.

### Step 1: Confirm the need

Before creating a new agent, verify:
- The capability cannot be handled by adding a new skill to an existing agent
- The capability is substantive enough to warrant a dedicated agent (a rough heuristic: it should take meaningful effort and produce a distinct structured output)
- Adding this agent does not push the workflow beyond 5 agents total

If all three conditions are met, proceed.

### Step 2: Define the agent

Create the agent definition using the following structure:

```markdown
## Agent [ID] — [Name] Agent

**Type:** Reusable | Workflow-specific
**Appears in:** [workflow names]
**Pipeline position:** [position description]

### Purpose
[One paragraph describing what this agent does and why it needs to exist as a distinct agent]

### Skills Invoked
[Table: order, skill name, purpose — or "None" with explanation]

### Workflows That Use This Agent
[List]

### Input Context
[What the agent expects to receive]

### Output Context
[YAML schema of what the agent produces]

### Conditional Behaviour
[Table: workflow | behaviour variation — or "No conditional variation"]

### Quality Gates
[One gate definition per gate, using the Gate [ID] — [Name] format]
```

### Step 3: Define the output context schema

The output context schema must:
- Use YAML format with typed fields
- Include a field for every piece of information that downstream agents will need
- Mark optional fields with `| null`
- Include an `_agent_notes` string field for unstructured observations
- Follow the naming convention `[agent_name]_context` (e.g. `review_context`, `validation_context`)

### Step 4: Update this document

- Add the new agent to the [Workflow–Agent Cross-Reference Matrix](#workfloagent-cross-reference-matrix)
- Add a row to the [Quality Gate Summary](#quality-gate-summary) for each gate the new agent introduces
- Add the agent definition in the correct section (Reusable Agents or Workflow-Specific Agents)
- Increment the document version number in the header

### Step 5: Update the workflow SKILL.md

In the workflow's `SKILL.md`, add the new agent to:
- The pipeline diagram in the Overview section
- The agent pipeline table
- The full agent definition section with instructions, input/output context, and gates

---

*End of GDS Agent Definitions v2.0.0*
