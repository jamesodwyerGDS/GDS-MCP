---
name: gds:design-review
description: Review and validate a GDS component design against design tokens, atomic design principles, responsive behaviour, interaction states, the 8px spacing grid, and the 14-section component template. Uses Figma MCP when available to read design data directly. Produces a structured pass/fail report with issues and recommendations. Used for new components, new variants, additions to GDS, bug fixes, icons, UX audits, and content changes.
triggers:
  - "design review"
  - "review the design"
  - "validate design"
  - "check the design"
  - "design spec"
  - "design specification"
  - "does this follow GDS"
  - "review component design"
  - "check tokens"
  - "new component"
  - "new variant"
  - "UX audit"
used_by:
  - W1 (new component)
  - W2 (new variant)
  - W3 (add to GDS)
  - W4 (bug fix)
  - W7 (new icon)
  - W8 (UX audit)
  - W9 (content change)
---

# GDS Design Review

## Overview

A design review validates that a component or variant conforms to the Global Design System's visual language, token system, and structural conventions before it is built or published. Reviews are not aesthetic opinions — they are systematic checks against documented GDS standards.

**Core principle:** Every criterion in this skill is derived from a documented GDS standard. If a design passes all criteria, it is ready to be documented and built. If it fails any criterion, the failure must be resolved before the design advances.

## When to Use

**REQUIRED before:**
- Documenting a new component in GDSM
- Publishing a new component or variant to the Figma library
- Shipping a bug fix that changes visual output
- Adding a new icon to the GDS icon set
- Completing a UX audit on an existing component
- Approving any content or copy change in a component

**Skip only when:**
- The work is implementation-only (code refactoring with no design output)
- An identical review was completed in the current sprint for the same component with no design changes since

## The Iron Law

```
NO DESIGN ADVANCES WITHOUT A COMPLETED REVIEW
```

**Violations:**
- "It looks right to me" (not validated against tokens)
- "We can fix spacing later" (spacing must be correct in the design, not patched in code)
- "Close enough to the 8px grid" (close is not passing)
- "The designer approved it" (approval is not a GDS review)
- "We'll check Figma after it's built" (review precedes build, always)

---

## Nine-Criterion Review Framework

```
CRITERION 1: Design Token Compliance
         ↓
CRITERION 2: Token Name Validation
         ↓
CRITERION 3: Atomic Design Principles
         ↓
CRITERION 4: Responsive Behaviour
         ↓
CRITERION 5: Interaction States
         ↓
CRITERION 6: Visual Consistency
         ↓
CRITERION 7: Spacing Grid
         ↓
CRITERION 8: Component Template Structure
         ↓
CRITERION 9: Figma MCP Verification (when available)
         ↓
       OUTPUT: Design Review Report
```

---

## Criterion 1: Design Token Compliance

**Objective:** Verify that every visual property in the design maps to a GDS design token — not a raw value.

### Colour Token Reference

All colours MUST come from the GDS token palette. Raw hex values are a failure.

**Brand palette:**

| Token Name | Hex Value | Usage |
|-----------|-----------|-------|
| Neptune | #024DDF | Primary brand blue — CTAs, primary buttons, links |
| Cosmos | #121212 | Near-black — body text on light backgrounds |
| Earth | #048851 | Success / confirmation states |
| Mars | #EB0000 | Error / destructive states |
| Supernova | #FF9900 | Warning states |
| Mercury | #F5F5F5 | Light background, subtle surfaces |
| Moon | #FFFFFF | White backgrounds, contrast surfaces |

**Semantic colour tokens (check these are used, not raw hex values):**
- Action/Primary, Action/Secondary, Action/Destructive
- Feedback/Success, Feedback/Error, Feedback/Warning, Feedback/Info
- Text/Primary, Text/Secondary, Text/Disabled, Text/Inverse
- Surface/Primary, Surface/Secondary, Surface/Overlay
- Border/Default, Border/Focus, Border/Error

**Check for each colour in the design:**
- [ ] Colour is from a named GDS token, not a raw hex value
- [ ] Semantic token is used (e.g., `Feedback/Error`) rather than the raw brand token (e.g., `Mars`) where a semantic token exists
- [ ] Dark/light mode variants use the correct mode-specific token

**Failure indicators:**
- Hex values like `#024DDF` used directly instead of the `Neptune` token
- Custom colours with no GDS token equivalent
- Local Figma colour styles not linked to the GDS Figma library

---

## Criterion 2: Token Name Validation

**Objective:** Confirm that the correct token name is used — not an approximation, a legacy alias, or a renamed token from a previous version.

### Typography Token Reference

**Averta font family — required for all GDS text.**

| Usage | Weight | Case | Letter Spacing | Token |
|-------|--------|------|----------------|-------|
| Display headings | 900 | Uppercase | 0.05em | `Typography/Display` |
| Section headings | 900 | Uppercase | 0.03em | `Typography/Heading` |
| Component headings | 700 | Sentence case | None | `Typography/Subheading` |
| Body copy | 400 | Sentence case | None | `Typography/Body` |
| Labels, captions | 600 | Sentence case | None | `Typography/Label` |
| Small print | 400 | Sentence case | None | `Typography/Caption` |

**Check for each text style:**
- [ ] Font family is Averta (not system font, not Inter, not Helvetica)
- [ ] Font weight is from the GDS weight scale (400, 600, 700, 900)
- [ ] Named text style token is applied (not manual overrides)
- [ ] Heading text is uppercase with correct letter-spacing when the token specifies it

### Spacing Token Reference

**8px baseline grid — all spacing must be a multiple of 4px, with named tokens for common values.**

| Token Name | Value | Common Usage |
|-----------|-------|--------------|
| lounge | 4px | Tight internal spacing, icon-to-label gaps |
| club | 8px | Default internal padding, small gaps |
| hall | 12px | Medium component padding |
| auditorium | 16px | Standard section padding |
| arena | 24px | Component-to-component separation |
| stadium | 32px | Section-level spacing |
| festival | 48px | Large section breaks |
| epic | 64px | Page-level spacing |

**Check for each spacing value:**
- [ ] Named spacing token is applied (not a raw px value)
- [ ] Value is a multiple of 4px (not 5px, 7px, 10px, 15px, etc.)
- [ ] Padding, margin, and gap values all use tokens

### Border Radius Token Reference

| Token Name | Value | Usage |
|-----------|-------|-------|
| radius/sharp | 0px | No rounding — used for data tables, code blocks |
| radius/default | 4px | Standard cards, inputs, buttons |
| radius/pill | 24px | Pill buttons, tags, badges |
| radius/circle | 50% | Avatars, icon buttons |

**Check:**
- [ ] Border radius is from a named token
- [ ] Pill shape uses `radius/pill` (24px), not an arbitrary large value

---

## Criterion 3: Atomic Design Principles

**Objective:** Verify that the component is placed at the correct level of the atomic hierarchy and is composed correctly.

### GDS Atomic Levels

**Atoms** — Single-purpose, indivisible UI elements. Cannot be broken into smaller GDS components.
- Examples: Button, Icon, Badge, Label, InputField (single field), Link, Checkbox, RadioButton
- Rule: An atom does NOT compose other named GDS components. It may compose HTML primitives only.

**Molecules** — Combinations of 2+ atoms that form a reusable functional unit.
- Examples: SearchBar (InputField + Button + Icon), FormField (Label + InputField + ErrorMessage), SeatInfo (Icon + Badge + Label)
- Rule: A molecule composes atoms. A molecule DOES NOT compose other molecules.

**Organisms** — Complex, standalone sections composed of molecules and atoms.
- Examples: Header (nav + logo + Button), Modal (overlay + Card + Button + SidePanel), Footer
- Rule: An organism composes molecules and atoms. It represents a distinct page section.

### Atomic Level Checklist

- [ ] Component is classified as Atom, Molecule, or Organism — not left undefined
- [ ] Classification matches the complexity of the component (a button with an icon is still an atom, not a molecule)
- [ ] Composition pattern is correct — atoms do not embed other atoms by reference (they use primitives)
- [ ] The component does not duplicate an existing GDS component at the same atomic level
- [ ] If the component is a new organism, all sub-molecules and atoms it composes are already in GDS or are being added simultaneously

### Composition Checklist

- [ ] Components are composed from existing GDS tokens and atoms, not recreated from scratch
- [ ] Sub-components use GDS variants (e.g., using `Button/Primary` rather than a custom styled button inside a molecule)
- [ ] Icon usage references GDS icon tokens rather than embedded SVGs

---

## Criterion 4: Responsive Behaviour

**Objective:** Confirm that the design handles all breakpoints and reflows correctly.

### GDS Breakpoint Reference

| Breakpoint | Token | Width | Layout |
|-----------|-------|-------|--------|
| Mobile | `bp/mobile` | < 768px | Single column, stacked layout |
| Tablet | `bp/tablet` | 768px – 1024px | Adaptive layout |
| Desktop | `bp/desktop` | > 1024px | Full layout |

### Responsive Checklist

**Desktop (> 1024px):**
- [ ] Component renders at intended dimensions with correct spacing
- [ ] Multi-column layouts display correctly
- [ ] No overflow or clipping on standard 1280px and 1440px viewports

**Tablet (768px – 1024px):**
- [ ] Layout adapts — multi-column may collapse to 2-column or stack
- [ ] Touch targets are accessible (minimum 44x44px — see Accessibility skill)
- [ ] No horizontal scroll introduced

**Mobile (< 768px):**
- [ ] Single-column layout on 375px (iPhone SE) and 390px (iPhone 14) widths
- [ ] Text does not truncate unexpectedly
- [ ] Buttons and interactive elements span full width where appropriate
- [ ] No fixed-width elements that would cause horizontal scroll

**Fluid behaviour:**
- [ ] Spacing scales correctly between breakpoints — no sudden jumps
- [ ] Typography scales or stays legible at all breakpoints
- [ ] Images and media have defined aspect ratios or graceful fallback behaviour

---

## Criterion 5: Interaction States

**Objective:** Verify that all required interaction states are designed and visually distinct.

### Required States by Component Type

**All interactive components MUST have these states:**

| State | Required? | Visual Change |
|-------|-----------|---------------|
| Default | Always | Base appearance |
| Hover | Interactive elements only | Visual feedback — colour shift, underline, or elevation |
| Pressed / Active | Clickable elements | Depressed or darkened appearance |
| Focus | All interactive elements | Visible focus ring — must meet 3:1 contrast |
| Disabled | When a disabled state is valid | Reduced opacity or muted colours; no interaction |

**Additional states by type:**

**Buttons (all variants):**
- [ ] Default, Hover, Pressed, Focus, Disabled
- [ ] Loading state (if the button can trigger async operations)

**Form inputs (TextInput, SelectInput, TextArea, etc.):**
- [ ] Default, Hover, Focus, Filled, Error, Disabled
- [ ] Success state if the input validates in real time

**Checkboxes and RadioButtons:**
- [ ] Unchecked Default, Unchecked Hover, Unchecked Focus
- [ ] Checked Default, Checked Hover, Checked Focus
- [ ] Indeterminate (Checkbox only, if applicable)
- [ ] Disabled variants for both checked and unchecked

**Toggles (ToggleSwitch):**
- [ ] Off Default, Off Hover, Off Focus
- [ ] On Default, On Hover, On Focus
- [ ] Disabled (off and on)

**Links:**
- [ ] Default, Hover, Visited, Focus

**Modals, SidePanels, Tooltips:**
- [ ] Closed state (showing the trigger)
- [ ] Open state
- [ ] Focus trap visible (focus stays within the overlay)

### Focus Ring Specification

GDS focus rings MUST:
- Be a 2px solid outline
- Use the `Border/Focus` token colour
- Have 2px offset from the component edge
- Achieve minimum 3:1 contrast ratio against the surrounding background

- [ ] Focus ring is present on ALL interactive elements
- [ ] Focus ring uses `Border/Focus` token, not a custom colour
- [ ] Focus ring is NOT removed (no `outline: none` without a replacement)

---

## Criterion 6: Visual Consistency

**Objective:** Confirm that the design is visually cohesive with existing GDS components at the same atomic level.

### Visual Consistency Checklist

**Elevation and shadow:**
- [ ] Shadow tokens are used where elevation is needed — not custom `box-shadow` values
- [ ] Elevation levels are consistent with existing components at similar hierarchy (e.g., Modal uses the same elevation token as other overlay components)

**Icon usage:**
- [ ] Icons are from the GDS icon set — not custom SVGs unless the component is a new icon (W7)
- [ ] Icon sizes follow the GDS icon scale (16px, 20px, 24px)
- [ ] Icon colour uses a text or icon token — not hardcoded

**Component proportions:**
- [ ] Component height aligns to the 8px grid at all sizes
- [ ] Button heights match GDS button height scale: small (32px), medium (40px), large (48px)
- [ ] Input heights match the GDS input scale: standard (44px), large (52px)
- [ ] Touch targets meet the 44x44px minimum (evaluated fully in the accessibility review)

**Brand alignment:**
- [ ] The design reads as Ticketmaster — Neptune blue for primary CTAs, Cosmos for body text, correct Averta font
- [ ] No competing brand or custom colour palette introduced without a documented exception
- [ ] Imagery and illustration style matches the Ticketmaster Marketplace visual language

---

## Criterion 7: Spacing Grid

**Objective:** Verify that all spacing in the design follows the 8px baseline grid using GDS spacing tokens.

### Spacing Grid Rules

1. All padding, margin, and gap values MUST be multiples of 4px
2. Named spacing tokens (lounge through epic) MUST be used — not raw pixel values
3. Spacing must be consistent between similar elements (e.g., all card paddings use `auditorium`)
4. Optical adjustments that break the grid are NOT permitted — solve the visual problem with the correct token instead

### Spacing Audit Process

For each component in the design, check:

**Internal spacing (within the component):**
- [ ] Padding (top, right, bottom, left) uses spacing tokens
- [ ] Gap between child elements uses spacing tokens
- [ ] Icon-to-label gap uses `lounge` (4px) or `club` (8px)

**External spacing (margin, positioning relative to siblings):**
- [ ] Component-to-component spacing uses `arena` (24px) or larger tokens
- [ ] Section separation uses `stadium` (32px) or larger

**Dimension values:**
- [ ] Width and height values are multiples of 8px where possible
- [ ] Minimum heights (e.g., button height) align to grid: 32px, 40px, 48px, 52px, 56px

**Grid violations — FAIL immediately:**
- Any spacing value that is NOT a multiple of 4px (e.g., 5px, 10px, 14px, 15px, 18px)
- Any spacing value applied as a raw number without a corresponding token
- "Almost right" values that were clearly intended to be grid-aligned (e.g., 17px instead of 16px)

---

## Criterion 8: Component Template Structure

**Objective:** Verify that the design documentation follows the 14-section GDS component template, and that the Figma component is structured to support documentation in all 14 sections.

### The 14-Section GDS Component Template

Every GDS component MUST be documentable using this structure. The design MUST include sufficient information to complete each section.

| Section | Required Content | Design Must Provide |
|---------|-----------------|---------------------|
| 1. Overview | Purpose, when to use, when not to use | Clear single-purpose design with defined use context |
| 2. Variants | All visual variants as a table | All variants must be designed |
| 3. States | Default, hover, pressed, disabled, focus | All states must be designed |
| 4. Properties | Design properties and values | All design decisions documented |
| 5. Styling | Typography, spacing, colours, elevation | All values traceable to tokens |
| 6. Accessibility | WCAG compliance, keyboard nav, ARIA | Accessibility reviewed (see accessibility-review skill) |
| 7. Do's and Don'ts | Usage guidance with examples | Usage examples exist in the design |
| 8. CSS Custom Properties | CSS variable definitions | Token names documented |
| 9. Tailwind Configuration | Tailwind utility class mappings | Token-to-class mapping possible |
| 10. Figma Variables | Token references from Figma | Figma variables applied to layers |
| 11. Related Components | Links to related GDS components | Related components identified |
| 12. Changelog | Version history | Initial version noted |
| 13. Component Anatomy | Named parts/layers | Layer names in Figma are descriptive |
| 14. Responsive Specifications | Behaviour at all breakpoints | Desktop, tablet, and mobile frames exist |

### Template Completeness Checklist

- [ ] Component has a defined, singular purpose (Sections 1, 7)
- [ ] All visual variants are designed and named (Section 2)
- [ ] All interaction states are designed (Section 3)
- [ ] Every design property maps to a GDS token (Sections 4, 5, 8, 9, 10)
- [ ] Accessibility behaviour is defined (Section 6) — full review via accessibility-review skill
- [ ] Related GDS components are identified (Section 11)
- [ ] Figma layer names are descriptive and match anatomy names (Section 13)
- [ ] Desktop, tablet, and mobile frames exist (Section 14)

---

## Criterion 9: Figma MCP Verification

**Objective:** When Figma MCP tools are available, read the actual design data and validate against the documented standards — do not rely on visual inspection alone.

### When to Use Figma MCP

Use Figma MCP tools whenever:
- A Figma file URL or node ID is available
- The review is for a component being added to the Figma library
- The review is for a bug fix that changes Figma library instances

### MCP Verification Workflow

**Step 1: Get the design data**

```
1. Get node ID:
   - Ask user to select the component in Figma, then use figma_get_selection
   - OR extract node-id from the Figma URL (?node-id=X:Y)

2. Read component structure:
   - figma_get_component (nodeId) → component properties, variants, structure

3. Read design tokens in use:
   - figma_get_variables (format='filtered') → all variables/tokens in the file

4. Read styles:
   - figma_get_styles → all colour, text, and effect styles
   - CRITICAL: Verify remote=true for library styles
   - CRITICAL: Source file must be "Marketplace Global Design System"
```

**Step 2: Cross-reference against GDS documentation**

```
1. Search for the component in GDS docs:
   - search_gds (query=componentName)

2. Get the official component specification:
   - get_component_docs (component=componentName)

3. Verify each token against the official value:
   - get_design_token (token=tokenName)
```

**Step 3: Document findings**

For each discrepancy between the Figma design and the GDS specification, document:
- What was found in Figma
- What the GDS spec requires
- Whether this is a FAIL or a documented exception

### MCP Verification Checklist

- [ ] figma_get_component called and component structure reviewed
- [ ] figma_get_variables called and token bindings verified
- [ ] figma_get_styles called — all colour styles have `remote: true`
- [ ] All colour style sources verified as "Marketplace Global Design System"
- [ ] search_gds and get_component_docs called to get official GDS spec
- [ ] get_design_token called for each token used
- [ ] All deviations documented

**CRITICAL: Any local colour style (remote: false) is an automatic FAIL.**
Local styles break when the GDS Figma library updates — they must be replaced with library styles before the design advances.

---

## Output: Design Review Report

Produce this report after completing all nine criteria:

```markdown
## GDS Design Review Report

**Component:** {ComponentName}
**Atomic level:** Atom / Molecule / Organism
**Workflow:** W1 / W2 / W3 / W4 / W7 / W8 / W9
**Figma node ID:** {ID or "Not available"}
**Reviewed by:** {Name / Claude instance}
**Date:** {Date}

---

### Summary

| Criterion | Status | Issues Found |
|-----------|--------|-------------|
| 1. Design Token Compliance | PASS / FAIL | {N} issues |
| 2. Token Name Validation | PASS / FAIL | {N} issues |
| 3. Atomic Design Principles | PASS / FAIL | {N} issues |
| 4. Responsive Behaviour | PASS / FAIL | {N} issues |
| 5. Interaction States | PASS / FAIL | {N} issues |
| 6. Visual Consistency | PASS / FAIL | {N} issues |
| 7. Spacing Grid | PASS / FAIL | {N} issues |
| 8. Component Template Structure | PASS / FAIL | {N} issues |
| 9. Figma MCP Verification | PASS / FAIL / SKIPPED | {N} issues |

**Overall result:** PASS / FAIL

---

### Issues Found

#### FAIL — {Criterion Name}
**Issue:** {Description of what was found}
**Standard:** {The GDS standard that was not met}
**Recommendation:** {What must be changed to pass}
**Severity:** Blocker / Major / Minor

[Repeat for each issue]

---

### Recommendations

1. {Recommendation 1 — specific action with token or standard reference}
2. {Recommendation 2}
3. {Recommendation 3}

---

### Approved Deviations

| Deviation | Justification | Approved By |
|-----------|--------------|------------|
| {Description} | {Reason} | {Name / Pending} |

---

### Next Steps

- [ ] Resolve all Blocker issues before advancing
- [ ] Resolve Major issues before publishing to Figma library
- [ ] Resolve Minor issues before shipping to production
- [ ] Re-run design review after changes if any FAIL criteria found
- [ ] Proceed to accessibility-review skill
- [ ] Proceed to impact-analysis skill (if not already completed)
```

---

## Common Failures and How to Fix Them

| Failure | Root Cause | Fix |
|---------|------------|-----|
| Raw hex value used instead of token | Designer applied colour directly | Replace with the named token in Figma variable binding |
| Spacing is 10px (not on grid) | Estimated spacing | Change to `club` (8px) or `hall` (12px) |
| Missing disabled state | State not designed | Design the disabled state using `Text/Disabled` and reduced opacity |
| Focus ring missing | Not considered in initial design | Add 2px `Border/Focus` outline with 2px offset |
| Atom composes another atom by reference | Structural misunderstanding | Use HTML primitives inside atoms; composition happens at molecule level |
| Mobile frame missing | Only desktop was designed | Add 375px mobile frame and adapt the layout |
| Local Figma colour style | Style was created in the consumer file | Detach and relink to the GDS Figma library style |
| Font weight 500 used | Not in GDS weight scale | Change to 400 (regular) or 600 (semibold) |

---

## Success Criteria

The design review is complete when:

- [ ] All nine criteria evaluated (not skipped)
- [ ] Every colour traced to a named GDS token
- [ ] Every spacing value confirmed as a multiple of 4px with a named token
- [ ] Atomic level confirmed and justified
- [ ] Desktop, tablet, and mobile responsive frames reviewed
- [ ] All required interaction states present and visually distinct
- [ ] Focus ring present on all interactive elements
- [ ] Visual consistency checked against existing GDS components
- [ ] 14-section template completeness assessed
- [ ] Figma MCP verification completed if Figma access is available
- [ ] Design Review Report produced
- [ ] All FAIL items logged with specific remediation steps
- [ ] Overall PASS or FAIL result declared
