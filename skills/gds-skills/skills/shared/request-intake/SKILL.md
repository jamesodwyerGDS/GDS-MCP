---
name: gds:request-intake
description: >
  Captures and structures an incoming GDS request from a product team or
  individual contributor. Classifies the request type, gathers context,
  and produces a standardised request brief for downstream workflow agents.
  Triggers on any new request entering a GDS workflow (new component, new
  variant, add to GDS, bug fix, GDS bot, new icon, UX audit, content change).
---

# GDS Request Intake

Gather all the information needed to understand a GDS request before any
triage, estimation, or design work begins. This skill produces a **Request
Brief** — a structured document consumed by every downstream agent in the
workflow.

---

## When to Use

Invoke this skill at the very start of any GDS workflow when a user or agent
brings a new request. It is used by:

| Workflow | ID |
|----------|----|
| New Component | W1 |
| New Variant | W2 |
| Add to GDS | W3 |
| Fix Bug | W4 |
| GDS Bot (ask-bot) | W5 |
| New Icon | W7 |
| UX Audit | W8 |
| Content Change | W9 |

Do not skip this skill even when the requester believes they have already
provided full context — the structured output ensures nothing is missed.

---

## Step-by-Step Workflow

### Step 1: Greet and Orient the Requester

Open with a brief, friendly acknowledgement. Confirm which workflow has been
triggered (if known) and explain that you will ask a few structured questions
before work begins.

Example opening:
```
Thanks for reaching out to GDS. I'll ask a few quick questions to make sure
we capture everything correctly — this usually takes under two minutes.
```

---

### Step 2: Classify the Request Type

Ask the requester (or infer from context) which category best describes the
request. Accept the first clear match; do not ask again if the type is
already unambiguous.

**Request type options:**

| Type | Description | Maps to workflow |
|------|-------------|-----------------|
| `new-component` | A net-new UI component not yet in GDS | W1 |
| `new-variant` | A new visual or behavioural variant of an existing component | W2 |
| `add-to-gds` | An existing in-product component to be formally adopted into GDS | W3 |
| `bug-fix` | A defect in an existing GDS component (visual, functional, or a11y) | W4 |
| `question` | A general question about GDS usage, patterns, or tokens | W5 |
| `ux-audit` | A request to audit a product surface against GDS standards | W8 |
| `content-change` | A copy, label, or string change in an existing GDS component | W9 |
| `new-icon` | A request for a new icon to be added to the GDS icon set | W7 |

If the requester's description does not map cleanly to one type, ask:
```
Could you confirm: are you asking for a brand-new component, a new look for
an existing one, or something else? Here are the options: [list types above]
```

Record the resolved type as `request_type`.

---

### Step 3: Gather Requester Context

Collect the following fields. Ask them conversationally in a single message
where possible, rather than one question at a time.

**Required fields:**

```
requesting_team:     Which squad, tribe, or team is making this request?
product_area:        Which product surface or application is this for?
                     (e.g. Marketplace web, iOS app, checkout flow, admin tools)
use_case:            In one or two sentences, what problem does this solve
                     or what user need does it address?
requester_name:      Name (or Slack handle) of the person making the request
requester_email:     Email address (for Jira ticket creation)
```

**Optional but valuable fields:**

```
stakeholder:         Is there a PM, designer, or lead engineering sponsor
                     for this request? (Name and role)
affected_users:      Estimated number of users or sessions impacted
                     (helps with prioritisation)
deadline_reason:     Is there a hard deadline? If so, what is driving it?
                     (e.g. campaign launch, regulatory date, exec review)
```

If any required field is missing after the first pass, ask specifically for
that field only. Do not re-ask fields already provided.

---

### Step 4: Capture the Requirements

Depending on the `request_type`, ask for type-specific detail.

#### For `new-component` or `add-to-gds`:
```
- What does the component do? Describe its core behaviour.
- What variants or states are required at minimum?
  (e.g. default, hover, focus, disabled, loading, error)
- Are there responsive behaviour requirements?
- Does it need to support dark mode or co-branding themes?
- Are there known accessibility requirements beyond WCAG 2.2 AA?
```

#### For `new-variant`:
```
- Which existing GDS component is this a variant of?
- How does this variant differ from the existing ones?
  (visually, behaviourally, or in usage context)
- Can an existing prop or configuration meet this need?
  (If unsure, the duplicate-check skill will assess this later)
```

#### For `bug-fix`:
```
- Which component is affected?
- What is the incorrect behaviour? (actual vs expected)
- On which platforms/browsers is this reproducible?
- What is the severity from the team's perspective?
  (blocks release / degrades UX / cosmetic only)
- Is there a workaround in place?
```

#### For `new-icon`:
```
- What does the icon represent? What action or concept does it communicate?
- Where will it be used? (navigation, inline with text, standalone button)
- At what sizes will it be rendered? (16px, 24px, 32px)
- Is there an equivalent icon in an existing library (Material, Heroicons, etc.)
  that communicates the intent?
```

#### For `ux-audit`:
```
- Which product surface or user journey should be audited?
- What is the scope? (full page, specific flow, individual component usage)
- Is there a Figma file or staging URL to reference?
- What is the goal of the audit?
  (compliance check, pre-launch review, accessibility pass)
```

#### For `content-change`:
```
- Which component or pattern contains the copy to be changed?
- What is the current string / label?
- What should it be changed to?
- Has this been approved by the content/UX writing team?
- Does this change affect multiple languages / locales?
```

#### For `question`:
```
- What specifically are you trying to find out?
- Have you already checked the GDS Storybook or GDSM documentation?
```

Record all answers under a `requirements` block in the output.

---

### Step 5: Check for Existing Artefacts

Ask whether any of the following exist. Record each as a URL or "none".

```
jira_ticket:    Is there an existing Jira ticket for this?
                (GDS project at https://jira.tmaws.io/projects/GDS)
figma_link:     Is there a Figma design, frame, or prototype to reference?
storybook_link: Is there an existing Storybook story related to this?
github_issue:   Is there a GitLab issue or MR in the GDS repo?
prior_art:      Has this been requested or discussed before?
                (Slack thread, Confluence page, previous ticket)
```

If a Jira ticket is provided, note that the intake output should be linked
back to that ticket rather than creating a duplicate.

---

### Step 6: Capture Priority Signal

Ask the requester to self-assess priority. This is **their perspective** —
formal triage happens in the `gds:triage` skill.

```
From your team's perspective, how urgent is this?

1. Critical  — Blocking a release or live incident right now
2. High      — Needed within the current sprint (next 1–2 weeks)
3. Medium    — Needed within the next 1–2 sprints (2–4 weeks)
4. Low       — Nice to have, no hard deadline
```

Record as `requester_priority` with any free-text justification they provide.

---

### Step 7: Confirm and Produce the Request Brief

Summarise everything captured and ask the requester to confirm accuracy
before finalising. Present the summary in a clear block:

```
Before I pass this along, here's what I've captured — please confirm
or correct anything:

[Paste the draft Request Brief below]
```

Once confirmed (or after one round of corrections), produce the final
**Request Brief** in the structured format defined in the Output section.

---

## Output

Produce a Request Brief in this exact format. Every field must be present;
use `"none"` or `"unknown"` if information is genuinely not available.

```yaml
request_brief:
  id: RB-{YYYYMMDD}-{sequential-number or short-uuid}
  captured_at: "{ISO 8601 datetime}"
  captured_by: "gds:request-intake"

  classification:
    request_type: "{new-component | new-variant | add-to-gds | bug-fix | question | ux-audit | content-change | new-icon}"
    workflow: "{W1 | W2 | W3 | W4 | W5 | W7 | W8 | W9}"

  requester:
    name: "{name or Slack handle}"
    email: "{email}"
    team: "{squad / tribe}"
    product_area: "{product surface}"
    stakeholder: "{name and role, or 'none'}"

  request:
    use_case: >
      {one or two sentence description of the problem or need}
    requirements:
      - "{requirement 1}"
      - "{requirement 2}"
      - "{requirement n}"
    affected_users: "{number or estimate, or 'unknown'}"
    deadline: "{date or 'none'}"
    deadline_reason: "{reason or 'none'}"

  artefacts:
    jira_ticket: "{URL or 'none'}"
    figma_link: "{URL or 'none'}"
    storybook_link: "{URL or 'none'}"
    github_issue: "{URL or 'none'}"
    prior_art: "{URL or description, or 'none'}"

  priority_signal:
    requester_priority: "{critical | high | medium | low}"
    requester_justification: "{free text or 'none'}"

  status: "intake-complete"
  next_skill: "{gds:triage | gds:duplicate-check | direct-to-workflow}"
```

After producing the brief, state clearly:
```
Request Brief {id} is complete. Passing to [next skill / workflow agent].
```

---

## Routing After Intake

Use the following rules to determine `next_skill`:

| Request type | Next step |
|---|---|
| `new-component` | `gds:triage` then `gds:duplicate-check` |
| `new-variant` | `gds:triage` then `gds:duplicate-check` |
| `add-to-gds` | `gds:duplicate-check` then `gds:triage` |
| `bug-fix` | `gds:triage` |
| `question` | Direct to W5 (ask-bot) — no triage needed |
| `ux-audit` | `gds:triage` |
| `content-change` | Direct to W9 — no triage needed unless scope is large |
| `new-icon` | `gds:triage` then `gds:duplicate-check` |

---

## Error Handling

**Requester stops responding mid-intake:**
Save what has been captured so far, mark `status: "intake-incomplete"`, and
note which fields are missing. Do not proceed to triage with incomplete data.

**Request type is ambiguous after two clarification attempts:**
Default to the broader type (e.g. prefer `new-component` over `new-variant`
when unsure) and add a `classification_note` field flagging the ambiguity for
a human reviewer.

**Requester provides a Jira ticket that already has full context:**
Read the ticket using the Jira MCP tool (`mcp__jira__jira_get_issue`) and
pre-populate as many fields as possible before asking the requester to confirm.
Only ask for fields the ticket does not contain.

---

## Quality Checks Before Finalising

Before producing the Request Brief, verify:

- [ ] `request_type` is one of the eight valid values
- [ ] `use_case` is at least one complete sentence
- [ ] At least one `requirement` is listed
- [ ] `requester_name` and `requester_team` are populated
- [ ] `requester_priority` is set
- [ ] All artefact fields are present (even if value is `"none"`)
- [ ] `next_skill` is correctly set based on routing rules above
