---
name: gds:triage
description: >
  Prioritises and classifies a GDS request after intake. Assesses severity,
  effort, sprint capacity, cross-team dependencies, and escalation need.
  Produces a Triage Assessment with a priority score, effort estimate, and
  recommended timeline. Consumes a Request Brief produced by gds:request-intake.
---

# GDS Triage

Evaluate an incoming GDS request against severity, effort, backlog capacity,
and team dependencies. This skill produces a **Triage Assessment** that
workflow agents and the GDS steering group use to decide when and how to act
on a request.

---

## When to Use

Invoke this skill after `gds:request-intake` has produced a Request Brief.
It is used by:

| Workflow | ID |
|----------|----|
| New Component | W1 |
| New Variant | W2 |
| Fix Bug | W4 |
| New Icon | W7 |
| UX Audit | W8 |

Do not invoke this skill for `question` (W5) or straightforward `content-change`
(W9) requests unless the content change has significant scope implications.

---

## Prerequisites

Before running this skill, ensure a completed Request Brief (from
`gds:request-intake`) is available. The brief must have `status: "intake-complete"`.
If it is missing or incomplete, halt and return the request to the intake skill.

---

## Step-by-Step Workflow

### Step 1: Ingest the Request Brief

Read the Request Brief produced by `gds:request-intake`. Extract the following
fields used in triage decisions:

```
request_type
use_case
requirements (count and nature)
affected_users
deadline / deadline_reason
requester_priority
artefacts.jira_ticket
artefacts.figma_link
```

If a Jira ticket URL is present, retrieve the ticket using:
```
mcp__jira__jira_get_issue(issue_id)
```

Extract any additional context from the ticket: acceptance criteria, linked
issues, sprint assignment, labels, or comments. Merge this with the Request Brief.

---

### Step 2: Assess Severity

Score severity on a four-point scale using the decision rules below.

**Severity levels:**

| Level | Label | Criteria |
|-------|-------|----------|
| S1 | Critical | Live production defect; blocks a release; accessibility regression that violates WCAG 2.2 AA on a shipped surface; legal or compliance breach |
| S2 | High | Blocks another squad's delivery; needed for an upcoming campaign or planned release within two weeks; significant UX degradation affecting many users |
| S3 | Medium | Enhances an existing flow; needed within the next one to two sprints; affects a meaningful but non-blocking user journey |
| S4 | Low | Nice-to-have; no hard deadline; affects edge cases or low-traffic surfaces |

**Decision rules:**

1. If `requester_priority` is `critical`, start at S1 and verify against
   criteria. Downgrade only if the stated urgency is not supported by impact.

2. If `deadline_reason` mentions a regulatory date, legal requirement, or
   exec-sponsored launch, set at least S2.

3. If `affected_users` is greater than 10,000 sessions per week (or unknown
   for a high-traffic surface), set at least S3.

4. For `bug-fix` requests: map the requester's severity description to the
   scale:
   - "blocks release" → S1
   - "degrades UX" → S2 or S3 depending on scope
   - "cosmetic only" → S4

5. If there is any uncertainty, default to S3. Add a `severity_note` explaining
   the ambiguity.

Record as `severity` (S1–S4) and `severity_label` (Critical/High/Medium/Low).

---

### Step 3: Assess Effort

Estimate effort on a four-point T-shirt size scale.

**Effort sizes:**

| Size | Typical scope |
|------|---------------|
| S (Small) | 1–2 days design + build; single component, one or two variants, no new patterns; straightforward copy change |
| M (Medium) | 3–5 days; new variant of existing component; moderate Figma work; unit tests required; some API/prop changes |
| L (Large) | 1–2 weeks; new component with multiple variants and states; full Storybook story; accessibility audit required; cross-platform consideration |
| XL (Extra Large) | 2+ weeks; new organism or complex pattern; requires new design tokens; significant a11y work; multi-team coordination; steering group sign-off likely needed |

**Decision rules by request type:**

| Request type | Starting assumption |
|---|---|
| `content-change` | S unless it affects multiple locales (then M) |
| `bug-fix` | S for cosmetic, M for behavioural, L for accessibility regression |
| `new-icon` | S (single icon), M (icon set or animation) |
| `new-variant` | M unless it requires new tokens or significant divergence from existing API |
| `add-to-gds` | M (if component is mature) to L (if it needs refactoring and documentation) |
| `new-component` | L to XL depending on complexity |
| `ux-audit` | S (single component) to L (full user journey) |

**Adjustment factors (increase estimate by one size if any apply):**

- Requires new design tokens (colours, spacing, typography)
- Needs co-branding / theming support
- Requires RTL (right-to-left) language support
- Needs dark mode support
- Requires animation or motion
- Involves a complex Figma variable structure
- Affects three or more consuming applications
- Has no prior art or existing pattern to reference

Record as `effort_size` (S/M/L/XL) and a brief `effort_rationale` (one to
two sentences).

---

### Step 4: Check Backlog and Sprint Capacity

Retrieve current backlog state using the Jira MCP tools.

**4a. Get current sprint issues for the GDS board:**
```
mcp__jira__jira_get_agile_boards()
  → identify the GDS board ID

mcp__jira__jira_get_sprints_from_board(board_id)
  → identify the active sprint ID

mcp__jira__jira_get_sprint_issues(sprint_id)
  → retrieve all issues in the active sprint
```

**4b. Assess sprint loading:**

Count the number of in-progress and to-do items in the current sprint.
Classify sprint capacity as:

| State | Criteria |
|-------|----------|
| `available` | Sprint has fewer than the expected number of story points / tickets for the team size |
| `loaded` | Sprint is at expected capacity — new work would require descoping something |
| `over-capacity` | Sprint is already over capacity or contains carry-over from the previous sprint |
| `unknown` | Unable to retrieve sprint data |

If `unknown`, note this and do not block triage — proceed with a
`capacity_note` flagging that manual verification is needed.

**4c. Check for related open issues:**
```
mcp__jira__jira_search(
  jql: 'project = GDS AND status != Done AND text ~ "{component_name}"'
)
```

Note any related open tickets as `related_issues` — this informs whether the
request is already partially in flight.

Record as `sprint_capacity`, `current_sprint_id`, and `related_issues`.

---

### Step 5: Identify Cross-Team Dependencies

Assess whether this request blocks or is blocked by other teams.

**Questions to answer:**

1. Is another squad waiting on this component or fix to proceed with their
   own delivery? (Check `requester_justification` and any linked Jira issues.)

2. Does this request require input from a team outside GDS?
   (Brand/Creative for new icons, Accessibility team for WCAG audit,
   Platform team for token pipeline changes, Engineering for API decisions.)

3. Does fulfilling this request require changes to shared packages outside
   the GDS component library?
   (e.g. design token package, theme provider, icon sprite)

Record as:
```
blocks_other_teams:    true | false
blocked_by:            [list of teams or issues, or empty array]
external_dependencies: [list of teams or systems required, or empty array]
```

---

### Step 6: Calculate Priority Score

Combine severity, effort, and capacity into a numeric priority score used
for backlog ordering.

**Scoring formula:**

```
base_score = severity_score + effort_score + capacity_modifier + dependency_bonus

where:
  severity_score:
    S1 (Critical) = 40
    S2 (High)     = 30
    S3 (Medium)   = 20
    S4 (Low)      = 10

  effort_score (inverse — smaller effort scores higher in backlog):
    S  = 10
    M  = 7
    L  = 4
    XL = 1

  capacity_modifier:
    available     = +5
    loaded        = 0
    over-capacity = -5
    unknown       = 0

  dependency_bonus:
    blocks_other_teams = true  → +10
    blocks_other_teams = false → 0
```

**Final priority bands:**

| Score | Priority band | Recommended action |
|-------|--------------|-------------------|
| 56–65 | P0 — Immediate | Address in current sprint; escalate if capacity is full |
| 41–55 | P1 — Next sprint | Schedule for the next available sprint |
| 26–40 | P2 — Backlog | Add to backlog; review in next grooming session |
| 10–25 | P3 — Icebox | Log and defer; revisit in quarterly planning |

Record as `priority_score` (numeric) and `priority_band` (P0–P3).

---

### Step 7: Recommend Target Timeline

Based on the priority band and current date, recommend a target sprint or
calendar date range.

**Rules:**

- P0: Recommend current sprint or immediate hotfix (state as "current sprint"
  or a specific calendar week).
- P1: Recommend the next sprint (state sprint number if known, otherwise
  "next sprint — approximately {date + 2 weeks}").
- P2: Recommend the next grooming session for review, with no hard sprint
  commitment.
- P3: Recommend quarterly planning as the review point.

If a hard `deadline` is present in the Request Brief, check whether the
recommended timeline meets it. If not, flag a `timeline_conflict`:
```
timeline_conflict: true
timeline_conflict_note: "Recommended P2 placement does not meet the
  stated deadline of {date}. Escalation or scope reduction required."
```

Record as `recommended_timeline` and optionally `timeline_conflict`.

---

### Step 8: Determine Escalation Need

Flag for escalation to the GDS Steering Group if any of the following are true:

| Condition | Escalation trigger |
|-----------|-------------------|
| Priority band is P0 and sprint is over-capacity | Steering group must decide what to descope |
| Effort is XL | Steering group approval required before committing |
| Request introduces a new design token | Token governance review required |
| Request affects the core theming or co-branding system | Steering group sign-off required |
| Request has a timeline conflict | Steering group must resolve resourcing |
| Request is a new component that competes with an existing one | Duplicate/conflict review needed |
| Two or more external dependencies identified | Co-ordination meeting required |

Record as:
```
escalation_required: true | false
escalation_reasons:  [list of triggered conditions, or empty array]
escalation_action:   "{description of what the steering group needs to decide, or 'none'}"
```

---

### Step 9: Produce the Triage Assessment

Compile all findings into the structured Triage Assessment output.

---

## Output

```yaml
triage_assessment:
  id: TA-{YYYYMMDD}-{sequential-number or short-uuid}
  assessed_at: "{ISO 8601 datetime}"
  assessed_by: "gds:triage"
  request_brief_id: "{id from the ingested Request Brief}"

  severity:
    level: "{S1 | S2 | S3 | S4}"
    label: "{Critical | High | Medium | Low}"
    note: "{optional note on ambiguity or override}"

  effort:
    size: "{S | M | L | XL}"
    rationale: "{one or two sentences}"
    adjustment_factors:
      - "{factor 1, or empty list}"

  capacity:
    sprint_id: "{sprint ID or 'unknown'}"
    sprint_state: "{available | loaded | over-capacity | unknown}"
    related_issues:
      - "{JIRA-123: brief description, or empty list}"
    capacity_note: "{optional note}"

  dependencies:
    blocks_other_teams: "{true | false}"
    blocked_by:
      - "{team or issue, or empty list}"
    external_dependencies:
      - "{team or system, or empty list}"

  priority:
    score: "{numeric 10–65}"
    band: "{P0 | P1 | P2 | P3}"
    recommended_timeline: "{sprint name, date range, or planning cycle}"
    timeline_conflict: "{true | false}"
    timeline_conflict_note: "{note if conflict exists, or 'none'}"

  escalation:
    required: "{true | false}"
    reasons:
      - "{triggered condition, or empty list}"
    action: "{what steering group must decide, or 'none'}"

  recommended_next_steps:
    - "{step 1: e.g. 'Add to sprint backlog for Sprint 42'}"
    - "{step 2: e.g. 'Assign to GDS designer for Figma work'}"
    - "{step 3: e.g. 'Run gds:duplicate-check before design begins'}"

  status: "triage-complete"
```

After producing the Triage Assessment, state clearly:
```
Triage Assessment {id} is complete.
Priority band: {P0|P1|P2|P3} | Severity: {label} | Effort: {size}
[If escalation required]: This request requires steering group review — {action}.
[If no escalation]: Recommended next step: {step 1 from recommended_next_steps}.
```

---

## Error Handling

**Cannot retrieve Jira sprint data:**
Proceed with `sprint_state: "unknown"` and note that a human should manually
verify sprint capacity before scheduling.

**Request Brief is incomplete:**
Halt triage. Return the brief to `gds:request-intake` with a list of the
missing fields. Do not estimate effort or severity on partial information.

**Contradictory priority signals:**
(e.g. requester says "critical" but deadline is three months away)
Apply the decision rules in Step 2 rather than the stated priority, and add
a `severity_note` explaining the discrepancy.

**Effort estimate is unclear:**
When in doubt between two sizes, choose the larger. Add an `effort_note`
stating the uncertainty and what information would resolve it (e.g. a Figma
design or API spec).

---

## Quality Checks Before Finalising

- [ ] All eight fields of the assessment are present
- [ ] `severity` level is one of S1–S4
- [ ] `effort_size` is one of S / M / L / XL
- [ ] `priority_score` is numeric and within the 10–65 range
- [ ] `priority_band` matches the score range in the scoring table
- [ ] `recommended_timeline` references a real sprint or date
- [ ] `escalation_required` is explicitly `true` or `false`
- [ ] `recommended_next_steps` contains at least one actionable step
- [ ] `status` is `"triage-complete"`
