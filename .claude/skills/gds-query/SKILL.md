# GDS Query Skill

Query the Global Design System documentation to retrieve component and foundation information including design tokens, use cases, related components, and metadata.

## Trigger Patterns

This skill activates when:
- User invokes `/gds-query <name>`
- User asks to "query component", "search gds", or "find component"
- User wants to look up design tokens, use cases, or component metadata

## What This Skill Does

Searches the GDSM documentation directory (`/Users/james.odwyer/GDS-MCP/GDSM`) and returns:
- Component/foundation metadata (name, description, category, status, version)
- Design tokens (colours, spacing, typography, elevation)
- Related components and dependencies
- Use cases (when to use / when not to use)
- Accessibility information (WCAG level, keyboard navigation, ARIA roles)
- File location and Figma references

## Usage Examples

```bash
# Query a component
/gds-query button

# Query a foundation
/gds-query spacing

# Filter by type
/gds-query button --type=component
/gds-query color --type=foundation

# Filter by category
/gds-query --category=atoms

# List all available
/gds-query --list
/gds-query --list=components
/gds-query --list=foundations

# Limit results
/gds-query color --limit=3
```

## Workflow

### Step 1: Parse User Input

Extract the query term and optional filters from the user's request:
- **Query term:** Component or foundation name (e.g., "button", "color", "spacing")
- **Type filter:** `--type=component` or `--type=foundation` (optional)
- **Category filter:** `--category=atoms|molecules|organisms` (optional for components)
- **Limit:** `--limit=N` to control max results (default: 5)

If the user provides no query term but includes `--list`, show all available components and foundations.

### Step 2: Search GDSM Directory

Execute searches based on the specified type:

**For components (or when type is not specified):**
- Search `GDSM/components/atoms/*.md`
- Search `GDSM/components/molecules/*.md`
- Search `GDSM/components/organisms/*.md`

**For foundations (or when type is not specified):**
- Search `GDSM/foundations/*.md`

**Search matching logic:**
1. Exact filename match (case-insensitive, handles kebab-case)
2. Exact frontmatter `name` field match
3. Frontmatter `tags` array match
4. Frontmatter `keywords` array match
5. Partial name match in filename or frontmatter
6. Description text match

### Step 3: Parse YAML Frontmatter

For each matching file, use `gray-matter` to extract:

```yaml
name: Component/Foundation Name
description: Multi-line description
category: atoms|molecules|organisms|foundations|patterns
status: draft|beta|stable|deprecated
version: "1.0.0"
updated: "YYYY-MM-DD"
tags: [array of tags]
keywords: [array of keywords]
dependencies: [array of dependency names]
relatedComponents:
  - name: ComponentName
    relationship: alternative|variant|child|parent
tokens:
  colours: [array or nested object]
  spacing: {key: value pairs or nested structure}
  typography: {key: value pairs or nested structure}
  elevation: string or array
  borderRadius: string
accessibility:
  wcagLevel: AA|AAA
  keyboardNavigable: true|false
  ariaRoles: [array of ARIA role strings]
figmaNodeId: "123:456"
figmaFileKey: "ABC123"
```

### Step 4: Rank and Sort Results

Rank results by relevance score:
- **1.0** - Exact name match
- **0.9** - Exact filename match
- **0.7** - Tag or keyword match
- **0.5** - Partial name match
- **0.3** - Description match

Secondary sort by status (stable > beta > draft > deprecated).
Tertiary sort alphabetically by name.

### Step 5: Format Output

**Single result (1 match):**
Display full details including:
- Name, category, status, version, updated date
- Full description
- When to use / when not to use (extracted from markdown)
- All design tokens (colours, spacing, typography, elevation, border radius)
- Related components with relationships
- Accessibility information
- File location and Figma link

**Multiple results (2-5 matches):**
Display condensed format:
- Name, category, status, version
- Brief description (first 150 chars)
- Key color tokens (first 5)
- File location

**Many results (6+ matches):**
Display summary list with top 5 and suggestion to refine search.

**No results:**
Display helpful suggestions:
- Try common component/foundation names
- Use type filters to narrow search
- Use `--list` to see all available options

### Step 6: Handle Special Commands

**List all components and foundations:**
```bash
/gds-query --list
```

Output grouped by category:
- Components (atoms, molecules, organisms) with counts
- Foundations with count
- Formatted as comma-separated lists, 5 items per line

## Output Format Examples

### Single Component Result

```markdown
## Query Results for "button"

Found 1 result:

---

### Button (Component - Atoms)

**Status:** ✓ Stable | **Version:** 1.0.0 | **Updated:** 2026-01-14

**Description:**
A versatile button component for triggering actions, with multiple variants
for different contexts and emphasis levels.

**When to Use:**
- Main call-to-action in forms and pages
- Form submission actions
- Supporting actions alongside primary

**Design Tokens:**
- **Colors:** primary, secondary, tertiary, ghost, inverse, transactional, Neptune, Earth
- **Spacing:** paddingHorizontal (Auditorium 16px), paddingVertical (10px), iconGap (Club 8px)
- **Typography:** standard (Averta Semibold 16px/24px, letter-spacing 0.32px)
- **Border Radius:** 4px

**Related Components:**
- Link (alternative)
- IconButton (variant)

**Accessibility:**
- WCAG Level: AA
- Keyboard Navigable: Yes
- ARIA Roles: button

**File Location:** `GDSM/components/atoms/button.md`
**Figma:** [View in Figma](https://figma.com/design/WU01oSRfSHpOxUn3ThcvC5?node-id=29422:3597)

---
```

### Multiple Results

```markdown
## Query Results for "color"

Found 3 result(s):

---

### 1. Color (Foundation)

**Status:** ✓ Stable | **Version:** 1.1.0

The color system defines the visual language of the Marketplace Global Design System,
establishing consistent color usage across all digital touchpoints.

**Colors:** Neptune, Cosmos, Granite, Spotlight, Earth...

**File:** `GDSM/foundations/color.md`

---

### 2. Color Themes (Foundation)

**Status:** ✓ Stable | **Version:** 1.0.0

Theme variants including light mode (default) and dark mode with adjusted color values
for optimal readability and accessibility.

**File:** `GDSM/foundations/color-themes.md`

---
```

### List Output

```markdown
## Available Components (38 total)

### Atoms (38)
- accordion, alert, badge, base-field, base-loading-spinner, button, checkbox, checkbox-control, circle-button
- close-button, countdown-timer, date-picker, display-heading, divider, double-range-input, dropdown, filterbar, image
- input-field, loading-indicator, loading-spinner, modal, pagination-button, payment-icons, pill-button, radio-button
- side-panel, square-button, stepper, title-heading, toast, toggle, toggler-bar-block, toolbox, tooltip

## Available Foundations (6 total)
- color, color-accessibility, color-themes, elevation, spacing, typography
```

## Error Handling

### No Query Provided
Display usage help with examples.

### Invalid Type Filter
```markdown
Error: Invalid type "xyz". Valid types: component, foundation
```

### Invalid Category Filter
```markdown
Error: Invalid category "xyz". Valid categories: atoms, molecules, organisms
```

### File Read Errors
Skip problematic files, log warning, continue with other files.

### Invalid Frontmatter
Display warning but show available information (filename, partial data).

## Implementation Notes

### Core Functions Required

1. **`queryGds(query, options)`** - Main search function
   - Searches across GDSM directory structure
   - Ranks results by relevance
   - Returns array of matches with frontmatter

2. **`listAll(type)`** - List all components/foundations
   - Groups by category
   - Returns structured object with arrays

3. **`formatSingleResult(result)`** - Format detailed output
   - Extracts "when to use" from markdown content
   - Formats tokens in readable structure
   - Generates Figma URL from metadata

4. **`formatMultipleResults(results, query)`** - Format condensed list
   - Shows key info only
   - Limits token display

5. **`formatList(listData, type)`** - Format --list output
   - Groups items by category
   - Formats as compact comma-separated lists

### Dependencies

- `gray-matter` - Already installed for YAML frontmatter parsing
- `fs/promises` - Node.js built-in for async file operations
- `path` - Node.js built-in for path manipulation

### Performance Optimizations

- Use `Promise.all()` for parallel file reads
- Limit concurrent file operations to 10
- Early exit on exact match (score 1.0)
- Skip files larger than 1MB

### Integration with Existing Tools

This skill complements:
- **MCP server tools** (`search_gds`, `get_component_docs`) - Can use same query engine
- **`/figma-to-markdown`** - Generates the documentation files this skill queries
- **`/project-summary`** - Uses component list for coverage metrics

## Success Criteria

The skill should:
1. ✅ Find components/foundations by exact name, partial name, tags, or keywords
2. ✅ Return comprehensive design token information (colours, spacing, typography, elevation)
3. ✅ Extract use case guidance from markdown content
4. ✅ Display accessibility metadata (WCAG, keyboard nav, ARIA)
5. ✅ Handle missing/incomplete frontmatter gracefully
6. ✅ Provide clear, scannable output format
7. ✅ Support filtering by type and category
8. ✅ List all available components and foundations
9. ✅ Complete queries in under 1 second for typical searches
10. ✅ Link to Figma source files when available
