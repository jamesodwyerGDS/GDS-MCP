---
name: gds:duplicate-check
description: >
  Validates a GDS request against existing components, variants, patterns,
  and icons in the design system. Searches the GDSM documentation directory,
  the gds-docs MCP server, and the Figma component library before concluding
  whether the request is a duplicate, can be met by extending an existing
  component, or is genuinely new work. Produces a Duplicate Check Report.
---

# GDS Duplicate Check

Before any design or engineering work begins on a new request, verify that
the design system does not already solve the stated need — either through an
existing component, a configurable variant, or a documented pattern.

This skill produces a **Duplicate Check Report** classifying the request as
one of three outcomes:

- `exact-duplicate` — The need is already fully met; no new work required.
- `similar-exists` — A related component or pattern exists and can be
  extended to meet the need.
- `no-match` — No existing solution found; proceed as new work.

---

## When to Use

Invoke this skill after `gds:request-intake` (and optionally after
`gds:triage`) for these workflows:

| Workflow | ID |
|----------|----|
| New Variant | W2 |
| Add to GDS | W3 |
| GDS Bot (ask-bot) | W5 |
| New Icon | W7 |

For `new-component` (W1), duplicate-check is also recommended before design
begins even though it is not a primary workflow step — it prevents duplicating
patterns that already exist under a different name.

---

## Prerequisites

A completed Request Brief from `gds:request-intake` must be available with
`status: "intake-complete"`. Extract the following before searching:

```
request_type
use_case
requirements
artefacts.figma_link
```

The component or icon name to search for must be known or reasonably inferred
from the use case.

---

## Step-by-Step Workflow

### Step 1: Derive Search Terms

From the Request Brief, derive a set of search terms to use across all
search surfaces.

**Derive:**

1. **Primary term** — The component or icon name stated in the request.
   Normalise to lowercase kebab-case (e.g. "Date Picker" → `date-picker`).

2. **Synonyms and aliases** — Consider common alternative names for the
   same concept. Examples:
   - "Dropdown" → also search: `select`, `combobox`, `listbox`, `menu`
   - "Modal" → also search: `dialog`, `overlay`, `sheet`, `drawer`
   - "Toast" → also search: `notification`, `snackbar`, `alert`
   - "Chip" → also search: `tag`, `badge`, `pill`, `token`
   - "Spinner" → also search: `loader`, `loading-indicator`, `skeleton`

3. **Functional description terms** — Extract two or three key nouns or
   verbs from the `use_case` field that describe what the component does
   (e.g. for "a way to select a date range", extract: `date`, `range`,
   `select`, `picker`).

4. **Icon-specific terms** (for `new-icon` requests) — Extract the concept,
   action, and category:
   - Concept: what it represents (e.g. `calendar`, `settings`, `favourite`)
   - Action: what it triggers (e.g. `open`, `close`, `filter`, `share`)
   - Category: UI context (e.g. `navigation`, `action`, `status`, `media`)

Record as `search_terms: [primary, synonyms..., functional_terms...]`.

---

### Step 2: Search the GDSM Documentation Directory

Search the local documentation in the `GDSM/` directory for matching
components and patterns.

**2a. Search component documentation:**

Use the Glob and Grep tools to search across component markdown files:

```
Search paths:
  GDSM/components/atoms/*.md
  GDSM/components/molecules/*.md
  GDSM/components/organisms/*.md
  GDSM/patterns/*.md
```

For each search term:
1. Match against the filename (kebab-case, case-insensitive).
2. Match against the YAML frontmatter fields: `name`, `tags`, `keywords`,
   `description`.
3. Match against the `## Related Components` section content.

**2b. Parse frontmatter for match quality:**

For each matched file, read and parse the YAML frontmatter:

```yaml
name:              # Component name
description:       # Component description
category:          # atoms | molecules | organisms | foundations | patterns
status:            # draft | beta | stable | deprecated
tags:              # Array of tags
keywords:          # Array of keywords
relatedComponents: # Array of related component names
```

Also read the component's variants table to understand what configurations
already exist.

**2c. Record matches:**

For each match, record:
```
file_path: "{absolute path to the .md file}"
component_name: "{name from frontmatter}"
category: "{atoms | molecules | organisms | patterns}"
status: "{draft | beta | stable | deprecated}"
match_reason: "{which field matched and which search term}"
match_confidence: "{high | medium | low}"
```

Match confidence:
- `high` — Exact name or filename match
- `medium` — Tag, keyword, or synonym match
- `low` — Partial match in description or body text

---

### Step 3: Query the GDS Docs MCP Server

Use the `gds-docs` MCP server tools to query the documented component
library. This may surface components documented via the MCP server that
are not yet reflected in local files.

**3a. Search for the component:**
```
mcp__gds-docs__search_gds(query: "{primary_search_term}")
```

Run this call for the primary term and up to two synonym terms.

**3b. Get component details for any matches:**
```
mcp__gds-docs__get_component_docs(component: "{matched_component_name}")
```

Read the returned documentation and check:
- Does the component's `Variants` section cover the requested variant?
- Does the component's `Properties` or API section have a prop that could
  achieve the requested behaviour through configuration?
- Does the component's `States` section cover the requested state?

**3c. Check design tokens:**
```
mcp__gds-docs__get_design_token(token: "{token_name}")
```

For token or theming-related requests, verify whether the requested visual
treatment already exists as a token rather than requiring a new component.

Record all MCP results in `mcp_results`.

---

### Step 4: Check the Figma Component Library

Use the Figma MCP tools to check the Figma design library for existing
components and variants.

**4a. If a Figma link was provided in the Request Brief:**

Retrieve the node data from the provided Figma file and node ID:
```
mcp__figma-console__figma_get_component(component_id: "{node_id}")
```

Check whether the referenced Figma frame or component already exists in
the published GDS Figma component library (look for the
`@ticketmaster/gds` library file reference in the component's source).

**4b. Search the Figma component library:**
```
mcp__figma-console__figma_search_components(query: "{primary_search_term}")
```

Run this for the primary term and the first synonym. For each result:
- Check the component name, description, and variant properties.
- Note the Figma node ID and file key.
- Check whether the component's variant properties already cover the
  requested configuration.

**4c. For icon requests specifically:**

Search the icon set in Figma:
```
mcp__figma-console__figma_search_components(query: "icon/{concept_term}")
mcp__figma-console__figma_search_components(query: "{icon_name}")
```

Check the GDS icon library page for the closest existing icon. Note whether:
- An exact match exists under a different name.
- A very similar icon exists (same concept, slight visual variation).
- The icon set includes a generic version of the concept.

Record all Figma results in `figma_results`.

---

### Step 5: Compare Against Existing Component APIs

For `new-variant` and `add-to-gds` requests, perform a deeper analysis to
determine whether the need can be met through existing component configuration.

**For each high-confidence match found in Steps 2–4:**

1. Read the component's full documentation to identify all existing props,
   variants, and states.

2. Map each requirement from the Request Brief to the component's existing API:

   ```
   Requirement: "{requirement from request brief}"
   Can be met by: "{existing prop or variant, or 'no'}"
   How: "{brief explanation or 'n/a'}"
   ```

3. Calculate coverage:
   - `full` — All requirements can be met with existing API
   - `partial` — Some requirements can be met; others need new props or variants
   - `none` — Requirements cannot be met with the existing component

4. If coverage is `full`, the outcome is `exact-duplicate`.
   If coverage is `partial`, the outcome is `similar-exists`.

---

### Step 6: Search for Prior Requests

Check the Jira project for previous tickets that describe the same or a
similar need, including closed and rejected tickets.

```
mcp__jira__jira_search(
  jql: 'project = GDS AND text ~ "{primary_search_term}"'
)
```

Also search with synonyms if the primary term returns no results.

For each result, note:
- Ticket key and summary
- Status (Open / In Progress / Done / Won't Do / Duplicate)
- Resolution (if closed): what decision was made?
- Any comments indicating why a previous request was rejected or deferred

Record as `prior_requests`. This prevents re-litigating previously resolved
decisions.

---

### Step 7: Assess Outcome

Based on all evidence gathered, classify the outcome using these decision rules:

**`exact-duplicate`** — Apply when ALL of the following are true:
- A matching component or icon is found in the GDSM docs or Figma library
- The component's existing variants/props provide `full` coverage of the
  stated requirements
- The component's status is `stable` or `beta` (not `deprecated`)
- No meaningful visual or behavioural distinction from what exists

**`similar-exists`** — Apply when ANY of the following are true:
- A matching component is found but coverage is `partial`
- The need can be met by adding a new prop, variant flag, or token to an
  existing component
- An existing pattern addresses the use case but needs minor adaptation
- A prior Jira ticket was closed as "Won't Do" but circumstances have changed

**`no-match`** — Apply when ALL of the following are true:
- No matching component is found in GDSM docs, MCP server, or Figma library
- No synonym search returns a plausible match
- No prior Jira ticket describes the same need
- The functional description terms do not overlap with any documented component

**Tie-breaking rule:** When the evidence is borderline between
`exact-duplicate` and `similar-exists`, default to `similar-exists`. It is
safer to investigate further than to dismiss a potentially legitimate need.

---

### Step 8: Produce the Duplicate Check Report

Compile all findings into the structured report.

---

## Output

```yaml
duplicate_check_report:
  id: DCR-{YYYYMMDD}-{sequential-number or short-uuid}
  checked_at: "{ISO 8601 datetime}"
  checked_by: "gds:duplicate-check"
  request_brief_id: "{id from the ingested Request Brief}"

  search_terms:
    primary: "{main search term}"
    synonyms:
      - "{synonym 1}"
      - "{synonym 2}"
    functional_terms:
      - "{term 1}"
      - "{term 2}"

  gdsm_results:
    - file_path: "{absolute path}"
      component_name: "{name}"
      category: "{atoms | molecules | organisms | patterns}"
      status: "{draft | beta | stable | deprecated}"
      match_reason: "{field and search term}"
      match_confidence: "{high | medium | low}"
      variant_coverage: "{full | partial | none | not-assessed}"
      requirement_mapping:
        - requirement: "{requirement text}"
          can_be_met_by: "{prop/variant or 'no'}"
          how: "{explanation or 'n/a'}"

  mcp_results:
    - component_name: "{name from MCP}"
      match_confidence: "{high | medium | low}"
      documentation_link: "{URL or 'none'}"
      variant_coverage: "{full | partial | none | not-assessed}"

  figma_results:
    - component_name: "{name from Figma}"
      figma_node_id: "{node ID}"
      figma_file_key: "{file key}"
      figma_url: "{direct link to component in Figma}"
      match_confidence: "{high | medium | low}"
      variant_coverage: "{full | partial | none | not-assessed}"

  prior_requests:
    - jira_key: "{e.g. GDS-1234}"
      summary: "{ticket title}"
      status: "{Open | Done | Won't Do | Duplicate}"
      resolution: "{resolution text or 'none'}"
      relevance: "{brief note on how this relates to the current request}"

  outcome:
    classification: "{exact-duplicate | similar-exists | no-match}"
    confidence: "{high | medium | low}"
    summary: >
      {Two to four sentence explanation of the outcome. Include names and
      links to any matching components found. State clearly why this
      classification was chosen.}
    matching_components:
      - name: "{component name}"
        location: "{file path or Figma URL}"
        relationship: "{exact-match | extension-candidate | deprecated-predecessor}"
    extension_recommendation: >
      {If outcome is 'similar-exists': describe what changes to the existing
      component would satisfy the request — e.g. 'Add a size="compact" prop
      to Button and update the Figma component with a new Compact variant.'
      If outcome is 'exact-duplicate' or 'no-match': 'n/a'}

  recommended_action:
    action: "{close-as-duplicate | extend-existing | proceed-as-new}"
    rationale: "{one sentence}"
    links:
      - "{URL to matching component docs or Figma, or empty list}"

  status: "duplicate-check-complete"
```

After producing the report, state clearly:

**If `exact-duplicate`:**
```
Duplicate Check {id} complete.
Outcome: EXACT DUPLICATE
"{component_name}" already exists and fully covers this request.
Link: {location}
Recommended action: Close this request as a duplicate and point the
requester to the existing component.
```

**If `similar-exists`:**
```
Duplicate Check {id} complete.
Outcome: SIMILAR EXISTS — CAN EXTEND
"{component_name}" partially covers this request.
Recommended action: {extension_recommendation}
Link: {location}
```

**If `no-match`:**
```
Duplicate Check {id} complete.
Outcome: NO MATCH — PROCEED AS NEW
No existing component or pattern was found that covers this request.
This is confirmed new work. Proceeding to the relevant workflow.
```

---

## Error Handling

**gds-docs MCP server is unavailable:**
Log `mcp_results: [{error: "gds-docs server unavailable"}]` and continue
with GDSM directory search and Figma search. Do not block the check.

**Figma MCP is unavailable or returns no results:**
Log `figma_results: [{error: "Figma search unavailable"}]` and continue
with GDSM and MCP server results. Note in the report that Figma was not
checked and a manual Figma review is recommended.

**GDSM directory is empty or inaccessible:**
Flag `gdsm_results: [{error: "GDSM directory empty or inaccessible"}]`.
This likely means the documentation has not been generated yet. Recommend
running the `/figma-to-markdown` skill to populate the GDSM directory
before proceeding.

**Component name is highly ambiguous:**
(e.g. "card" matches dozens of components) — Return all matches with their
confidence scores and ask the requester to confirm which existing component
is most similar to what they need before finalising the classification.

**Deprecated component found as only match:**
Do not classify as `exact-duplicate`. Treat a deprecated component as
`similar-exists` with a note that the deprecated component should not be
extended — new work should build a replacement.

---

## Quality Checks Before Finalising

- [ ] At least one search was performed against GDSM docs, MCP server, and Figma
- [ ] `outcome.classification` is one of the three valid values
- [ ] `outcome.confidence` is explicitly stated
- [ ] If classification is `exact-duplicate`, at least one `high` confidence match exists
- [ ] If classification is `similar-exists`, `extension_recommendation` is populated
- [ ] `recommended_action.action` aligns with the outcome classification
- [ ] All matching components include a `location` link
- [ ] `prior_requests` section is present (even if empty)
- [ ] `status` is `"duplicate-check-complete"`
