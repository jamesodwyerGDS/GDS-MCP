---
name: gds:new-icon
description: Use this workflow skill when the user says "I need a new icon", "can we add an icon", "we're missing an icon", "create an icon for", "new icon request", or invokes gds:new-icon. Orchestrates the full end-to-end pipeline for adding a new icon to the GDS icon library — from intake through SVG optimisation, registry integration, QA, and release announcement.
version: 1.0.0
---

# GDS New Icon Workflow

## Overview

This workflow orchestrates the complete lifecycle for adding a new icon to the Global Design System icon library. It coordinates four sequential agents — Intake, Design, Build, and Release — each with distinct responsibilities and decision gates that must pass before the next agent begins.

The GDS icon library contains three collections:
- **Inventory icons** — Stock, product, and event category icons
- **Payment method icons** — Card brands, digital wallets, payment providers
- **General UI icons** — Navigation, action, status, and system interface icons

New icon requests must be triaged against all three collections before design work begins.

---

## Agent Pipeline

```
[Intake Agent] → [Design Agent] → [Build Agent] → [Release Agent]
```

---

## Step 1: Intake Agent

**Purpose:** Capture the full request, assess priority, and confirm the icon does not already exist.

### 1.1 — Invoke `gds:request-intake`

Capture the following information from the requester. If any field is missing, prompt for it before proceeding:

| Field | Description | Required |
|-------|-------------|----------|
| `icon_name` | Proposed icon name (kebab-case, e.g. `arrow-up-circle`) | Yes |
| `icon_meaning` | What the icon represents — the concept, action, or object | Yes |
| `usage_context` | Where this icon will appear (component, page, product, flow) | Yes |
| `sizes_required` | Which sizes are needed (default: 24px; confirm if 16px, 32px, or 48px also needed) | Yes |
| `icon_category` | Which collection: inventory, payment-method, or UI | Yes |
| `requester` | Team or individual making the request | Yes |
| `target_date` | When the icon is needed by | No |
| `design_reference` | Link to Figma, screenshot, or reference image if available | No |

**Context to pass forward:**
```
intake_context = {
  icon_name, icon_meaning, usage_context,
  sizes_required, icon_category, requester,
  target_date, design_reference
}
```

### 1.2 — Invoke `gds:triage`

Prioritise the icon request using GDS standard triage criteria:

- **P1 — Critical:** Blocking a production release or launch; payment method icon required for a live product
- **P2 — High:** Required for a shipped feature within the next sprint; requested by multiple product teams
- **P3 — Medium:** Planned feature work; improvements to an existing icon
- **P4 — Low:** Nice-to-have; exploratory or speculative need

Output from triage: `{ priority: "P1" | "P2" | "P3" | "P4", rationale: string }`

### 1.3 — Invoke `gds:duplicate-check`

Search all three GDS icon collections for an existing icon that satisfies the request:

**Search strategy:**
1. Search by exact name match against the icon registry
2. Search by semantic meaning — does an existing icon convey the same concept?
3. Search by visual pattern — is there a similar icon that could be adapted?

**Collections to check:**
- Inventory icons registry
- Payment method icons registry
- General UI icons registry

**Decision gate — Duplicate found:**
- If an exact match exists: Surface it to the requester, link to Storybook entry, and close the request. Do not proceed.
- If a close match exists: Present it to the requester and ask whether it meets the need or a new icon is still required. Wait for explicit confirmation before proceeding.
- If no match: Confirm no duplicate found and proceed to Design Agent.

**Context to pass forward:**
```
intake_context + {
  priority,
  duplicate_check_result: "none" | "exact" | "close",
  duplicate_reference: string | null
}
```

---

## Step 2: Design Agent

**Purpose:** Validate that the proposed icon conforms to GDS icon grid and accessibility requirements before any engineering work begins.

### 2.1 — Invoke `gds:design-review`

Review the icon design against the GDS icon grid specification:

**GDS Icon Grid Requirements:**
- **Base canvas:** 24x24px viewBox (`0 0 24 24`)
- **Stroke weight:** 2px uniform stroke on all paths (no mixed weights)
- **Optical sizing:** Icons must appear visually balanced at target sizes — geometric centre and optical centre should align
- **Corner radius:** Rounded caps and joins preferred (linecap: round, linejoin: round) unless icon style is explicitly sharp
- **Padding:** Minimum 2px padding from canvas edge (maximum icon area: 20x20px within 24x24 canvas)
- **Style consistency:** Must match the existing GDS icon family — same visual weight, same level of detail, same metaphor approach
- **Pixel alignment:** Paths should align to pixel grid to prevent anti-aliasing blur at 1x

**Design review checklist:**
- [ ] Canvas is 24x24px
- [ ] Stroke is 2px uniform weight
- [ ] Icon fits within 20x20px optical area
- [ ] Visual style matches existing GDS icons
- [ ] Concept is clear and unambiguous at small sizes
- [ ] No unnecessary complexity — works at 16px as well as 24px
- [ ] Meets metaphor standards (no culturally ambiguous imagery)

**Decision gate — Design review failed:**
If any grid requirement is unmet, the icon must be revised before proceeding. Return specific failures to the requester with the GDS specification link. Do not proceed to accessibility review until the design passes grid review.

### 2.2 — Invoke `gds:accessibility-review`

Review the icon design for accessibility compliance:

**Accessibility requirements for icons:**

**Size:**
- Touch targets using this icon as the only interactive element must be minimum 44x44px (WCAG 2.5.5)
- Icon itself must be minimum 20x20px when used as a visible label
- 16px icons are permitted for decorative use or alongside text labels only

**Contrast:**
- Icon stroke/fill must achieve minimum 3:1 contrast ratio against its background when used as a meaningful UI control (WCAG 1.4.11 Non-text Contrast)
- Do not rely on the icon alone to communicate meaning — ensure a text label or tooltip is part of the usage spec

**ARIA handling — define the intended usage pattern:**

| Usage | ARIA pattern required |
|-------|----------------------|
| Decorative (alongside visible text) | `aria-hidden="true"` |
| Informative (icon is the only label) | `aria-label="[meaningful name]"` on the parent control |
| Interactive standalone (icon button) | `role="button"` with `aria-label`, focusable, 44x44px touch target |

**Accessibility checklist:**
- [ ] Icon meaning is unambiguous without colour
- [ ] Icon can be understood in greyscale
- [ ] Touch target guidance is documented
- [ ] ARIA usage pattern is specified
- [ ] Icon is visually distinct at minimum required size

**Decision gate — Accessibility review failed:**
Document any failures. If the icon concept itself is inaccessible (e.g. meaning only conveyed through colour), the design must be revised. Do not proceed to Build Agent until accessibility requirements are met.

**Context to pass forward:**
```
intake_context + {
  priority,
  design_review: { passed: boolean, checklist_results: object },
  accessibility_review: { passed: boolean, aria_pattern: string, checklist_results: object }
}
```

---

## Step 3: Build Agent

**Purpose:** Implement the icon in production-ready SVG, optimise it, register it in the icon library, and verify it visually.

### 3.1 — Invoke `gds:engineering-build`

Implement the icon SVG following GDS technical standards:

**SVG implementation requirements:**
- File name: `{icon-name}.svg` in kebab-case matching the registry entry
- ViewBox: `viewBox="0 0 24 24"` — always set
- No hardcoded colours: Do not use `fill="#000000"` or `stroke="#333"` on icon paths — use `currentColor` to enable colour inheritance from CSS
- Stroke attributes: Set `stroke="currentColor"` and `stroke-width="2"` on the root SVG element or on path groups; do not set per-path unless the icon has intentional mixed weights
- No unnecessary attributes: Remove `data-name`, `id` attributes on paths, `xml:space`, `version`, Adobe Illustrator metadata, and Sketch export tags
- No inline styles: Remove `style="..."` attributes from SVG elements; use SVG presentation attributes instead
- Title element: Include a `<title>` element as the first child for basic SVG accessibility: `<title>{Human Readable Icon Name}</title>`

**Example clean SVG output:**
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <title>Arrow Up Circle</title>
  <circle cx="12" cy="12" r="10"/>
  <polyline points="16 12 12 8 8 12"/>
  <line x1="12" y1="16" x2="12" y2="8"/>
</svg>
```

### 3.2 — SVG Optimisation (unique step)

Run SVGO optimisation on the raw SVG export before committing to the library:

**SVGO configuration for GDS icons:**
```json
{
  "plugins": [
    "removeDoctype",
    "removeXMLProcInst",
    "removeComments",
    "removeMetadata",
    "removeEditorsNSData",
    "cleanupAttrs",
    "removeEmptyAttrs",
    "removeHiddenElems",
    "removeEmptyText",
    "convertShapeToPath",
    "moveElemsAttrsToGroup",
    "moveGroupAttrsToElems",
    "collapseGroups",
    "convertPathData",
    "removeUselessStrokeAndFill",
    "removeUnusedNS",
    "sortAttrs",
    "removeDimensions"
  ]
}
```

**Manual checks after SVGO:**
- [ ] `viewBox="0 0 24 24"` is still present (SVGO can remove it — restore if removed)
- [ ] `fill="none"` is present if the icon is stroke-only
- [ ] `stroke="currentColor"` is present and not hardcoded to a hex value
- [ ] `<title>` element survived optimisation (restore if SVGO removed it)
- [ ] Path data is clean and does not contain redundant commands
- [ ] File size is reasonable (target: under 1KB for a simple UI icon)

### 3.3 — Add to Icon Library / Registry (unique step)

Register the new icon in the GDS icon library:

**Registry entry required fields:**
```json
{
  "name": "arrow-up-circle",
  "category": "ui",
  "keywords": ["arrow", "up", "circle", "navigate", "ascend"],
  "sizes": ["16", "24"],
  "added_version": "x.y.z",
  "added_by": "{requester}",
  "figma_node_id": "optional — link to Figma master component",
  "deprecated": false
}
```

**Library integration steps:**
1. Copy the optimised SVG to the correct directory (`packages/icons/{category}/{icon-name}.svg`)
2. Add the registry entry to the icon manifest (`packages/icons/manifest.json`)
3. Export the icon from the package index (`packages/icons/index.ts`)
4. Generate any auto-generated React wrapper components if the GDS build process requires them
5. Update the Storybook icon catalogue story to include the new icon

### 3.4 — Invoke `gds:qa-testing`

Visual regression and functional QA for the new icon:

**QA checklist — Visual testing at multiple sizes:**
- [ ] 16px — icon is legible, stroke weight appears balanced
- [ ] 24px — icon renders cleanly at base size
- [ ] 32px — icon scales without distortion
- [ ] 48px — icon fills space appropriately (no excessive padding)
- [ ] High DPI (2x retina) — no blurring or pixel misalignment
- [ ] Dark theme — icon remains visible and meets contrast requirements
- [ ] Light theme — icon meets contrast requirements
- [ ] `currentColor` inheritance — icon colour changes correctly when CSS `color` is applied to parent

**QA checklist — Cross-browser:**
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

**Decision gate — QA failed:**
If visual regression tests fail or the icon does not render correctly at any required size, return to engineering build. Document the specific failure and what fix is required. Do not release until QA passes.

**Context to pass forward:**
```
intake_context + {
  priority,
  design_review, accessibility_review,
  svg_file_path: string,
  registry_entry: object,
  qa_results: { passed: boolean, sizes_tested: array, issues: array }
}
```

---

## Step 4: Release Agent

**Purpose:** Publish documentation, cut the release, and announce the new icon to consuming teams.

### 4.1 — Invoke `gds:documentation`

Add the icon to GDS documentation:

**Documentation tasks:**
1. **Icon catalogue entry** — Add to the Storybook icon catalogue with:
   - Visual preview at 16px, 24px, and 32px
   - Icon name and kebab-case identifier
   - Category and keyword tags
   - Usage guidance (decorative vs informative, ARIA pattern)
   - Size recommendations
   - Do / Don't examples if the icon has a common misuse pattern

2. **Component documentation** — If the icon is associated with a specific GDS component, update that component's documentation to reference the new icon

3. **Icon guidelines** — If this icon establishes a new category or pattern (e.g. the first icon in a new sub-family), update the icon design guidelines

4. **Changelog entry** — Draft the changelog line for this icon addition: `feat(icons): add {icon-name} to {category} collection`

### 4.2 — Invoke `gds:release-and-announce`

Publish the release and notify consuming teams:

**Release tasks:**
- Determine release type: This is a `minor` release (new feature, non-breaking) unless it replaces or deprecates an existing icon (in which case discuss with the team)
- Publish the updated `@ticketmaster/global-design-system` package to the internal npm registry
- Tag the release in GitLab with the new version
- Update the Storybook deployment

**Announcement content — include all of the following:**

```
Subject: [GDS] New Icon: {icon-name} added to {category} collection

A new icon is now available in the Global Design System.

Icon: {icon-name}
Category: {inventory | payment-method | ui}
Available in: @ticketmaster/global-design-system@{version}

[VISUAL PREVIEW — embed the icon rendered at 24px and 48px]

Usage:
import { {IconComponentName} } from '@ticketmaster/global-design-system';

// Decorative use (alongside visible text label):
<{IconComponentName} aria-hidden="true" />

// Informative use (icon only, no visible label):
<button aria-label="{Human readable description}">
  <{IconComponentName} aria-hidden="true" />
</button>

Storybook: [link to icon catalogue entry]
Jira: [link to original request ticket]

Questions? Reach out in #global-design-system
```

**Distribution channels:**
- `#global-design-system` Slack channel
- GDS Jira ticket — transition to Done and add release comment
- Direct notification to the requester's team channel

---

## Decision Gates Summary

| Gate | Location | Condition to proceed |
|------|----------|----------------------|
| Duplicate check | After Step 1.3 | No duplicate found, or requester confirmed new icon is needed |
| Design grid review | After Step 2.1 | All grid checklist items pass |
| Accessibility review | After Step 2.2 | All accessibility checklist items pass |
| QA testing | After Step 3.4 | All visual sizes pass, all browsers pass |

---

## Context Carried Through Pipeline

Each agent receives the accumulated context from all previous agents. The final context object at Release should contain:

```json
{
  "icon_name": "string",
  "icon_meaning": "string",
  "usage_context": "string",
  "sizes_required": ["16", "24"],
  "icon_category": "ui | inventory | payment-method",
  "requester": "string",
  "priority": "P1 | P2 | P3 | P4",
  "design_review": { "passed": true, "checklist_results": {} },
  "accessibility_review": { "passed": true, "aria_pattern": "string", "checklist_results": {} },
  "svg_file_path": "packages/icons/ui/icon-name.svg",
  "registry_entry": {},
  "qa_results": { "passed": true, "sizes_tested": [], "issues": [] },
  "release_version": "x.y.z"
}
```

---

## Error Handling

**If intake is incomplete:** Do not proceed past Step 1.1. Prompt for each missing required field individually rather than presenting the full list at once.

**If a duplicate is found:** Present the existing icon with a Storybook preview link. If it is a close match but not exact, be explicit about the differences and let the requester decide. Never silently close a request.

**If design review fails:** Return the specific failed checklist items with reference to the GDS icon grid specification. Do not pass a partial review — all items must pass.

**If QA fails at a specific size:** Document the exact failure (blurring, incorrect colour, scaling issue) with the size and browser. Return to engineering build with the specific fix required.

---

## Related Skills

- `gds:request-intake` — Intake shared skill
- `gds:triage` — Prioritisation shared skill
- `gds:duplicate-check` — Duplicate detection shared skill
- `gds:design-review` — Design validation shared skill
- `gds:accessibility-review` — Accessibility audit shared skill
- `gds:engineering-build` — Engineering implementation shared skill
- `gds:qa-testing` — Quality assurance shared skill
- `gds:documentation` — Documentation shared skill
- `gds:release-and-announce` — Release and communication shared skill
