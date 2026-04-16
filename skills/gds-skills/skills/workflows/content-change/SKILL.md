---
name: gds:content-change
description: Use this workflow skill when the user says "I have a content change", "we need to update the copy", "change the label on", "update the text in", "fix the wording", "copy change request", "update error message", or invokes gds:content-change. Orchestrates the full lifecycle for a content change in a GDS component or product page — from intake through content review, sign-off, design impact analysis, implementation, and patch release.
version: 1.0.0
---

# GDS Content Change Workflow

## Overview

This workflow orchestrates content changes across five sequential agents — Intake, Content, Design, Build, and Release. Content changes in a design system are higher-stakes than they appear: a single label change in a shared GDS component can affect dozens of consuming products, must survive translation to multiple languages, and can break carefully constructed layouts.

This workflow treats content as a first-class concern. The Content Agent is a dedicated phase — not a sub-step of engineering — because copy review, tone of voice compliance, truncation analysis, and i18n checks require focused attention before any implementation work begins.

**This workflow results in a patch release** (`x.y.PATCH`) unless the content change also affects component behaviour or layout, in which case it escalates to a minor release.

---

## Agent Pipeline

```
[Intake Agent] → [Content Agent] → [Design Agent] → [Build Agent] → [Release Agent]
```

---

## Step 1: Intake Agent

**Purpose:** Fully scope the content change, assess priority, and verify no conflicting change is already in flight.

### 1.1 — Invoke `gds:request-intake`

Capture the following information. All fields are required:

| Field | Description |
|-------|-------------|
| `change_type` | What kind of content: label, button text, placeholder, error message, helper text, empty state copy, tooltip, heading, documentation string |
| `current_content` | The exact current string(s) being changed — copy verbatim including punctuation and capitalisation |
| `proposed_content` | The proposed new string(s) — copy verbatim |
| `component_or_location` | Which GDS component or page contains the content (e.g. `Button`, `FormField`, `Checkout page - payment step`) |
| `change_reason` | Why this change is needed — legal requirement, brand update, user confusion, accessibility issue, inconsistency fix, product request |
| `copy_approved_by` | Who has approved the copy — content strategist name, product manager, brand team, legal team |
| `requester` | Team or individual making the request |
| `urgency` | Is this time-sensitive? Legal or compliance deadline? |
| `related_ticket` | Jira or GitLab ticket if this was raised formally |

**Content change validation — check immediately on intake:**
- If `copy_approved_by` is empty: Do not proceed. Content changes must arrive with copy sign-off. Ask who owns content approval for this team and wait for confirmation.
- If `current_content` or `proposed_content` are vague (e.g. "update the error messages"): Ask for exact strings before proceeding.

**Context to pass forward:**
```
intake_context = {
  change_type, current_content, proposed_content,
  component_or_location, change_reason, copy_approved_by,
  requester, urgency, related_ticket
}
```

### 1.2 — Invoke `gds:triage`

Prioritise the content change using GDS standard triage criteria:

- **P1 — Critical:** Legal mandate with a hard deadline; live content that is actively harmful, misleading, or non-compliant; blocks a production release
- **P2 — High:** Required for an upcoming launch or rebrand campaign with a firm date; accessibility regression in a label or ARIA string
- **P3 — Medium:** UX copy improvement; error message clarity improvement; planned translation update
- **P4 — Low:** Minor wording preference; exploratory improvement with no deadline

Output from triage: `{ priority: "P1" | "P2" | "P3" | "P4", rationale: string }`

### 1.3 — Invoke `gds:duplicate-check`

Search the GDS backlog and recently shipped releases for a conflicting or overlapping content change on the same component:

**Search strategy:**
1. Search Jira for open tickets on the same component or location with content, copy, or i18n-related labels
2. Search recent release notes (last two minor versions) for content changes to the same component
3. Check whether a broader rebrand or translation initiative is already in progress that will cover this component

**Decision gate — Conflict found:**
- If an identical change is already in progress or recently shipped: Link to the existing ticket and close this request. Do not proceed.
- If a related change is in progress (e.g. a rebrand campaign that will reach this component): Present the conflict clearly to the requester. Ask whether to merge into the existing effort or proceed as an independent change. Wait for explicit confirmation before proceeding.
- If no conflict: Confirm and proceed to the Content Agent.

**Context to pass forward:**
```
intake_context + {
  priority,
  triage_rationale,
  duplicate_check_result: "none" | "conflict" | "related",
  duplicate_reference: string | null
}
```

---

## Step 2: Content Agent

**Purpose:** Validate the proposed content against GDS content standards, check layout impact, and verify internationalisation readiness. Obtain final copy sign-off before design or engineering begins.

### 2.1 — Review Against GDS Content Guidelines

Evaluate the proposed content against GDS content standards:

**Tone of voice checklist:**
- [ ] Plain language — can a non-expert understand this on first read?
- [ ] Active voice preferred — "Submit your order" not "Your order will be submitted"
- [ ] Direct and concise — no filler words, no over-explaining
- [ ] Appropriate formality for context — error messages should be calm and helpful, not alarming; success messages should be positive without being excessive
- [ ] No jargon unless the audience is technical and the term is standard in that domain
- [ ] Sentence case for UI labels (not Title Case, not ALL CAPS) unless brand-mandated

**Terminology checklist:**
- [ ] Uses GDS approved terminology (check the GDS content glossary for any ambiguity)
- [ ] Does not use deprecated terms from previous product iterations
- [ ] Consistent with how the same concept is described elsewhere in GDS
- [ ] If this is a product-specific term, ensure it is not being introduced into a shared GDS component where it will appear out of context in other products

**Capitalisation checklist:**
- [ ] Button labels: Sentence case ("Add to cart", not "Add To Cart")
- [ ] Navigation labels: Sentence case
- [ ] Headings: Sentence case
- [ ] Error messages: Start with a capital letter, no full stop at end of short messages; full sentence with full stop for longer explanations
- [ ] Proper nouns: Capitalised correctly (Ticketmaster, GDS — not "ticketmaster" or "gds")

**For error messages specifically:**
- [ ] Explains what went wrong in plain language
- [ ] Does not blame the user ("There was a problem" not "You entered an invalid value")
- [ ] Tells the user what to do next ("Please check your card details and try again")
- [ ] Does not expose technical details (no error codes, stack traces, or internal variable names)

### 2.2 — Draft Content Update with Tracked Changes

Create a tracked-changes view of the content update:

```
CONTENT CHANGE RECORD
---------------------
Component/Location: {component_or_location}
Change type: {change_type}

BEFORE:
"{current_content}"

AFTER:
"{proposed_content}"

Change summary: {what changed and why — one sentence}
Approved by: {copy_approved_by}
Date of approval: {date}
```

If multiple strings are changing, create one record per string. Do not bundle multiple string changes into a single record — each change needs individual tracking.

### 2.3 — Check for Truncation Issues at Breakpoints

Assess whether the proposed content fits within its container at all target breakpoints:

**Breakpoints to check:**
- Mobile: 320px (smallest supported viewport)
- Mobile: 375px (iPhone standard)
- Tablet: 768px
- Desktop: 1024px
- Wide: 1440px

**Truncation risk factors:**
- Is the proposed string longer than the current string?
- Does the component have a fixed width or max-width?
- Does the component truncate with ellipsis (`...`) or does it wrap?
- Does the label appear in a button, tab, badge, or chip that is width-constrained?
- Does the label appear in a table cell or data grid?

**For each truncation risk, document:**
```
{
  breakpoint: "375px",
  container: "Button in checkout footer",
  current_length: 14,  // character count
  proposed_length: 22,
  risk: "Wraps to 2 lines on mobile — button becomes taller",
  recommendation: "Shorten to 'Confirm' (7 chars) or accept the wrap and verify with designer"
}
```

**Decision gate — Critical truncation:**
If the proposed string causes text to be cut off (not just wrapped) at any supported breakpoint, the content must be revised before proceeding. Truncated content that hides meaning is a content failure and a potential accessibility failure.

### 2.4 — Verify Internationalisation Considerations

Assess the content change's impact on translated versions:

**Text expansion rules:**
- English text typically expands when translated:
  - German: +30–35% longer
  - French: +15–20% longer
  - Spanish: +15–25% longer
  - Portuguese: +15–20% longer
  - Japanese / Chinese: Often shorter (character density is higher)
- If the current string is already close to its container limit, an expansion of 30% may cause wrapping or truncation in translated locales

**i18n checklist:**
- [ ] Is this string already present in the translation keys file (e.g. `en.json`)? If yes, update the key value; do not create a new key
- [ ] Is this string marked as translatable in the codebase? If not, ensure `i18n()` wrapping is applied during implementation
- [ ] Does the string contain variables or interpolation? (e.g. "You have {count} items") — ensure the variable structure is compatible with i18n libraries (e.g. `t('cart.item_count', { count })`)
- [ ] Does the string contain HTML markup? Avoid HTML in translation strings — use component composition instead
- [ ] Is the string date, time, currency, or number-formatted? Ensure locale-aware formatting is used
- [ ] If this is a GDS component string, note that it will be translated by all consuming products — coordinate with the i18n team

**If translations need to be updated:**
- List the translation keys that need updating
- Flag for the i18n team before release
- Do not ship if critical translations (languages actively supported in production) are missing

### 2.5 — Stakeholder / Copy Owner Sign-Off (Decision Gate)

Before design or engineering begins, the exact proposed content strings must be formally signed off:

**Present for sign-off:**
1. Tracked changes record (from Step 2.2)
2. Any content revisions from Steps 2.1–2.4 (if tone, truncation, or i18n review required changes to the proposed copy)
3. i18n implications (if translations are affected)

**Sign-off formats accepted:**
- Jira ticket comment from the `copy_approved_by` person confirming the exact strings
- Slack message (screenshot or link as evidence in the Jira ticket)
- Meeting notes with attendees and approval recorded

**Decision gate:** Do not proceed to the Design Agent without documented sign-off on the final strings. If the content review in Steps 2.1–2.4 changed the proposed copy, the new strings must be re-approved — the original approval does not carry over to revised strings.

**Context to pass forward:**
```
intake_context + {
  content_review: {
    tone_passed: boolean,
    terminology_passed: boolean,
    capitalisation_passed: boolean,
    revisions_made: [] // list of any changes from review
  },
  final_content: {
    current_string: "string",
    approved_string: "string"
  },
  truncation_risks: [],
  i18n_impact: {
    keys_to_update: [],
    expansion_risk: boolean,
    translations_needed: []
  },
  sign_off: {
    approved_by: "string",
    approval_date: "string",
    evidence_reference: "string"  // Jira comment URL or Slack link
  }
}
```

---

## Step 3: Design Agent

**Purpose:** Assess the downstream impact of the content change across consuming products, review any layout implications, and verify readability and accessibility.

### 3.1 — Invoke `gds:impact-analysis`

Identify all products, pages, and flows that use the component or location being updated:

**Impact scope questions:**
- How many products consume this GDS component?
- Which products use this specific component variant where the content appears?
- Are there any hardcoded overrides of this string at the product level that would shadow the GDS change?
- Does this content appear in Storybook stories that will need updating?
- Does this content appear in the GDS documentation?
- Is this content used in automated tests (snapshot tests, visual regression tests, integration tests that assert specific text)?

**Impact output:**
```
{
  consuming_products: ["ICCP Frontend", "Microflex", "Resale Checkout"],
  affected_components: ["Button", "FormField error state"],
  documentation_affected: boolean,
  storybook_stories_affected: ["Button/Default", "Button/Loading"],
  test_strings_affected: ["checkout.test.ts line 47", "payment.spec.ts line 112"]
}
```

**Decision gate — Broader impact than expected:**
If the impact analysis reveals the change affects more products than anticipated, escalate to the requester and stakeholders before proceeding. A change that was scoped as a single-product fix may require coordination across multiple teams if a shared GDS component is involved.

### 3.2 — Invoke `gds:design-review`

Review whether the content change affects layout or visual design:

**Design review for content changes:**
- Does the new string affect component sizing? (Longer strings may push buttons to a second line, increase row heights in tables, or overflow fixed containers)
- Does the new string change the visual hierarchy? (A heading change might alter the scan pattern)
- Does the string appear alongside iconography that may need updating to match the new content?
- Does the content change affect any design token values? (Unlikely for a pure copy change, but check)
- Are any Figma components affected? Update Figma master components with the new string.

**If layout changes are required:** The change escalates from a patch release to a minor release. Update the release plan accordingly and notify the requester.

### 3.3 — Invoke `gds:accessibility-review`

Readability and accessibility review for the content change:

**Readability check:**
- [ ] Reading level: Is the content at an appropriate reading level for the target audience? GDS targets a general consumer audience — aim for Grade 8 reading level or lower for consumer-facing strings
- [ ] Plain language: Confirm the tone of voice checklist from Step 2.1 has been applied
- [ ] Sentence length: Error messages should be 1–2 sentences maximum
- [ ] Ambiguity: Could this string be interpreted in more than one way by different users?

**Screen reader check:**
- [ ] If the string is an accessible name (aria-label, alt text, button label), will it be announced clearly by a screen reader?
- [ ] Does the new string work correctly when read in sequence? (A screen reader doesn't just read isolated strings — it reads them in context of surrounding content)
- [ ] If the string contains special characters, punctuation, or abbreviations, will the screen reader pronounce them correctly? (e.g. "&" may be read as "and" or "ampersand" depending on the screen reader)

**Alt text check (if applicable):**
- [ ] If the content change involves image alt text, confirm the new alt text is descriptive and concise
- [ ] Alt text should describe what the image shows, not what the surrounding content says
- [ ] Decorative images should use `alt=""` — never a description in that case

---

## Step 4: Build Agent

**Purpose:** Implement the approved content change and verify it does not introduce visual regressions.

### 4.1 — Invoke `gds:engineering-build`

Implement the content change:

**Implementation checklist:**
- [ ] Update the string in the correct location (source of truth — do not update in multiple places if the string is sourced from one place)
- [ ] If the string is hardcoded in JSX: Replace with an i18n key and ensure the key exists in `en.json`
- [ ] If the string is already an i18n key: Update the value in `en.json` (and all other locale files if translations are available)
- [ ] If the string is a prop default: Update the prop default value and the Storybook story
- [ ] If the string is in component documentation: Update both the source and the rendered documentation
- [ ] Reference the recommendation ID or Jira ticket in the commit message: `fix(button): update submit label copy — GDS-{ticket-number}`
- [ ] Do not introduce any other changes in this commit — content changes must be isolated for clear git history and easy reversion

**Test string updates:**
- Update any snapshot tests, visual regression tests, or integration tests that assert the old string
- Do not delete tests — update them to assert the new string
- If a test was asserting the wrong string (e.g. testing implementation details), flag this in the PR for engineering discussion — do not silently fix it

### 4.2 — Invoke `gds:qa-testing`

Visual regression testing to confirm the content change does not break layouts:

**QA checklist — Visual regression:**
- [ ] Component renders correctly with the new string at all documented variants
- [ ] No overflow or truncation at 320px viewport
- [ ] No overflow or truncation at 375px viewport
- [ ] No overflow or truncation at 768px viewport
- [ ] No overflow or truncation at 1440px viewport
- [ ] If the string is in a table, grid, or list: Row heights and column widths are unaffected (or acceptable)
- [ ] Dark theme: String renders correctly
- [ ] Light theme: String renders correctly

**QA checklist — Functional:**
- [ ] The component still functions correctly after the string change (no unintended side effects from i18n changes or prop changes)
- [ ] The string is correctly interpolated if it contains variables (e.g. `{count}` renders the actual number)
- [ ] Translations load correctly for any locale where the string was updated

**Decision gate — Visual regression failure:**
If the new string causes layout breakage at any breakpoint, the implementation must be fixed before release. Options:
a) Revise the string to be shorter (requires returning to Content Agent and re-running sign-off)
b) Update the component layout to accommodate the new string (requires design review)
c) Reject the change

Do not ship a content change that breaks layout.

---

## Step 5: Release Agent

**Purpose:** Document the content change, publish the updated package, and notify all affected teams.

### 5.1 — Invoke `gds:documentation`

Update GDS documentation to reflect the content change:

**Documentation tasks:**

1. **Component documentation page** — If the changed content is referenced in the component's usage docs (e.g. as a prop default value, in a code example, or in the usage guidance narrative), update it. Do not leave the documentation in a state where it contradicts the shipped code.

2. **Storybook story** — Update the Storybook story label, knob default, or story description if any reference the old content string. The Storybook story is a form of documentation and must reflect the current behaviour.

3. **Changelog entry** — Draft the changelog line using conventional commit format:
   ```
   fix({component-name}): update {change_type} copy

   Changed: "{current_string}" → "{approved_string}"
   Reason: {change_reason}
   Approved by: {copy_approved_by}
   ```
   If the change affects multiple locales or is part of a rebrand, expand the entry to note the scope:
   ```
   feat({component-name}): update {change_type} copy for rebrand across {n} locales
   ```

4. **Content guidelines** — If this change establishes a new content pattern (e.g. a new error message format or a new labelling convention), update the GDS content guidelines page to reflect the new example. Future contributors should be able to find the canonical pattern here.

5. **i18n translation files** — If translation files flagged in Step 2.4 still need updating (e.g. for locales where translations are maintained separately from the English source), complete those updates now before the release is tagged.

### 5.2 — Invoke `gds:release-and-announce`

Publish the release and notify all affected teams:

**Release type:**
- **Patch release** (`x.y.PATCH`) for a pure content change with no layout or behaviour impact
- **Minor release** (`x.MINOR.0`) if the content change required layout adjustments or component changes

**Release tasks:**
- Update the package version following semantic versioning
- Publish to the internal npm registry
- Tag the release in GitLab with the new version
- Confirm the updated Storybook deployment reflects the change

**Announcement content:**

Content changes should be announced promptly — consuming teams may have tests that assert specific strings and will need to update them.

```
Subject: [GDS] Content update: {component} — {change_type}

A content update has been shipped in the Global Design System.

Component: {component_or_location}
Change: "{current_string}" → "{approved_string}"
Version: @ticketmaster/global-design-system@{version}

ACTION REQUIRED if you have tests asserting this string:
Update any snapshot tests, integration tests, or visual regression
baselines that reference the old string.

Why this changed: {change_reason}
Approved by: {copy_approved_by}

Storybook: [link]
Changelog: [link]
Jira: [link]

Questions? Reach out in #global-design-system
```

**Distribution channels:**
- `#global-design-system` Slack channel — tag the teams listed in the impact analysis
- Direct message to each affected team's product or tech lead if the change is breaking for their tests
- Jira ticket — transition to Done, add release version as a comment
- i18n team — notify with the list of translation keys that need updating in other locales

---

## Decision Gates Summary

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Copy approval on intake | Step 1.1 | `copy_approved_by` is a named person, not empty |
| Duplicate / conflict check | After Step 1.3 | No conflict found, or requester confirmed independent change |
| Content review | Steps 2.1–2.4 | Tone, terminology, truncation, and i18n checks pass (or content is revised and re-approved) |
| Copy sign-off (final strings) | Step 2.5 | Named approver confirms exact final strings in writing |
| Impact scope check | Step 3.1 | Requester and stakeholders aware of full impact scope |
| Visual regression | Step 4.2 | No layout breakage at any breakpoint |

---

## Escalation Paths

| Situation | Escalation |
|-----------|-----------|
| Content has not been approved by a named person | Block intake; request copy owner assignment |
| Proposed string fails tone of voice review | Return to requester/content owner with specific failures and GDS content guidelines reference |
| Truncation risk identified | Return to content owner with character count constraints; request shorter alternative |
| Change affects more products than scoped | Escalate to GDS lead and affected product teams before proceeding |
| Layout changes required | Escalate release type from patch to minor; re-run design review |
| Translation update needed but i18n team unavailable | Do not ship until translations are confirmed or an explicit decision to ship English-only first is made and documented |

---

## Context Carried Through Pipeline

```json
{
  "change_type": "string",
  "current_content": "string",
  "proposed_content": "string",
  "component_or_location": "string",
  "change_reason": "string",
  "copy_approved_by": "string",
  "requester": "string",
  "content_review": {
    "tone_passed": true,
    "terminology_passed": true,
    "capitalisation_passed": true,
    "revisions_made": []
  },
  "final_content": {
    "current_string": "string",
    "approved_string": "string"
  },
  "truncation_risks": [],
  "i18n_impact": {
    "keys_to_update": [],
    "expansion_risk": false,
    "translations_needed": []
  },
  "sign_off": {
    "approved_by": "string",
    "approval_date": "string",
    "evidence_reference": "string"
  },
  "impact_analysis": {
    "consuming_products": [],
    "storybook_stories_affected": [],
    "test_strings_affected": []
  },
  "design_review": { "passed": true, "layout_impact": false },
  "accessibility_review": { "passed": true, "findings": [] },
  "qa_results": { "passed": true, "breakpoints_tested": [], "regressions": [] },
  "release_version": "string",
  "release_type": "patch | minor"
}
```

---

## Related Skills

- `gds:request-intake` — Intake shared skill
- `gds:triage` — Prioritisation shared skill
- `gds:duplicate-check` — Duplicate and conflict detection shared skill
- `gds:impact-analysis` — Impact scope analysis shared skill
- `gds:design-review` — Design validation shared skill
- `gds:accessibility-review` — Accessibility audit shared skill
- `gds:engineering-build` — Engineering implementation shared skill
- `gds:qa-testing` — Quality assurance shared skill
- `gds:documentation` — Documentation shared skill
- `gds:release-and-announce` — Release and communication shared skill
