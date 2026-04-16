---
name: gds:dashboard
description: Read-only status workflow for tracking the progress of a GDS component through the design system pipeline. Handled by a standalone Dashboard Agent that queries component state, version history, consumer teams, open issues, and upcoming changes — then presents a formatted status report. No design, build, or release steps are involved. This workflow is purely informational.
triggers:
  - "How can I track my component?"
  - "what's the status of a component"
  - "where is my component in the pipeline"
  - "is my component in GDS yet"
  - "when will my component be ready"
  - "show me the GDS pipeline status"
  - "track a GDS request"
  - "check component progress"
  - gds:dashboard
---

# Workflow: Dashboard

## Overview

This workflow answers a single class of question: where is a component (or component request) in the GDS pipeline right now, and what is its history? It is the only GDS workflow that uses a single standalone agent with no pipeline. There are no upstream or downstream agents, no shared skills to invoke, and no output that feeds into another workflow. When this workflow completes, the result is a formatted status report presented directly to the requester.

Use this workflow when:
- A product team wants to know whether a component they requested has been started
- A consuming team wants to check whether a component is ready to adopt
- A GDS team member wants a quick status overview of a component's pipeline position
- Someone wants to understand the version history or recent changes to a component
- Someone wants to know which other teams are using a component

Do not use this workflow for:
- Reporting a bug — use `gds:fix-bug`
- Requesting a new component or variant — use `gds:new-component` or `gds:new-variant`
- Asking a usage or implementation question — use `gds:ask-bot`
- Requesting a content change — use `gds:content-change`

---

## Agent Pipeline

```
Dashboard Agent (standalone — no pipeline)
```

This workflow does not chain agents. The Dashboard Agent handles all steps from intake through output directly. No shared skills are invoked.

---

## Dashboard Agent (Standalone)

**Purpose:** Identify the component the user wants to track, locate its current position in the GDS pipeline, retrieve its full status profile, and present a formatted status report.

**Skills invoked:** None — this is a read-only information retrieval agent. It queries GDS data sources directly and does not invoke any shared GDS skills.

**Instructions:**

Work through the following steps sequentially. Each step builds on the previous. Do not present the report until all steps are complete.

---

### Step 1: Identify the Component

Determine exactly which component the user is asking about.

If the user has provided a specific component name, proceed directly to Step 2 using that name.

If the component name is ambiguous or missing, ask a clarifying question before proceeding:

```
Which component would you like to track? If you know the GDS component name (e.g. Button, Modal, Badge),
use that. If you only know what you're trying to build, describe it briefly and I'll identify the right component.
```

Accept any of the following as a valid component identifier:
- Official GDS component name (e.g. `Button`, `DatePicker`, `Tooltip`)
- A working name or product-specific name (e.g. "our tag component" — map to `Badge` if applicable)
- A Jira ticket number (e.g. `GDS-1042`) — look up the component name from the ticket
- A description of the component's purpose — infer the component name from the description

Record the resolved component name before proceeding.

---

### Step 2: Locate the Component in the GDS Pipeline

Determine whether the component exists in GDS, is being actively worked on, or has only been requested.

Check the following sources in order:

**2a. Check the GDS component catalogue (GDSM/ directory)**

Search for a component documentation page matching the resolved component name:
- If a published documentation page exists at `GDSM/components/{ComponentName}/`, the component has been released or is near release
- Check the page's frontmatter for version, release date, and deprecation status
- Note the documentation URL for the status report

**2b. Check the GDS Jira backlog**

Search Jira for issues related to this component using the MCP Jira tools:

```yaml
search: project = GDS AND (summary ~ "{component_name}" OR text ~ "{component_name}")
        AND issuetype in (Story, Task, Bug, Epic)
order by: updated DESC
```

For each result found, check:
- Is there an active sprint issue (In Progress, In Review)?
- Is there a backlog issue (To Do, Open)?
- Is there a released or closed issue with a version number?

**2c. Check active GDS engineering work**

Search the GDS codebase for the component:
- Look for `src/components/{ComponentName}/` in the repository
- If the directory exists and has recent commits, the component is at least In Build
- Check git history for the last commit date: `git log --oneline -5 src/components/{ComponentName}/`

**2d. Determine pipeline position**

Based on the evidence gathered in 2a–2c, classify the component's current pipeline status using this decision table:

| Evidence | Pipeline Status |
|----------|----------------|
| GDSM docs published, no deprecation flag | Released |
| GDSM docs published, deprecated flag present | Deprecated |
| Component directory exists, Jira ticket In Review or governance stage | In Review |
| Component directory exists, QA testing active in Jira | In QA |
| Component directory exists, engineering Jira ticket In Progress | In Build |
| No component directory, design Jira ticket In Progress | In Design |
| Jira ticket exists but not started (To Do or Backlog) | Backlog |
| No Jira ticket, no component directory, no docs | Not Found |

If the status is **Not Found**, present the following response and end the workflow:

```
I couldn't find a component matching "{component_name}" in the GDS catalogue, the active backlog,
or the engineering repository.

This could mean:
- The component hasn't been requested yet — use gds:new-component to start the process
- It exists under a different name — try searching with a different term
- It's a very recent request that hasn't been logged in Jira yet

If you believe this component should exist, I can help you raise the request.
```

---

### Step 3: Retrieve the Full Status Profile

Once the pipeline position is confirmed, retrieve detailed information for each of the following areas. Collect all available data before composing the report — do not report partial data.

**3a. Version history**

If the component is Released or Deprecated:
- Retrieve the full version history from the component's GDSM documentation page (CHANGELOG section)
- List each version, its release date, and the type of change (Added, Updated, Fixed, Deprecated)
- Identify the current stable version
- Note whether a newer version is in progress

**3b. Active Jira work**

Retrieve all open Jira issues associated with this component. For each, capture:
- Issue key (e.g. `GDS-1042`)
- Summary
- Issue type (Bug, Story, Task, Epic)
- Status (In Progress, In Review, Blocked, etc.)
- Assignee
- Sprint, if applicable
- Priority
- Link to the Jira issue

Group the issues by type: active work, open bugs, upcoming planned changes.

**3c. Consumer teams**

If the component is Released or In Build:
- Search the GDS documentation page for a "Consumer Teams" or "Used by" section
- Search the Jira issue history for teams that have commented, been notified, or flagged interest
- Check the intake record (original request brief) for the requesting team and any other teams that expressed interest during intake

Record each consumer team name and the product surface where they use the component.

**3d. Upcoming planned changes**

Search Jira for future-sprint issues related to this component:
- Issues with status To Do that are linked to an upcoming sprint
- Issues with labels such as `enhancement`, `variant`, `breaking-change`, or `deprecation`
- Any roadmap items or milestones linked to the component

**3e. Open issues and known bugs**

Search Jira for open bug reports and issues:
- Filter by: project = GDS, issue type = Bug, component = {ComponentName}, status != Done
- For each open bug, capture: issue key, summary, severity (P1–P4), status, and whether a fix is in progress

**3f. Figma and Storybook links**

If the component is Released, In Build, or In Design:
- Check the GDSM documentation page for a Figma link
- Check the GDSM documentation page for a Storybook link
- If not in docs, check the Jira issue for Figma links attached to the design task

---

### Step 4: Compose the Status Report

Assemble all retrieved data into a structured status report. The report uses a consistent format regardless of which pipeline stage the component is in. Sections for which no data is available should display "None found" rather than being omitted — the presence of a section with "None found" is itself informative.

**Report format:**

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GDS Component Status: {ComponentName}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PIPELINE STATUS
───────────────
Current stage:    {Backlog | In Design | In Build | In QA | In Review | Released | Deprecated}
Last updated:     {Date of most recent Jira update or git commit}

{If Released or Deprecated}
Current version:  {semver — e.g. 3.2.0}
Release date:     {Date}

{If Deprecated}
Deprecation note: {Reason for deprecation and replacement component if applicable}
Removal version:  {Version in which this component will be removed}
Migration guide:  {URL}

{If In Build, In QA, or In Review}
Active Jira task: {JIRA-KEY} — {summary} ({status})
Assignee:         {Name or "Unassigned"}
Target sprint:    {Sprint name or "Not yet assigned"}

{If In Design}
Active Jira task: {JIRA-KEY} — {summary} ({status})
Assignee:         {Name or "Unassigned"}
Target sprint:    {Sprint name or "Not yet assigned"}

{If Backlog}
Jira ticket:      {JIRA-KEY} — {summary} (Backlog)
Requested by:     {Team name}
Priority:         {P1 | P2 | P3 | P4}


VERSION HISTORY
───────────────
{If Released or Deprecated — list most recent 5 entries}
{version} — {date} — {change type}: {description}
{version} — {date} — {change type}: {description}
...

{If not yet released}
No versions released yet.


CONSUMER TEAMS
───────────────
{List each team and product surface, one per line}
{TeamName} — {ProductSurface}
{TeamName} — {ProductSurface}
...
{If none found: "No consumer teams identified yet."}


OPEN ISSUES AND BUGS
─────────────────────
{List each open issue}
{JIRA-KEY} [{Priority}] {Summary} — {Status}
...
{If none: "No open issues."}


UPCOMING CHANGES
────────────────
{List each planned future issue}
{JIRA-KEY} {Summary} — {Sprint or "Future backlog"}
...
{If none: "No upcoming changes planned."}


RESOURCES
─────────────
Documentation:  {GDSM URL or "Not yet published"}
Storybook:      {Storybook URL or "Not yet published"}
Figma:          {Figma URL or "Not yet available"}
Jira:           {Jira epic or primary issue URL or "None"}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### Step 5: Present the Report and Offer Follow-Up

Present the completed status report. Then offer one follow-up prompt to guide the user toward the next most useful action based on the pipeline status:

**If Released:**
```
The {ComponentName} component is live and ready to use.
For usage guidance, ask gds:ask-bot.
```

**If Deprecated:**
```
This component is deprecated. For migration guidance to the replacement, ask gds:ask-bot.
```

**If In Build, In QA, or In Review:**
```
The {ComponentName} component is actively being built. You can follow progress in Jira: {JIRA-KEY}.
If you have a blocking dependency on this component, add a comment on the Jira ticket to flag priority.
```

**If In Design:**
```
The {ComponentName} component is in the design phase. Engineering has not started yet.
If you have requirements or feedback on the design, now is the best time to share them — reach out to the assignee.
```

**If Backlog:**
```
The {ComponentName} component is in the backlog but hasn't been started yet.
If this is blocking your team, raise the urgency in the Jira ticket: {JIRA-KEY}.
```

---

## Full Context Flow Summary

```
User Request
  └─ Dashboard Agent ──┐
                       │
          [Step 1]     │
          Identify component ◄─── User input (name, description, or Jira key)
                       │
          [Step 2]     │
          Locate in pipeline ◄─── GDSM/ directory + Jira search + git history
                       │
                 component found?
                       │
             NO ───────┴──► "Not Found" response → workflow ends
                       │
             YES       │
                       ▼
          [Step 3]
          Retrieve full status profile
            └─ 3a: Version history      ◄── GDSM/ changelog
            └─ 3b: Active Jira work     ◄── mcp__jira search
            └─ 3c: Consumer teams       ◄── GDSM/ docs + Jira history
            └─ 3d: Upcoming changes     ◄── Jira future-sprint issues
            └─ 3e: Open bugs            ◄── Jira bug filter
            └─ 3f: Figma/Storybook links ◄── GDSM/ docs + Jira attachments
                       │
          [Step 4]     │
          Compose status report
                       │
          [Step 5]     │
          Present report + follow-up prompt ──► User
                       │
          Workflow complete (no handoff — standalone agent)
```

---

## Decision Gates

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Component identification | After Step 1 | Component name must be resolved before searching. If ambiguous, ask a clarifying question. Do not search without a resolved name. |
| Component found | After Step 2 | If pipeline status is Not Found, present the "Not Found" response and end the workflow. Do not proceed to Step 3. |
| Data completeness | Before Step 4 | All six status profile areas (Steps 3a–3f) must be checked before composing the report. Present "None found" for any area with no data rather than skipping the section. |

---

## What This Workflow Does NOT Do

The Dashboard workflow is strictly read-only. It is important to understand its boundaries:

- It does **not** create or update Jira tickets
- It does **not** modify any GDS documentation
- It does **not** make engineering changes
- It does **not** ship code or assets
- It does **not** make priority decisions or move items in the backlog
- It does **not** contact or notify any teams
- It does **not** make promises about delivery dates — it reports what is currently scheduled, not what will definitely happen

If the user wants to take action based on what they see in the report, they should use the appropriate workflow (`gds:fix-bug`, `gds:new-component`, `gds:ask-bot`, etc.) or raise a Jira comment directly.

---

## Error Handling

**Jira MCP tools unavailable:** If the Jira MCP tools are unavailable, note this in the report under "Open Issues and Bugs" and "Upcoming Changes" as "Jira unavailable — could not retrieve live issue data". Fall back to GDSM documentation and git history for all information that can be retrieved. Present the partial report with a clear note that Jira data is missing.

**Component exists in multiple locations under different names:** If the component search returns multiple candidates (e.g. "Tag" and "Badge" are both candidates for a "tag component" query), list all candidates and ask the user to confirm which one they mean before presenting a full report. Do not guess.

**Component is in progress with no assigned Jira ticket:** If git history shows active work on the component but no active Jira ticket can be found, report the pipeline status as "In Build — no active Jira ticket found". Flag this as a tracking gap so the GDS team is aware.

**GDSM documentation missing for a released component:** If the component exists in the codebase and has a release version but has no GDSM documentation page, report the status as "Released — documentation not yet published" and flag the documentation gap for the GDS team.
