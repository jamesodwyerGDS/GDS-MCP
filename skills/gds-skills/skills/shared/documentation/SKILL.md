---
name: gds:documentation
description: >
  Creates and updates GDS component documentation. Handles new component docs,
  updates to existing docs, CHANGELOG.md entries, guidelines updates, and knowledge
  base Q&A additions. Triggers when any of W1, W2, W3, W4, W5, or W7 workflows
  require documentation output.
triggers:
  - "document new component"
  - "update component documentation"
  - "add to knowledge base"
  - "update changelog"
  - "document new variant"
  - "document new icon"
  - "document bug fix"
used_by:
  - W1  # New component workflow
  - W2  # New variant workflow
  - W3  # Add to GDS workflow
  - W4  # Bug fix workflow
  - W5  # GDS bot / knowledge base workflow
  - W7  # New icon workflow
---

# gds:documentation

Create and update GDS documentation, CHANGELOG.md entries, and guidelines. This skill
is shared across six workflows and handles both creating net-new documentation and
incrementally updating existing documentation.

---

## Context

Documentation lives in the `GDSM/` directory as markdown files with YAML frontmatter.
The required frontmatter fields are:

```yaml
name:           # Display name of the component
description:    # One-sentence description
category:       # atoms | molecules | organisms | foundations | patterns
status:         # draft | beta | stable | deprecated
version:        # Semver string e.g. "1.0.0"
updated:        # ISO date string e.g. "2026-02-25"
tags: []
keywords: []
dependencies: []
relatedComponents: []
tokens:
  colours: []
  spacing: []
  typography: []
  elevation: []
  breakpoints: []
tailwind: {}
cssVariables: []
accessibility:
  wcagLevel: "AA"   # AA | AAA
  keyboardNavigable: true
  ariaRoles: []
figmaNodeId: null
figmaFileKey: null
```

The `CHANGELOG.md` uses date-section headers and a table with columns:
`Change | Type | JIRA | Figma | Storybook`

Type indicators:
- `🟢 Added` — new addition
- `🟡 Updated` — modification or bug fix
- `🔴 Deprecated` — removal

---

## Inputs Expected from Calling Workflow

The calling workflow MUST supply the following context before invoking this skill:

| Field | Required | Description |
|-------|----------|-------------|
| `component_name` | Yes | PascalCase component name e.g. `Button` |
| `operation` | Yes | `new` \| `update` \| `knowledge_base` |
| `change_description` | Yes | Human-readable summary of what changed |
| `change_type` | Yes | `added` \| `updated` \| `deprecated` |
| `jira_ticket` | No | Jira ticket URL or `NA` |
| `figma_node_id` | No | Figma node ID |
| `figma_file_key` | No | Figma file key |
| `storybook_url` | No | Full Storybook URL or `NA` |
| `affected_sections` | No | For updates — list of sections that changed |
| `token_changes` | No | Whether design tokens changed (`true`/`false`) |
| `qa_pair` | No | For W5 only — `{ question: string, answer: string }` |

---

## Step-by-Step Workflow

### Step 1: Determine Operation Type

Read the `operation` field from the calling workflow context.

- `new` → proceed to **Step 2a: Create New Documentation**
- `update` → proceed to **Step 2b: Update Existing Documentation**
- `knowledge_base` → proceed to **Step 2c: Add Knowledge Base Q&A**

---

### Step 2a: Create New Documentation

Used by: W1 (new component), W3 (add to GDS), W7 (new icon)

#### 2a-1: Determine the file path

Convert `component_name` to kebab-case for the filename.

```
GDSM/components/{category}/{kebab-case-name}.md
```

For icons, the path is:
```
GDSM/components/atoms/{kebab-case-name}-icon.md
```

Check whether a file already exists at this path. If it does, switch to the **update**
operation instead of creating a new file.

#### 2a-2: Read the component template

Read `/Users/james.odwyer/gds-documents/templates/component.md` to obtain the canonical
14-section structure:

1. Overview
2. Variants
3. States
4. Properties
5. Styling
6. Accessibility
7. Do's and Don'ts
8. CSS Custom Properties
9. Tailwind Configuration
10. Figma Variables
11. Related Components
12. Changelog
13. Interactive Examples
14. Migration Guide (only present when the component replaces a previous pattern)

#### 2a-3: Gather component information

Use the gds-docs MCP server and any Figma data available from the calling workflow
to populate every section of the template. For each section:

**Overview**
- Write a 2–4 sentence description of the component's purpose
- List 3–5 "When to use" bullet points
- List 2–3 "When not to use" bullet points
- Reference any existing Storybook MDX files in `gds/src/components/{ComponentName}/__stories__/` for accurate descriptions

**Variants**
- Create a markdown table: `| Variant | Description |`
- Include every visual variant from Figma or Storybook

**States**
- Create a markdown table: `| State | Description |`
- Always include: Default, Hover, Pressed/Active, Disabled, Focus
- Add component-specific states as needed (e.g., Loading, Error, Selected)

**Properties**
- Create a markdown table: `| Property | Type | Values | Default |`
- List every prop/design property with its accepted values and default

**Styling**
- Typography sub-table: Font, Size, Weight, Line Height, Letter Spacing
- Spacing sub-table: Area, Token name, Value in px/rem
- Colours sub-table: State, Token name, Hex value
- Border Radius value
- Elevation level if applicable

**Accessibility**
- WCAG Success Criteria referenced (with links)
- Keyboard navigation description
- Screen reader behaviour
- Focus indicator details
- Colour contrast compliance note

**Do's and Don'ts**
- At least 3 Do bullets
- At least 3 Don't bullets

**CSS Custom Properties**
- CSS block with `:root { }` wrapper
- One variable per design token

**Tailwind Configuration**
- `tailwind.config.js` `theme.extend` block
- Include color, spacing, and typography keys

**Figma Variables**
- Table: `| Variable | Type | Value |`

**Related Components**
- Bullet list of linked component names with relationship description

**Changelog**
- Initial entry: `| 1.0.0 | {today's date} | Initial release |`

**Interactive Examples**
- Link to the primary Storybook story for this component
- Format: `[View in Storybook]({storybook_url})` — use `storybook_url` from inputs if supplied
- If `storybook_url` is not available, use a best-guess path:
  `https://global-design-system.git.tmaws.io/gds/?path=/docs/components-{kebab-name}--docs`
- Include a note that examples are interactive and require JavaScript
- List the key stories available (Default, Variants, States, Accessibility) if known from existing MDX files

**Migration Guide** (conditional — omit this section if `operation` is not replacing an existing pattern)
- Only include when the calling workflow explicitly passes `migration_required: true` or the change description mentions deprecating or replacing another component
- If included, write:
  - A one-sentence explanation of what is being replaced and why
  - A step-by-step numbered migration list with before/after code examples where possible
  - A reference to the deprecated component's documentation

#### 2a-4: Assemble the YAML frontmatter

Populate all required frontmatter fields. Validate that:
- `status` is one of: `draft`, `beta`, `stable`, `deprecated`
- `version` is a valid semver string
- `updated` is today's date in `YYYY-MM-DD` format
- `accessibility.wcagLevel` is `AA` or `AAA`
- `figmaNodeId` and `figmaFileKey` are populated if available

Set `status` based on calling workflow:
- W1 new component: `beta` (new components enter beta per the GDS lifecycle)
- W3 add to GDS: `beta`
- W7 new icon: `stable` (icons are typically stable on release)

#### 2a-5: Write the file

Write the complete markdown file to the determined path. The file MUST:
- Begin with the YAML frontmatter block (between `---` delimiters)
- Follow the 14-section structure in order
- Use `##` for top-level sections and `###` for sub-sections
- Keep each section self-contained (target 250–512 tokens per section for RAG chunking)

---

### Step 2b: Update Existing Documentation

Used by: W2 (new variant), W4 (bug fix), W7 (icon update)

#### 2b-1: Read the existing document

Read the full content of `GDSM/components/{category}/{kebab-case-name}.md`.

Parse the YAML frontmatter to extract the current version, status, and updated date.

#### 2b-2: Identify affected sections

Use the `affected_sections` input (supplied by the calling workflow) to determine
which sections require changes. If `affected_sections` is not supplied, infer from
`change_description`:

- Mentions "new variant" → update **Variants** table and **Changelog** section
- Mentions "bug fix" → update the affected sections and **Changelog** section
- Mentions "accessibility" → update **Accessibility** section
- Mentions "token" or "colour" or "spacing" → update **Styling**, **CSS Custom Properties**, **Tailwind Configuration**, **Figma Variables**
- Mentions "prop" or "property" or "API" → update **Properties** section

#### 2b-3: Apply targeted section updates

For each affected section:

1. Read the current section content
2. Apply the minimal necessary change
3. Do NOT rewrite sections that are not affected

**Updating the Variants table** (W2):
- Add the new variant row to the existing table
- Do not delete or reorder existing rows

**Updating the Properties table** (W2, W4):
- Add new props or update existing prop values/defaults
- Mark deprecated props with a `~~strikethrough~~` note and deprecation version

**Updating the Styling section** (W4):
- Update only the specific colour/spacing/typography value that changed
- Add a comment noting what changed and why

**Updating the Accessibility section**:
- Update WCAG references if the criterion changed
- Update keyboard navigation description if interaction changed

#### 2b-4: Update the frontmatter

The calling workflow's `gds:release-and-announce` skill will have already determined
the new version. Receive the new version via the workflow context and update:

```yaml
version: "{new version from release skill}"
updated: "{today's date}"
status: "{updated status if applicable}"
```

If `status` is changing (e.g., `beta` → `stable`), this MUST be explicitly set in the
workflow context. Do not infer status changes — only apply changes explicitly requested.

#### 2b-5: Update the in-document Changelog section

Append a new row to the Changelog table at the bottom of the document:

```markdown
| {new version} | {today's date} | {change_description} |
```

---

### Step 2c: Add Knowledge Base Q&A

Used by: W5 (GDS bot)

#### 2c-1: Locate the target document

Find the most relevant component or foundation document in `GDSM/` by:
1. Matching `component_name` to a filename or frontmatter `name` field
2. If no match, create a new document at `GDSM/patterns/faq.md` (create if absent)

#### 2c-2: Find or create the FAQ section

Search the document for an existing `## FAQ` section.

If one exists, append a new Q&A block at the end of the FAQ section:

```markdown
### {question}

{answer}
```

If no FAQ section exists, add it immediately before the `## Changelog` section:

```markdown
## FAQ

### {question}

{answer}
```

#### 2c-3: Update frontmatter

Update the `updated` field to today's date.

---

### Step 3: Update CHANGELOG.md

This step applies to ALL operations (`new`, `update`, and `knowledge_base`).

#### 3-1: Read the current CHANGELOG.md

Read `CHANGELOG.md` in the `GDSM/` root directory.

#### 3-2: Find or create today's date section

Today's date in the format used by the changelog: `{D}{ordinal} {Month} {YYYY}`
(e.g., `25th February 2026`).

Search for an existing `## {today's date}` heading.

If it exists, add a new row to the table in that section.

If it does not exist, insert a new date section immediately after the Legend block
and before any previous date sections:

```markdown
## {today's date}

| Change | Type | JIRA | Figma | Storybook |
|--------|------|------|-------|-----------|
```

#### 3-3: Compose the changelog row

```markdown
| {change_description} | {type_indicator} | {jira_ticket} | {figma_link_or_NA} | {storybook_link_or_NA} |
```

Type indicator mapping:
- `operation == "new"` → `🟢 Added`
- `operation == "update"` → `🟡 Updated`
- `change_type == "deprecated"` → `🔴 Deprecated`
- `operation == "knowledge_base"` → `🟡 Updated`

Figma link format (when `figma_file_key` and `figma_node_id` are available):
```
[Figma](https://www.figma.com/design/{figma_file_key}?node-id={figma_node_id})
```

#### 3-4: Write the updated CHANGELOG.md

Write the file with the new entry inserted. Preserve all existing content exactly.

---

### Step 4: Update guidelines/Guidelines.md (Conditional)

Only execute this step if `token_changes == true`.

#### 4-1: Read the current Guidelines.md

Read `guidelines/Guidelines.md`.

#### 4-2: Identify the affected token sections

Design token categories:
- Colours → update the colour palette section and the Tailwind `colors` config
- Spacing → update the spacing scale section and the Tailwind `spacing` config
- Typography → update the type scale section and the Tailwind `fontSize`/`fontWeight` config
- Border radius → update the `borderRadius` config
- Elevation/shadows → update the `boxShadow` config

#### 4-3: Apply the token updates

Update ONLY the specific token values that changed. Do not rewrite unchanged sections.

Ensure the Tailwind `theme.extend` config block remains valid JavaScript object syntax.

Ensure all hex colour values are in uppercase 6-digit format (e.g., `#FF6B35`).

---

### Step 5: Rebuild Search Index

After all file changes are written, run:

```bash
npm run docs:build-index
```

This rebuilds the static search index for the GDS query engine.

If the command is not available or fails, log a warning and continue — do not block
the workflow on index rebuild failure.

---

### Step 6: Validate Documentation

After the index rebuild, run:

```bash
npm run docs:validate
```

This validates the YAML frontmatter schema across all documentation files.

#### 6-1: Handle validation failures

If validation reports errors in the file just written:
1. Read the validation error output carefully
2. Identify the specific frontmatter field that is invalid
3. Apply the minimum necessary correction to the file
4. Re-run `npm run docs:validate`
5. If the second run still fails, surface the error to the calling workflow with:
   - The field name that failed validation
   - The value that was written
   - The expected valid values

If validation reports errors in OTHER files (not the one just written), log a warning
but do not block the workflow — these pre-existing issues are out of scope.

---

### Step 7: Output Summary

Return a structured summary to the calling workflow:

```
Documentation Update Summary
=============================
Operation:        {new | update | knowledge_base}
Component:        {component_name}
File path:        {absolute path to the written file}
Sections updated: {comma-separated list of section names}
Frontmatter:
  version:        {version}
  status:         {status}
  updated:        {date}
Changelog entry:  Added to CHANGELOG.md under {date section}
Guidelines:       {Updated | Not applicable}
Index rebuild:    {Success | Failed — warning only}
Validation:       {Passed | Failed — see errors below}

{validation errors if any}
```

### Output Schema

When returning results programmatically to a calling workflow or agent, the output MUST
conform to the following schema:

```yaml
status:          # "published" | "draft" — "published" when file is written and validation passes, "draft" if validation failed or file was not written
docs_url:        # Absolute file path to the written documentation file e.g. "GDSM/components/atoms/button.md"
file_path:       # Same as docs_url — included for compatibility with agents that expect file_path
changelog_entry: # The exact row added to CHANGELOG.md e.g. "| Button variant added | 🟢 Added | JIRA-123 | NA | NA |"
sections_written: # Comma-separated list of section names that were created or updated e.g. "Overview, Variants, Changelog"
```

Example (new component):

```yaml
status: published
docs_url: GDSM/components/atoms/button.md
file_path: GDSM/components/atoms/button.md
changelog_entry: "| Button — initial release | 🟢 Added | JIRA-456 | [Figma](https://...) | [Storybook](https://...) |"
sections_written: "Overview, Variants, States, Properties, Styling, Accessibility, Do's and Don'ts, CSS Custom Properties, Tailwind Configuration, Figma Variables, Related Components, Changelog, Interactive Examples"
```

Example (update — failed validation):

```yaml
status: draft
docs_url: GDSM/components/atoms/button.md
file_path: GDSM/components/atoms/button.md
changelog_entry: "| Button — disabled state contrast fix | 🟡 Updated | JIRA-789 | NA | NA |"
sections_written: "Accessibility, Styling, Changelog"
```

---

## Frontmatter Validation Rules

| Field | Valid Values | Notes |
|-------|-------------|-------|
| `status` | `draft`, `beta`, `stable`, `deprecated` | Required |
| `category` | `atoms`, `molecules`, `organisms`, `foundations`, `patterns` | Required |
| `version` | `X.Y.Z` (semver) | Required |
| `updated` | `YYYY-MM-DD` | Required, must be today or past |
| `accessibility.wcagLevel` | `AA`, `AAA` | Required |
| `accessibility.keyboardNavigable` | `true`, `false` (boolean) | Required |
| `figmaNodeId` | string or `null` | Optional but recommended |
| `figmaFileKey` | string or `null` | Optional but recommended |

---

## Component Lifecycle Status Mapping

New components follow this progression per the GDS component lifecycle:

| Stage | Status | Notes |
|-------|--------|-------|
| First release | `beta` | Subject to breaking changes while gathering feedback |
| Promoted to stable | `stable` | API is locked; breaking changes only in major releases |
| Being replaced | `deprecated` | Link to replacement component in Overview section |

Do not change `status` without explicit instruction from the calling workflow.

---

## Document Section Templates

### Overview Template

```markdown
## Overview

{2–4 sentence description of the component, its purpose, and the problem it solves.}

### When to use

- {Specific, actionable use case}
- {Specific, actionable use case}
- {Specific, actionable use case}

### When not to use

- {Anti-pattern with brief justification}
- {Anti-pattern with brief justification}
```

### Variants Table Template

```markdown
## Variants

| Variant | Description |
|---------|-------------|
| `{variant-name}` | {What this variant communicates or is used for} |
```

### States Table Template

```markdown
## States

| State | Description |
|-------|-------------|
| Default | Resting state with no user interaction |
| Hover | Mouse cursor is over the component |
| Pressed | Component is being actively clicked or tapped |
| Disabled | Component is non-interactive; use only when necessary |
| Focus | Keyboard focus — must have a visible 3px focus ring |
```

### Changelog Section Template

```markdown
## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | {YYYY-MM-DD} | Initial release |
```

### Interactive Examples Template

```markdown
## Interactive Examples

Explore live, interactive examples in the GDS Storybook:

[View {ComponentName} in Storybook]({storybook_url})

> Examples are interactive and require JavaScript. For a static preview, see the Variants and
> States sections above.

### Available stories

- **Default** — the component in its resting state with default props
- **Variants** — all visual variants side-by-side
- **States** — hover, focus, disabled, and error states
- **Accessibility** — keyboard navigation and screen reader walkthrough
```

### Migration Guide Template

```markdown
## Migration Guide

{One sentence: what this component replaces and why.}

### Migrating from `{OldComponentName}`

1. {Actionable step with before/after code example}
2. {Actionable step}
3. {Actionable step}

**Before:**
\`\`\`{language}
{old usage example}
\`\`\`

**After:**
\`\`\`{language}
{new usage example}
\`\`\`

See the [`{OldComponentName}` documentation](../path/to/old-component.md) for the full
deprecation notice and timeline.
```

---

## Error Handling

### File not found (update operation)
If the target documentation file does not exist during an update operation:
1. Log: `Warning: Documentation file not found for {component_name}. Switching to 'new' operation.`
2. Proceed with Step 2a (create new documentation)

### Frontmatter parse failure
If the existing frontmatter cannot be parsed as valid YAML:
1. Log the parse error
2. Attempt to read the document body and extract metadata from headings
3. Reconstruct a valid frontmatter block from available data
4. Surface a warning to the calling workflow

### npm script not found
If `npm run docs:build-index` or `npm run docs:validate` is not available:
1. Log: `Warning: npm script {script-name} not found. Skipping.`
2. Continue without blocking the workflow

### Missing calling workflow context
If required inputs (`component_name`, `operation`, `change_description`, `change_type`) are absent:
1. Stop immediately
2. Return an error to the calling workflow listing the missing fields
3. Do not write any files

---

## Related Skills

- `gds:release-and-announce` — Determines version bump and status changes before this skill updates frontmatter
- `gds-query` — Queries the documentation this skill produces
- `figma-to-markdown` — Alternative documentation generation path from a Figma URL
