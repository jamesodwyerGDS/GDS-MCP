# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GDS-MCP is an MCP-friendly documentation workflow for the Global Design System. It extracts foundations, components and patterns from Figma using MCP tools and generates structured markdown documentation optimized for LLM retrieval.

**This project generates design documentation only - no framework-specific code (React, Vue, etc.).**

**IMPORTANT:** When asked to "implement" a Figma design, ALWAYS generate markdown documentation. NEVER ask whether the user wants React, Vue, or other framework code - the answer is always markdown documentation only. Do not offer code generation options.

**Styling Reference:** Tailwind CSS (documentation includes Tailwind utility class mappings for design tokens)

## Quick Start

Use the CLI scripts to generate documentation:

```bash
# Generate docs for a Figma component
/figma-to-markdown https://figma.com/design/ABC123/File?node-id=1:234

# Or use the CLI directly
npm run docs:generate -- --url="https://figma.com/design/ABC123/File?node-id=1:234"

# Update Figma Make guidelines
/figma-make-guidelines

# Update project summary
/project-summary
```

## Commands

```bash
# Install dependencies
npm install

# Generate docs for a single Figma component
npm run docs:generate -- --url="https://figma.com/file/..."
npm run docs:generate -- --file=ABC123 --node=1:234

# Generate docs for multiple components (requires components.json)
npm run docs:generate-all

# Validate frontmatter schema
npm run docs:validate

# Analyze documentation coverage
npm run analyze
```

**Environment:** Set `FIGMA_TOKEN` before running generation scripts.

**Documentation:** See `/scripts/README.md` for comprehensive script documentation with examples and troubleshooting.

## Architecture

```
/core                     # Documentation generation engine
  figma-client.js         # Figma API/MCP wrapper
  markdown-transformer.js # Transforms Figma data -> markdown
  documentation-generator.js # Main orchestrator
  query-engine.js         # GDS documentation query engine
  query-formatter.js      # Query result formatter

/scripts                  # CLI entry points (see scripts/README.md)
  generate.js             # Single component generation
  generate-all.js         # Batch generation
  validate.js             # Frontmatter validation
  analyze-efficiency.js   # Documentation coverage analysis
  README.md               # Comprehensive script documentation

/docs                     # Generated documentation
  /components/{atoms,molecules,organisms}
  /foundations            # Design tokens (colours, typography, spacing)
  /patterns               # Reusable patterns
  llms.txt                # AI context file for GitMCP

/mcp-server               # Custom MCP server for GDS documentation
  http-server.js          # HTTP server wrapper
  index.js                # MCP server entry point
  /tools                  # MCP tool implementations

/figma-plugin             # Figma plugin for quick docs access (minimal MVP)
  manifest.json           # Plugin configuration
  code.js                 # Plugin backend logic (plain JS, no build)
  ui.html                 # Minimal UI (single button)
  README.md               # Installation and usage guide
  test-cases.md           # Test documentation
  .env.example            # Configuration template

/figma-plugin-archive     # Previous complex plugin (archived 2026-01-22)
  /src                    # TypeScript source code
  /ui                     # Chat interface UI
  /scripts                # Build scripts and search index generation

/slack-bot                # Slack bot for GDS documentation queries
  index.js                # Bot entry point
  DEPLOYMENT.md           # Deployment guide
  SETUP-GUIDE.md          # Configuration instructions

/web-assistant            # Web-based GDS assistant
  /api                    # Backend API
  /frontend               # Frontend application
  vercel.json             # Vercel deployment config

/website                  # Documentation website
  /src                    # Website source
  vite.config.js          # Vite configuration

CHANGELOG.md              # Design system changelog (MUST be updated with any changes)

/templates
  component.md            # Component documentation template

/.claude
  /skills
    /figma-make-guidelines # /figma-make-guidelines skill
      SKILL.md
    /figma-to-markdown    # /figma-to-markdown skill
      SKILL.md
    /gds-query            # /gds-query skill
      SKILL.md
    /project-summary      # /project-summary skill
      SKILL.md
    /resources            # Shared templates for skills
      project-summary-template.md

/guidelines               # Figma Make configuration
  Guidelines.md           # Tailwind config and design tokens for Figma Make

PROJECT-SUMMARY.md        # High-level project summary for team sharing

/.config                  # Project configuration
  /mcp                    # MCP server configurations (see .config/mcp/README.md)
    mcp-config.json       # Primary MCP config (figma, gds-docs servers)
    mcp.json              # Cursor-compatible MCP config
    README.md             # MCP setup and troubleshooting

/.example-configs         # Example configuration files (see .example-configs/README.md)
  components.example.json # Batch generation config example
  README.md               # Configuration guide

/.archive                 # Archived documentation and legacy files (see .archive/README.md)
  /discoveries            # Investigation and discovery documents
  /metrics                # Generated reports and analysis snapshots
  /legacy                 # Previous implementations and deprecated content
  README.md               # Archive guide
```

## Documentation Structure

Generated docs include ONLY:

1. **Overview** - Component purpose, when to use/not use
2. **Variants** - Visual variants table
3. **States** - Component states (default, hover, pressed, disabled, focus)
4. **Properties** - Design properties and values (NOT React props)
5. **Styling** - Typography, spacing, colours, elevation tokens
6. **Accessibility** - WCAG compliance, keyboard navigation
7. **Do's and Don'ts** - Usage guidelines
8. **CSS Custom Properties** - CSS variable definitions
9. **Tailwind Configuration** - Tailwind utility mappings
10. **Figma Variables** - Token references from Figma
11. **Related Components** - Links to related docs
12. **Changelog** - Version history

**Excluded:** React imports, JSX code, framework-specific props (ReactNode, onClick handlers)

## MCP Configuration

The `.config/mcp/mcp-config.json` configures two MCP servers:
- **figma**: Official Figma MCP at `https://mcp.figma.com/mcp`
- **gds-docs**: Local filesystem MCP for reading generated documentation

Add to Claude Desktop or Cursor settings to enable MCP access.

**Setup:** See `.config/mcp/README.md` for detailed installation and troubleshooting.

## Frontmatter Schema

All component docs use YAML frontmatter with:
- `name`, `description`, `category`, `status`, `version`, `updated`
- `tags`, `keywords`, `dependencies`, `relatedComponents`
- `tokens`: `{ colours, spacing, typography, elevation, breakpoints }` - design token references
- `tailwind`: Tailwind utility class mappings for the component
- `cssVariables`: CSS custom property definitions
- `accessibility`: `{ wcagLevel, keyboardNavigable, ariaRoles }`
- `figmaNodeId`, `figmaFileKey`: Source Figma references

Valid categories: `atoms`, `molecules`, `organisms`, `foundations`, `patterns`
Valid statuses: `draft`, `beta`, `stable`, `deprecated`

## Key Patterns

- Documentation sections are self-contained (250-512 tokens) for optimal RAG chunking
- Component filenames use kebab-case (e.g., `button.md`, `date-picker.md`)
- The `DocumentationGenerator` class is trigger-agnostic (CLI, GitHub Actions, webhooks)
- Output is markdown documentation with Tailwind utility mappings - no framework-specific code
- Prioritize GDS design tokens in documentation; use raw values (px, #hex, rem) only when tokens are unavailable

## Skills

### /project-summary

Update the PROJECT-SUMMARY.md with current features, learnings, and Claude tools used.

**Usage:**
```
/project-summary
```

**What it does:**
1. Explores the current codebase state
2. Calculates documentation coverage metrics
3. Updates PROJECT-SUMMARY.md with latest information
4. Records the update in CHANGELOG.md

**Output:** Updated PROJECT-SUMMARY.md suitable for sharing with the wider team.

**Template:** Uses `.claude/skills/resources/project-summary-template.md` for consistent structure.

### /figma-make-guidelines

Generate or update the Figma Make guidelines file with complete Tailwind configuration from the design system foundations.

**Usage:**
```
/figma-make-guidelines
```

**What it does:**
1. Reads foundation docs (color, typography, spacing) to extract current tokens
2. Reads component docs to extract styling patterns
3. Generates a comprehensive `guidelines/Guidelines.md` file
4. Includes complete Tailwind configuration (copy-paste ready)
5. Updates `CHANGELOG.md` with the update

**Output:** A single `guidelines/Guidelines.md` file optimized for Figma Make to generate matching Tailwind CSS.

**Contains:**
- Complete `tailwind.config.js` theme.extend block
- Color palette with hex values and Tailwind class mappings
- Typography tokens with all properties (size, weight, line-height, letter-spacing)
- Spacing scale (8px baseline grid)
- Border radius and color specifications
- Component styling patterns (buttons, inputs, cards)
- Critical usage rules

### /figma-to-markdown

Generate markdown documentation from a Figma component URL.

**Usage:**
```
/figma-to-markdown <figma-url>
/figma-to-markdown https://figma.com/design/ABC123/File?node-id=1:234
```

**What it does:**
1. Validates the Figma URL and extracts file key/node ID
2. Runs `npm run docs:generate` with the provided URL
3. Auto-categorizes output into `docs/components/{atoms|molecules|organisms}/`
4. Updates `CHANGELOG.md` with the new documentation entry

**Output:** Markdown file at `docs/components/{category}/{component-name}.md`

**Includes:**
- YAML frontmatter with metadata, tokens, accessibility info
- Component overview, variants, states, properties
- Tailwind configuration mappings
- CSS custom properties
- Usage guidelines (do's and don'ts)

### /gds-query

Query the GDS documentation for components and foundations including design tokens, use cases, and metadata.

**Usage:**
```
/gds-query button
/gds-query spacing --type=foundation
/gds-query color --limit=3
/gds-query --list
/gds-query --list=components
```

**What it does:**
1. Searches GDSM directory for matching components/foundations
2. Parses YAML frontmatter to extract comprehensive metadata
3. Returns design tokens (colours, spacing, typography, elevation)
4. Displays use cases, related components, and accessibility info
5. Provides file location and Figma references

**Output:** Formatted markdown with component details, tokens, and usage guidelines.

**Options:**
- `--type=component` or `--type=foundation` - Filter by type
- `--category=atoms|molecules|organisms` - Filter components by category
- `--limit=N` - Max results to return (default: 5)
- `--list` - List all available components and foundations

**Examples:**
```
# Query a component
/gds-query button

# Query a foundation with design tokens
/gds-query spacing --type=foundation

# Filter by category
/gds-query --category=atoms

# List all available
/gds-query --list
```

## Changelog Maintenance

**IMPORTANT:** Any changes to documentation or Figma designs MUST be recorded in `CHANGELOG.md`.

Update the changelog when:
- New component documentation is generated
- Existing documentation is updated
- Components are deprecated or removed
- Design tokens are modified
- Figma components are updated

See `CHANGELOG.md` for the entry format and guidelines.

## Plugin Distribution

This project is packaged as a Claude Code plugin marketplace. Others can install with:

```bash
/plugin marketplace add <your-org>/GDS-MCP
/plugin install gds-mcp@gds-mcp-marketplace
```
