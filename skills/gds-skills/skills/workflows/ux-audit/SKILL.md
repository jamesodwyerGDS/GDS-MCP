---
name: gds:ux-audit
description: Use this workflow skill when the user says "I want to do a UX audit", "can we audit this flow", "review the UX of", "usability audit", "heuristic evaluation", "let's audit the experience", or invokes gds:ux-audit. Orchestrates a full research-led UX audit pipeline — from scoping through heuristic analysis, accessibility audit, improvement implementation, and findings report publication.
version: 1.0.0
---

# GDS UX Audit Workflow

## Overview

This workflow orchestrates a research-heavy UX audit pipeline across five sequential agents — Intake, Research, Design, Build, and Release. The audit produces a structured findings report, a prioritised recommendations backlog, and documented improvements with team-wide visibility.

This is a discovery-first workflow. The Research Agent is the most substantial phase and must be completed and reviewed by stakeholders before any design or engineering work begins. No changes are approved or built without explicit stakeholder alignment on the findings.

**Primary output:** An audit report document that can be shared across the organisation.

---

## Agent Pipeline

```
[Intake Agent] → [Research Agent] → [Design Agent] → [Build Agent] → [Release Agent]
```

---

## Step 1: Intake Agent

**Purpose:** Define the scope, motivation, and success metrics for the audit before research begins.

### 1.1 — Invoke `gds:request-intake`

Capture the following information. All fields are required before the Research Agent begins:

| Field | Description |
|-------|-------------|
| `audit_scope` | Specific page(s), user flow(s), or product area to audit — be precise (e.g. "Checkout flow: cart → payment → confirmation") |
| `audit_trigger` | What prompted this audit (user complaints, drop-off metrics, stakeholder concern, scheduled review, etc.) |
| `known_issues` | Any issues the team already knows about — pain points surfaced in support tickets, NPS feedback, or analytics |
| `success_metrics` | How will we know if the audit led to improvements? (e.g. reduced cart abandonment, improved task completion rate, fewer support tickets) |
| `stakeholders` | Who owns this flow? Who needs to review and sign off on findings? |
| `user_segments` | Which users are most affected? (guests, logged-in users, accessibility users, mobile users) |
| `analytics_access` | Does the team have access to analytics for this flow? (Amplitude, Google Analytics, internal dashboards) |
| `target_completion` | When findings are needed by |

**Context to pass forward:**
```
intake_context = {
  audit_scope, audit_trigger, known_issues, success_metrics,
  stakeholders, user_segments, analytics_access, target_completion
}
```

### 1.2 — Invoke `gds:triage`

Assess the audit priority relative to other GDS work:

- **P1 — Critical:** Audit is blocking a product decision or launch; known accessibility violations present
- **P2 — High:** Significant user-reported friction; measurable business impact (conversion, retention)
- **P3 — Medium:** Proactive quality improvement; scheduled as part of a component review cycle
- **P4 — Low:** Exploratory or forward-looking audit; no active pressure

---

## Step 2: Research Agent

**Purpose:** Conduct the full UX investigation and produce a structured, evidence-based findings report ready for stakeholder review.

This is the core of the audit workflow. Do not rush through this phase. Every finding must be evidence-based — grounded in analytics, established heuristics, or observable component behaviour. Opinions without evidence are not findings.

### 2.1 — Gather Analytics

Request current analytics data for the audit scope from the team:

**Metrics to collect:**
- Page views and unique users for each step in the flow
- Drop-off rates between each step (funnel conversion)
- Time on page / time to complete task
- Error rates (form validation failures, API errors encountered)
- Device breakdown (desktop vs mobile vs tablet)
- Browser and OS breakdown if relevant
- Any A/B test results that are running on this flow
- Session recordings or heatmaps if available (Hotjar, FullStory, etc.)

**If analytics are unavailable:** Document this explicitly in the audit report. Note which decisions are based on heuristic evaluation alone rather than data.

**Output:** `analytics_summary = { funnel_data, drop_off_points, error_rates, device_breakdown }`

### 2.2 — Conduct Heuristic Evaluation

Evaluate the flow against Nielsen's 10 Usability Heuristics. For each heuristic, assess and score: **Pass / Partial / Fail**.

| # | Heuristic | What to look for |
|---|-----------|-----------------|
| 1 | **Visibility of system status** | Does the user always know what is happening? Loading states, progress indicators, confirmation feedback |
| 2 | **Match between system and real world** | Does the language match the user's vocabulary? Are metaphors appropriate? Are dates, prices, formats in the expected format? |
| 3 | **User control and freedom** | Can the user undo actions? Can they exit a flow without losing progress? Is there a clear way to go back? |
| 4 | **Consistency and standards** | Are GDS components used consistently? Do similar actions have the same affordance across the flow? |
| 5 | **Error prevention** | Does the interface prevent mistakes before they happen? Confirmation dialogs for destructive actions? Inline validation before submission? |
| 6 | **Recognition over recall** | Does the user have to remember information from one screen to another? Are options visible rather than requiring recall? |
| 7 | **Flexibility and efficiency of use** | Are there shortcuts for frequent actions? Does the flow accommodate both novice and expert users? |
| 8 | **Aesthetic and minimalist design** | Is irrelevant information present? Does visual complexity compete with the primary task? |
| 9 | **Help users recognise, diagnose, and recover from errors** | Are error messages plain language? Do they identify the problem and suggest a fix? |
| 10 | **Help and documentation** | If help is needed, is it easy to find and task-focused? |

**For each Fail or Partial finding, document:**
```
{
  heuristic_number: 1-10,
  heuristic_name: "string",
  verdict: "Pass | Partial | Fail",
  finding: "Clear description of the issue",
  evidence: "Screenshot reference, analytics data point, or specific component/page",
  user_impact: "Who is affected and how severely",
  severity: "Critical | High | Medium | Low"
}
```

### 2.3 — Analyse User Flow for Friction

Walk through the complete user flow step by step, mapping every screen, modal, and micro-interaction:

**Friction analysis checklist per step:**
- [ ] Is the primary action immediately clear?
- [ ] Are there unnecessary steps or clicks that could be removed?
- [ ] Are there dead ends — places where the user has no clear path forward?
- [ ] Are error states handled gracefully at this step?
- [ ] Is the cognitive load appropriate at this step, or is the user presented with too many decisions?
- [ ] Does this step feel consistent with the previous step, or does the visual design or layout shift?
- [ ] Are there redirects, page reloads, or wait times that interrupt the flow?

**Navigation patterns:**
- Does the breadcrumb / navigation structure accurately reflect where the user is in the flow?
- Are navigation labels meaningful and predictable?
- Are back-navigation patterns consistent with browser behaviour expectations?

**Output:** `flow_analysis = { steps: [{ step_name, friction_points, dead_ends, severity }] }`

### 2.4 — Check GDS Component Usage

Assess how GDS components are being used within the audited flow:

**Component audit questions:**
- Are the correct GDS components being used for each UI pattern, or are custom/one-off implementations present?
- Are there detached instances in Figma — components that were copied and manually edited rather than overridden properly?
- Are GDS component APIs being used as intended (correct prop usage, no override hacks)?
- Are deprecated GDS components in use that should have been migrated?
- Are there patterns that should be a GDS component but are currently implemented as custom code in the product?

**Consistency check:**
- Are the same interaction patterns (e.g. confirmations, empty states, error handling) implemented consistently throughout the flow, or is there variation?
- If there is variation — is it intentional or accidental?

**Output:** `component_usage = { correct_usage: [], detached_instances: [], deprecated_components: [], custom_patterns_needing_gds: [] }`

### 2.5 — Create Prioritised Recommendations

Consolidate all findings from Steps 2.1–2.4 into a single prioritised recommendations list.

**Scoring each recommendation:**

| Dimension | Scale |
|-----------|-------|
| **User impact** | 1 (minor inconvenience) → 5 (blocks task completion) |
| **Frequency** | 1 (rare edge case) → 5 (affects every user on every visit) |
| **Engineering effort** | 1 (copy change, config tweak) → 5 (new component, architectural change) |
| **Priority score** | `(user_impact × frequency) / engineering_effort` |

**Recommendation format:**
```
{
  id: "REC-001",
  title: "Clear, actionable title",
  finding: "What the problem is",
  evidence: "Data or heuristic reference",
  recommendation: "Specific, concrete change to make",
  user_impact_score: 1-5,
  frequency_score: 1-5,
  effort_score: 1-5,
  priority_score: calculated,
  category: "content | layout | interaction | component | accessibility | performance",
  quick_win: boolean  // true if effort ≤ 2 and impact+frequency ≥ 6
}
```

Sort recommendations by `priority_score` descending. Highlight quick wins.

### 2.6 — Stakeholder Review (Decision Gate)

**Before proceeding to the Design Agent, the findings must be reviewed and aligned with stakeholders.**

**Present the following for review:**
1. Summary of analytics findings
2. Heuristic evaluation results (heatmap / scorecard)
3. Top 10 prioritised recommendations with scores
4. Proposed scope of improvements (which recommendations to action in this cycle)

**Stakeholder review outcomes:**
- **Approved to proceed:** Stakeholders confirm the findings are accurate and approve the scope of improvements → proceed to Design Agent
- **Findings disputed:** One or more findings are challenged — document the dispute, revise the finding if evidence supports the challenge, or maintain the finding with a note that it is disputed
- **Scope adjusted:** Stakeholders may choose to narrow or expand which recommendations are actioned — update the approved scope accordingly
- **Audit paused:** If priorities have shifted, the audit can be paused here. All findings are documented and can be resumed

**Decision gate:** Do not proceed to Design Agent without explicit written confirmation from the key stakeholder (Jira ticket approval, Slack confirmation, or meeting notes).

**Context to pass forward:**
```
intake_context + {
  analytics_summary,
  heuristic_results: [],
  flow_analysis,
  component_usage,
  recommendations: [],  // full prioritised list
  approved_scope: [],   // subset approved for this cycle
  stakeholder_sign_off: string  // name and date
}
```

---

## Step 3: Design Agent

**Purpose:** Review proposed design changes and conduct a full accessibility audit of the flow.

This agent only operates on the approved scope from the Research Agent. Changes outside the approved scope must go through a separate intake process.

### 3.1 — Invoke `gds:design-review`

For each approved recommendation that requires a design change:

- Review the proposed design change against GDS design principles
- Confirm GDS components are being used (not custom patterns)
- Check that the change does not introduce visual inconsistency with adjacent flows
- Confirm any new patterns are documented or flagged for GDS system consideration

**Design review gate:** Any design change that introduces a new pattern not in GDS must be flagged and either:
a) Added to the GDS backlog for future systemisation, or
b) Blocked if the pattern conflicts with existing GDS guidelines

### 3.2 — Invoke `gds:accessibility-review`

Conduct a full accessibility audit of the page or flow being audited — not just the proposed changes, but the existing state:

**Accessibility audit scope:**
- Keyboard navigation through the entire flow
- Screen reader experience using a documented persona (NVDA + Chrome, JAWS + Edge, VoiceOver + Safari)
- Colour contrast for all text, icons, and interactive elements
- Focus management at each step transition (modals, page loads, dynamic content)
- Form inputs: labels, error messages, required field indication, validation announcements
- ARIA usage: roles, states, properties
- Semantic HTML structure: heading hierarchy, landmark regions, list usage
- Touch target sizes on mobile breakpoints
- Reading level and plain language (WCAG 3.1.5 as a recommendation)
- Motion and animation (WCAG 2.3.3 Animation from Interactions)

**Separate findings into:**
- **Existing accessibility issues** — present before the audit, must be documented
- **New accessibility issues introduced by proposed changes** — must be resolved before build
- **Accessibility improvements** — accessibility gains the team can make as part of this cycle

**Decision gate:** Any Critical accessibility finding (blocks task completion for assistive technology users) must be included in the approved scope — this is non-negotiable.

---

## Step 4: Build Agent

**Purpose:** Implement the approved improvements and verify them.

### 4.1 — Invoke `gds:engineering-build`

Implement each approved recommendation:

**Implementation priority order:**
1. Critical accessibility fixes (non-negotiable, must ship)
2. Quick wins (high impact, low effort)
3. High priority score recommendations
4. Remaining approved scope

For each change:
- Reference the recommendation ID (e.g. REC-001) in the commit message
- Implement using GDS components wherever possible — do not introduce new custom components without design system alignment
- Document any GDS component API gaps discovered during implementation (these become GDS backlog items)

### 4.2 — Invoke `gds:qa-testing`

Verify the improvements against the original findings:

**QA process:**
For each recommendation that was implemented, verify that:
- [ ] The finding is resolved (the problem no longer exists)
- [ ] No regression was introduced in adjacent flows
- [ ] Visual regression tests pass
- [ ] The heuristic evaluation score for the relevant heuristic has improved
- [ ] Any analytics instrumentation added for tracking improvement is working

**Accessibility QA:**
- [ ] All critical accessibility findings from Step 3.2 are resolved
- [ ] Keyboard navigation works through the entire updated flow
- [ ] Screen reader testing passes for the updated steps

**Before/after documentation:**
For each implemented recommendation, capture:
- Screenshot or screen recording before the change
- Screenshot or screen recording after the change
- This before/after pair will be used in the release announcement

---

## Step 5: Release Agent

**Purpose:** Share the audit findings broadly for organisational learning and announce the improvements.

### 5.1 — Invoke `gds:release-and-announce`

This announcement serves two purposes:
1. Notify teams of the shipped improvements
2. Share the audit report for team learning and future reference

**Audit report document — compile and publish:**

The audit report should be a self-contained document that can be read by someone with no prior context. Include:

```markdown
# UX Audit Report: {Audit Scope}

**Audit date:** {date}
**Auditor:** GDS Team
**Stakeholder sign-off:** {name, date}
**Status:** Findings published | Improvements shipped

---

## Executive Summary
- What was audited
- Why (trigger and context)
- Number of findings: {Critical: n, High: n, Medium: n, Low: n}
- Number of improvements shipped in this cycle: n
- Estimated user impact

---

## Methodology
- Analytics review: {data sources used}
- Heuristic evaluation: Nielsen's 10 Heuristics
- Accessibility audit: WCAG 2.2 AA
- GDS component audit

---

## Analytics Summary
{Key funnel data, drop-off points, notable metrics}

---

## Heuristic Evaluation Results
{Scorecard for all 10 heuristics}

---

## Full Findings and Recommendations
{All recommendations with scores, evidence, and status}

Status key:
- Shipped — implemented in this cycle
- Backlog — approved but deferred to future sprint
- Accepted risk — known issue, deprioritised with justification
- Won't fix — finding disputed or out of scope

---

## Improvements Shipped
{Before/after for each shipped improvement}

---

## Backlog Items
{Recommendations approved but not yet implemented, with priority scores}

---

## Accessibility Audit Results
{Full accessibility findings including existing issues and resolutions}

---

## Recommended Next Steps
{What the team should do next — next audit date, tracking metrics to watch}
```

**Announcement channels:**
- `#global-design-system` Slack channel
- Jira epic — transition to Done; link to published report
- Confluence — publish the audit report to the GDS documentation space
- Direct notification to the requester's team and all listed stakeholders
- Optional: Present findings at a GDS team meeting or design critique if findings are broadly relevant

**Announcement format:**
```
[GDS] UX Audit Complete: {Audit Scope}

We've completed a UX audit of the {audit scope} and shipped {n} improvements.

Highlights:
- {Top improvement #1 — before/after}
- {Top improvement #2 — before/after}
- {Top accessibility fix}

{n} additional recommendations are in the backlog and will be addressed in future sprints.

Full audit report: [link to Confluence]
Storybook: [link if component changes shipped]

Questions? Reach out in #global-design-system
```

---

## Decision Gates Summary

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Stakeholder review | End of Research Agent (Step 2.6) | Explicit written approval on findings and scope |
| Design change review | Step 3.1 | All design changes reviewed; new patterns flagged |
| Critical accessibility fixes | Step 3.2 | All critical A11y findings included in approved scope |
| QA verification | Step 4.2 | All implemented recommendations verified; no regressions |

---

## Output Artefacts

| Artefact | Owner | Location |
|----------|-------|----------|
| Audit report document | GDS Team | Confluence — GDS / Audits |
| Prioritised recommendations | GDS Team | Jira epic with child tickets |
| Before/after screenshots | GDS Team | Attached to Jira tickets |
| Accessibility findings | GDS Team | Audit report appendix |
| GDS component gap list | GDS Team | GDS backlog Jira tickets |

---

## Context Carried Through Pipeline

```json
{
  "audit_scope": "string",
  "audit_trigger": "string",
  "known_issues": [],
  "success_metrics": [],
  "stakeholders": [],
  "priority": "P1 | P2 | P3 | P4",
  "analytics_summary": {},
  "heuristic_results": [],
  "flow_analysis": {},
  "component_usage": {},
  "recommendations": [],
  "approved_scope": [],
  "stakeholder_sign_off": "string",
  "design_review_results": {},
  "accessibility_findings": {},
  "implemented_recommendations": [],
  "qa_results": {},
  "report_url": "string"
}
```

---

## Related Skills

- `gds:request-intake` — Intake shared skill
- `gds:triage` — Prioritisation shared skill
- `gds:impact-analysis` — (called indirectly via design agent context)
- `gds:design-review` — Design validation shared skill
- `gds:accessibility-review` — Accessibility audit shared skill
- `gds:engineering-build` — Engineering implementation shared skill
- `gds:qa-testing` — Quality assurance shared skill
- `gds:release-and-announce` — Release and communication shared skill
