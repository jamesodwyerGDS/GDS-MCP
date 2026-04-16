---
name: gds:ask-bot
description: Support workflow for answering questions about the Global Design System. Orchestrates three agents — Intake, Knowledge, and Release — to retrieve answers from GDS documentation, synthesise a response with source links, escalate unanswered questions to the GDS team via Jira, and update the knowledge base for gaps. This is a knowledge retrieval flow, not a build flow.
triggers:
  - "I have a question about GDS"
  - "how do I use this component"
  - "what token should I use"
  - "where can I find"
  - "how does GDS handle"
  - "what's the GDS pattern for"
  - "is there a component for"
  - "GDS question"
  - "ask GDS"
  - gds:ask-bot
---

# Workflow: Ask Bot

## Overview

This workflow handles support questions about the Global Design System. It is fundamentally different from the build workflows — there is no design phase, no engineering build, and no package release. It exists purely to:

1. Retrieve accurate answers from GDS documentation
2. Synthesise those answers clearly, with source links
3. Escalate unanswered questions to the GDS team
4. Fill documentation gaps to prevent the same question from going unanswered in future

Use this workflow when:
- Someone has a usage question about a GDS component, token, pattern, or accessibility guidance
- Someone wants to know what component to use for a given use case
- Someone is unsure whether a GDS solution exists for their need
- Someone needs help understanding a GDS migration

Do not use this workflow for:
- Reporting a bug — use `gds:fix-bug`
- Requesting a new component or variant — use `gds:new-component` or `gds:new-variant`
- Requesting a new icon — use `gds:new-icon`

---

## Agent Pipeline

```
Intake Agent → Knowledge Agent → Release Agent
```

This is a three-agent pipeline. The Knowledge Agent is the core of this workflow — it performs the documentation search and answer synthesis. The Release Agent only updates documentation; it does not ship code or make announcements.

---

## Agent 1: Intake Agent

**Purpose:** Capture the question with enough context to search effectively, classify the topic area, and check whether a known answer already exists before performing a full search.

**Skills invoked (in order):**
1. `gds:request-intake`
2. `gds:duplicate-check`

**Instructions:**

Invoke `gds:request-intake` first. Capture the following from the person asking:

- **The question**: Exactly what are they trying to find out? Ask them to be as specific as possible.
- **Topic classification**: Which area of GDS does this question relate to?

  | Topic | Description |
  |-------|-------------|
  | `usage` | How to use a component: props, variants, composition patterns, when to use / not use |
  | `tokens` | Design tokens: colour, spacing, typography, radius — which to use, what they mean, how to apply them |
  | `components` | Component API, prop types, states, slots, events |
  | `patterns` | Composed patterns: layouts, forms, navigation, data display — how GDS components work together |
  | `accessibility` | ARIA requirements, keyboard behaviour, screen reader support, WCAG compliance |
  | `migration` | Upgrading between GDS versions, deprecated component paths, breaking changes |

- **Context**: What are they trying to build or achieve? Knowing the surrounding context often reveals a better answer than the literal question.
- **What they've already tried**: Have they checked the GDS Storybook or GDSM documentation? If yes, what did they find and why didn't it answer the question?
- **Product and team**: Which product and team is the question coming from? This helps tailor the answer to their tech stack.

Invoke `gds:duplicate-check` to search the knowledge base for an existing answer to this question:
- Search previous GDS bot interactions for the same or similar questions
- Search GDSM documentation pages for a direct answer
- Search the GDS Storybook for a story or usage example that answers the question
- Search `#global-design-system` Slack for recent discussions on the topic (if Slack search is available)

If an exact or very close answer is found at this stage, surface it immediately with source links. Do not continue to the Knowledge Agent if the answer is already clear and complete.

**Context output (passed to Knowledge Agent):**
```yaml
intake_context:
  question_id: string              # e.g. "Q-20260225-001"
  question_text: string            # verbatim question as stated
  topic: usage | tokens | components | patterns | accessibility | migration
  context_description: string      # what the person is building/achieving
  already_checked: string[]        # what they've already looked at
  requester:
    name: string
    team: string
    product: string
  duplicate_check:
    existing_answer_found: boolean
    existing_answer_source: string  # URL or "none"
    existing_answer_summary: string # brief summary or "none"
    answer_confidence: exact | partial | none
```

**Routing after intake:**

- If `duplicate_check.answer_confidence` is `exact`: Present the answer immediately with the source link. Ask if it resolves the question. If yes, skip to the Release Agent. If no, continue to the Knowledge Agent with context about why the existing answer was insufficient.
- If `duplicate_check.answer_confidence` is `partial` or `none`: Continue to the Knowledge Agent for a full documentation search.

---

## Agent 2: Knowledge Agent

**Purpose:** Search GDS documentation using available MCP tools, synthesise a complete answer, present it with source links, and escalate if the question cannot be answered from existing documentation.

**Skills invoked:** None — this agent queries documentation directly using MCP tools.

**Instructions:**

This is the core of the ask-bot workflow. Work through the following steps sequentially.

### Step 1: Classify the Search Strategy

Based on `intake_context.topic`, determine which documentation sources and MCP tools to search first:

| Topic | Primary tool | Secondary tool |
|-------|-------------|----------------|
| `components` | `get_component_docs` | `search_gds` |
| `tokens` | `get_design_token` | `search_gds` |
| `usage` | `get_component_docs` | `search_gds` |
| `patterns` | `search_gds` | `get_component_docs` |
| `accessibility` | `get_component_docs` (a11y section) | `search_gds` |
| `migration` | `search_gds` | `get_component_docs` |

### Step 2: Execute the Documentation Search

**For component questions — invoke `get_component_docs`:**
- Search for the specific component mentioned in the question
- If no specific component is named, use `search_gds` to find the most relevant component
- Extract: component overview, usage guidance, props/API table, states, accessibility notes, and code examples
- Note the source URL for citation

**For token questions — invoke `get_design_token`:**
- Retrieve the specific token if named (e.g. `Neptune`, `auditorium`, `hall`)
- If the person describes a need rather than a token name (e.g. "what spacing should I use between cards?"), use `search_gds` to find the appropriate token
- Extract: token name, value, category, usage guidance, and any related tokens
- Note the token reference URL for citation

**For broad or cross-cutting questions — invoke `search_gds`:**
- Search with the key terms from `intake_context.question_text`
- Try multiple search queries if the first returns insufficient results:
  1. Exact key phrases from the question
  2. Broader topic terms (e.g. "form validation pattern" if the question is about error messages in a form)
  3. Component or token names if they appear in the question
- For each result, assess relevance before including in the answer synthesis

**For accessibility questions:**
- Use `get_component_docs` to retrieve the accessibility section of the relevant component docs
- Cross-reference against WCAG 2.2 and the ARIA Authoring Practices Guide where relevant
- If the question is about a specific WCAG success criterion, note the criterion number in the answer

### Step 3: Synthesise the Answer

After completing the documentation search, synthesise a clear, direct answer:

**Answer structure:**

```
## Answer

[Direct, plain-language answer to the question in 1-3 sentences]

### Details

[Supporting detail, code examples, or configuration guidance as needed]

### Code Example

[If applicable: a minimal working code snippet showing the correct usage]

### Related Documentation

- [Source 1 title](URL)
- [Source 2 title](URL)
- [Source 3 title](URL)

### Related Components / Tokens

- [ComponentName or token-name] — [brief description of relevance]
```

**Quality requirements for the answer:**
- Cite every claim with a source URL from GDS documentation — do not state GDS behaviour from general knowledge without a citation
- If the answer involves code, include a working code snippet using the correct GDS import path: `import { ComponentName } from '@ticketmaster/global-design-system'`
- If multiple valid approaches exist, present them ranked by recommendation with a clear rationale for which to prefer
- If the correct answer is "GDS doesn't have a solution for this yet", state that clearly — do not guess or invent patterns
- Keep the answer focused on what was asked; do not include unrelated guidance

### Step 4: Present the Answer and Check Resolution

Present the synthesised answer to the person. Then explicitly ask:

```
Does this answer your question, or is there anything here that needs more clarification?
```

**If the question IS resolved:**
- Record the answer and sources as `answer_context`
- Proceed to the Release Agent to check whether the knowledge base needs updating

**If the question is NOT resolved:**

Escalate the question to the GDS team via Jira:

1. Invoke the Jira MCP tool `mcp__jira__jira_create_issue` to create a support ticket:

```yaml
project: GDS
issue_type: Support
summary: "[GDS Bot] {intake_context.question_text}"
description: |
  The GDS bot was unable to fully answer this question from the documentation.

  **Question:** {intake_context.question_text}
  **Topic:** {intake_context.topic}
  **Context:** {intake_context.context_description}
  **Requester:** {intake_context.requester.name} — {intake_context.requester.team}
  **Product:** {intake_context.requester.product}

  **Bot answer (partial):**
  {synthesised_answer}

  **Sources checked:**
  {list of sources searched}

  **Why this was escalated:**
  The available documentation did not contain a complete or definitive answer.
  The GDS team should either:
  (a) Provide the authoritative answer and update the documentation
  (b) Confirm this is a documentation gap and create the missing content

priority: Medium
labels:
  - gds-bot-escalation
  - {intake_context.topic}
```

2. Share the Jira ticket link with the requester along with a message:
```
I wasn't able to find a complete answer in the current documentation. I've raised this with the GDS team — ticket {JIRA-KEY}. They'll follow up directly. Typical response time is 1–2 business days.
```

3. Tag the created Jira ticket with `gds-bot-escalation` so the GDS team can triage it on their support board.

### Step 5: Collect Feedback

Whether the question was resolved or escalated, collect feedback:

```
Was this response helpful?
1. Yes, it answered my question completely
2. Partially helpful — here's what was missing: [free text]
3. Not helpful — the information was incorrect or irrelevant
```

Record the feedback in the answer context. Low-quality feedback signals (`Partially helpful` or `Not helpful`) should be flagged in the Release Agent so the relevant documentation is reviewed.

**Context output (passed to Release Agent):**
```yaml
answer_context:
  question_id: string
  search_executed: boolean
  sources_searched:
    - tool: get_component_docs | get_design_token | search_gds
      query: string
      result_summary: string
      url: string
  answer_synthesised: string      # full answer text
  answer_confidence: high | medium | low
  question_resolved: boolean
  escalated: boolean
  jira_ticket: string             # Jira key if escalated, or "none"
  feedback:
    rating: helpful | partial | not-helpful
    feedback_text: string         # free text, or "none"
  documentation_gap_identified: boolean
  documentation_gap_description: string  # what is missing or incomplete
```

---

## Agent 3: Release Agent

**Purpose:** Update the GDS knowledge base if this question revealed a documentation gap. No code is shipped. No announcements are made. This agent's sole job is knowledge base hygiene.

**Skills invoked:**
1. `gds:documentation` *(conditional — only if `answer_context.documentation_gap_identified` is true)*

**Instructions:**

Evaluate `answer_context.documentation_gap_identified`:

- If `false`: The knowledge base is complete for this question. The workflow is complete. No further action required.
- If `true`: A documentation gap was identified. Invoke `gds:documentation` to address it.

**When invoking `gds:documentation`, the task is one of the following, depending on the nature of the gap:**

**Case A: The answer exists in GDS but is hard to find**
- The information is in the docs but buried, poorly indexed, or not discoverable from the question's natural language
- Action: Add a search alias, improve section headings, or add a "Common questions" entry to the relevant component doc that links to the existing content
- Do not duplicate content — improve discoverability only

**Case B: The answer is in GDS docs but incomplete or outdated**
- The documentation exists but gives an incomplete answer, uses outdated API examples, or references deprecated patterns
- Action: Update the relevant section of the component or token documentation with the correct, complete answer
- Add a code example if one is missing

**Case C: The question reveals a genuine documentation gap**
- No documentation exists for the pattern, token, or component behaviour being asked about, even though GDS supports it
- Action: Write the missing documentation and add it to the relevant component page, patterns guide, or token reference
- If the question type recurs frequently, consider adding a "Frequently Asked Questions" section to the component doc

**Case D: The question was escalated (question_resolved: false)**
- The GDS team will answer the question via the Jira ticket
- Action: Once the Jira ticket is resolved, the answer from the GDS team should be added to the relevant documentation page
- The bot workflow does not wait for this — it flags the gap and moves on. The Jira ticket assignee is responsible for the documentation update.

**Documentation update requirements:**
- Update the existing component or pattern documentation page — do not create standalone FAQ documents
- All additions must follow GDS documentation standards (same style, voice, and structure as existing docs)
- If the gap is significant enough to warrant a new documentation section, create the section within the existing component page hierarchy
- Link back to the source question's Jira ticket (if escalated) in the documentation PR description for traceability

**Context output (workflow complete):**
```yaml
release_context:
  documentation_updated: boolean
  documentation_case: A | B | C | D | skipped
  updated_docs_url: string         # URL of the updated page, or "none"
  update_description: string       # What was added or changed
  jira_ticket_for_followup: string # Jira key if Case D, or "none"
  workflow_complete: boolean
```

---

## Full Context Flow Summary

```
Intake Agent
  └─ gds:request-intake  ──┐
  └─ gds:duplicate-check   ├──► intake_context
                           │
                    [ROUTING CHECK]
                    existing answer?
                           │
             EXACT ────────┼──► Present answer → confirm resolved → skip to Release Agent
                           │
             PARTIAL/NONE  │
                           ▼
Knowledge Agent            │
  └─ search_gds        ◄───┘
  └─ get_component_docs (if component question)
  └─ get_design_token   (if token question)
  └─ Synthesise answer
  └─ Present + check resolution
  └─ If NOT resolved: mcp__jira__jira_create_issue with gds-bot-escalation
  └─ Collect feedback
  └─────────────────────────────► answer_context
                           │
Release Agent              │
  └─ gds:documentation  ◄──┘   (conditional: if documentation_gap_identified)
  └─────────────────────────────► release_context (workflow complete)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Existing answer gate | After Intake Agent | If exact answer found in duplicate-check, present it immediately and skip to Release Agent if confirmed resolved |
| Escalation gate | After Knowledge Agent (step 4) | If `question_resolved: false`, create a Jira ticket before proceeding to Release Agent |
| Documentation gate | In Release Agent | Invoke `gds:documentation` only if `documentation_gap_identified: true` |

---

## What This Workflow Does NOT Do

It is important to understand the boundaries of the ask-bot workflow:

- It does **not** make engineering changes to GDS components
- It does **not** ship new code, tokens, or assets
- It does **not** create pull requests
- It does **not** announce releases
- It does **not** make architectural decisions about GDS — those belong in the appropriate build workflow
- It does **not** invent answers — if the documentation does not contain the answer, it escalates

The ask-bot is a read-and-retrieve agent. Its job is to surface existing knowledge quickly and accurately, and to surface gaps so the GDS team can fill them.

---

## Error Handling

**MCP tools unavailable:** If the `gds-docs` MCP server is unavailable, fall back to searching the GDSM/ directory directly using file system tools. Parse component frontmatter and documentation pages manually. Note in the answer that the search was performed without the MCP server.

**Question is too vague to search:** If the question cannot be searched because it lacks sufficient specificity, return to the requester with targeted clarifying questions before executing any search. Do not guess at search terms for a vague question.

**Search returns no results:** If all search strategies return no relevant results, state this clearly. Do not fabricate an answer. Immediately proceed to the escalation path in Step 4.

**Question is actually a bug report:** If the "question" is actually a report that something is not working correctly, redirect to `gds:fix-bug`. Explain the distinction clearly: if the component is behaving differently from its documented specification, that is a bug, not a question.

**Question is actually a feature request:** If the question reveals that a GDS component or pattern does not exist yet, redirect to the appropriate build workflow (`gds:new-component`, `gds:new-variant`, etc.). Note that the question itself is useful signal for the intake of that workflow.
