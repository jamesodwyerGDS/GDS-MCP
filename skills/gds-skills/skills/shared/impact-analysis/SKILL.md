---
name: gds:impact-analysis
description: Assess the cross-product impact of a proposed GDS change. Identifies affected products and teams, maps component dependencies, evaluates breaking changes, determines versioning requirements, and produces a structured impact assessment with risk rating. Used before shipping any variant, bug fix, component addition, or content change.
triggers:
  - "new variant"
  - "add to GDS"
  - "bug fix"
  - "content change"
  - "breaking change"
  - "assess impact"
  - "impact analysis"
  - "who uses this component"
  - "what would break"
  - "version bump"
used_by:
  - W2 (new variant)
  - W3 (add to GDS)
  - W4 (bug fix)
  - W9 (content change)
---

# GDS Impact Analysis

## Overview

Before any change ships in the Global Design System, an impact analysis is REQUIRED. Changes to shared components cascade across multiple products — ICCP Frontend, Microflex, and Resale Checkout all consume the same `@ticketmaster/global-design-system` package. A seemingly minor visual tweak can silently break layouts, fail accessibility checks, or trigger unexpected regressions in production.

**Core principle:** You have NOT completed an impact analysis until you have identified every product that consumes the component, every other component that depends on it, and every Figma library instance that would be affected. Gut feeling is not analysis.

## When to Use

**REQUIRED before:**
- Adding a new variant to an existing component
- Adding a new component to GDS
- Fixing a bug that changes visual output, DOM structure, or API surface
- Changing copy, labels, or string content used across products
- Modifying design tokens that a component consumes
- Deprecating or removing a component

**Skip only when:**
- The change is purely internal (refactoring with zero output change, verified by tests)
- The change is to documentation only, with no code or token modification
- A complete impact analysis was performed in the same sprint and nothing has changed since

## The Iron Law

```
NO CHANGE SHIPS WITHOUT AN IMPACT ASSESSMENT
```

**Violations:**
- "It's just a colour tweak" (not validated against all consumers)
- "Only one team uses this" (not verified via dependency scan)
- "The tests still pass" (tests pass but visual regression may exist)
- "It's a minor version" (minor version still requires assessment)
- "We'll check after the PR" (too late — assessment must precede the PR)

All of these mean: Stop. Run the impact analysis now.

---

## Five-Stage Impact Analysis Framework

```
STAGE 1: Component Identification
         ↓
STAGE 2: Consumer Mapping
         ↓
STAGE 3: Dependency Graph
         ↓
STAGE 4: Breaking Change Assessment
         ↓
STAGE 5: Risk Rating & Versioning
         ↓
       OUTPUT: Impact Assessment Report
```

---

## Stage 1: Component Identification

**Objective:** Establish precisely what is changing and at what level.

### Define the Change

Document the following before proceeding:

| Field | Value |
|-------|-------|
| Component name | e.g., `Button` |
| Atomic level | Atom / Molecule / Organism |
| Change type | Variant / Bug fix / Token / Content / API / Removal |
| Change description | One-sentence summary of what changes |
| Figma node ID | If available |
| Storybook story path | e.g., `Components/Button` |
| GDS package path | e.g., `src/components/Button` |

### Change Classification

Classify the change into one of these categories:

**Visual-only change** — Output changes but API (props) does not change
- Example: adjusting padding from `auditorium` (16px) to `hall` (12px)

**Behavioural change** — Interaction, state, or keyboard behaviour changes
- Example: altering focus ring behaviour or hover transition timing

**API change** — Props, types, or exported interfaces change
- Example: renaming `variant="primary"` to `variant="brand"`, adding a required prop

**Token change** — Design tokens consumed by the component change
- Example: colour token `Neptune` value changes from `#024DDF` to `#0250E8`

**Content change** — Hardcoded strings, ARIA labels, or default text changes
- Example: default button label or icon `aria-label` changes

**Structural change** — DOM structure or component composition changes
- Example: wrapping element changes from `<span>` to `<div>`

---

## Stage 2: Consumer Mapping

**Objective:** Identify every team, product, and codebase that directly uses the component.

### Known GDS Consumer Products

Always check all three primary consumers:

| Product | Repository | Team | Slack Channel |
|---------|-----------|------|---------------|
| ICCP Frontend | `iccp-master` | ICCP | #iccp-frontend |
| Microflex | Microflex repo | Microflex | #microflex |
| Resale Checkout | Resale repo | Checkout | #resale-checkout |

### Consumer Discovery Steps

**Step 1: Search the GDS codebase**

Locate the component's export in the GDS package:
- File path: `src/components/{ComponentName}/index.ts`
- Package export: `@ticketmaster/global-design-system`
- Confirm the exact export name (some components have legacy aliases)

**Step 2: Search consumer codebases for import usage**

For each consumer repository, search for:
```
import { ComponentName } from '@ticketmaster/global-design-system'
import { ComponentName } from '@gds/react'
```

Document each file that imports the component.

**Step 3: Check Figma library usage**

If Figma MCP tools are available:
- Use `figma_get_component` to check how widely the component is published
- Use `figma_get_styles` to identify files consuming the component's tokens
- Note how many published instances exist in consumer Figma files

**Step 4: Check Storybook**

Review `src/components/{ComponentName}/__stories__/` to understand:
- How many story variants exist (each represents a usage pattern)
- Whether any stories use the component as a building block for others
- Whether integration examples exist that combine multiple components

### Consumer Map Output

```
Component: {ComponentName}
Direct consumers:
  - ICCP Frontend: {N} files, {N} usages
  - Microflex: {N} files, {N} usages
  - Resale Checkout: {N} files, {N} usages

Figma instances: {N} published instances across {N} files
Storybook stories: {N} stories
```

---

## Stage 3: Dependency Graph

**Objective:** Identify every GDS component that consumes the affected component, and every component that the affected component consumes.

### Upstream Dependencies (components that USE this component)

Molecules and organisms are built from atoms. If you change an atom, the molecules that compose it are also affected.

For each GDS component, check whether it imports the affected component:
```
src/components/*/index.tsx
src/components/*/index.ts
```

Document the full upstream chain:
```
Affected: Button (atom)
  Used by: PaginationButton (molecule)
  Used by: Modal (organism) — via PaginationButton
  Used by: Header (organism) — directly
```

### Downstream Dependencies (components this component USES)

If the affected component itself composes others, changes to the downstream components may trigger cascading failures.

Document the full downstream chain:
```
Affected: Modal (organism)
  Composes: Button (atom)
  Composes: SidePanel (molecule)
  Composes: Toast (atom)
```

### Token Dependencies

If the change involves design tokens, identify every component and product that consumes those specific tokens:

GDS token categories to check:
- **Colour tokens**: Neptune (#024DDF), Cosmos (#121212), Earth (#048851), Mars (#EB0000), and semantic colour scales
- **Spacing tokens**: lounge (4px), club (8px), hall (12px), auditorium (16px), arena (24px), stadium (32px), festival (48px), epic (64px)
- **Typography tokens**: Averta font, weight 900/400/600, uppercase heading styles
- **Border radius tokens**: 4px standard, 24px pill
- **Shadow/elevation tokens**

For each affected token, search across all components in `src/components/` to find every consumer.

---

## Stage 4: Breaking Change Assessment

**Objective:** Determine whether the change is breaking for each consumer type.

### Breaking Change Criteria

A change IS breaking if any of the following are true:

**For developers (API consumers):**
- A prop is renamed, removed, or changes its accepted type
- Default prop values change in a way that alters rendered output without opting in
- The component's exported TypeScript interface changes in a non-additive way
- DOM structure changes in a way that CSS selectors targeting internal nodes would break
- The component no longer accepts children where it previously did

**For designers (Figma consumers):**
- Component name or variant name changes in the Figma library
- Layer structure changes in a way that breaks auto-layout in consumer files
- Design token values change (colour, spacing, radius) visibly
- Published instance properties change (adding a required boolean property)

**For accessibility:**
- ARIA roles, labels, or landmark regions change
- Keyboard navigation order or behaviour changes
- Focus management changes
- Screen reader announcement copy changes

**For visual regression:**
- Any change to a token value that affects rendered pixels
- Any change to spacing, sizing, or colour in the rendered output
- Any change that affects how the component responds to viewport breakpoints

### Breaking Change Matrix

Complete this matrix for the proposed change:

| Consumer Type | Breaking? | Severity | Affected Instances | Migration Path |
|--------------|-----------|----------|-------------------|----------------|
| ICCP Frontend — developers | Yes / No | High / Med / Low | {N} files | {description} |
| Microflex — developers | Yes / No | High / Med / Low | {N} files | {description} |
| Resale Checkout — developers | Yes / No | High / Med / Low | {N} files | {description} |
| Figma library consumers | Yes / No | High / Med / Low | {N} instances | {description} |
| Storybook stories | Yes / No | High / Med / Low | {N} stories | {description} |
| Accessibility contract | Yes / No | High / Med / Low | All consumers | {description} |

### Visual Impact Scope

Count how many distinct user-facing pages or flows are affected:

| Product | Pages/Flows Affected | User Traffic Level |
|---------|---------------------|-------------------|
| ICCP Frontend | {N} | High / Med / Low |
| Microflex | {N} | High / Med / Low |
| Resale Checkout | {N} | High / Med / Low |

---

## Stage 5: Risk Rating and Versioning

**Objective:** Assign a risk level to the rollout and determine the correct semantic version bump.

### Risk Level Definitions

**CRITICAL risk:**
- Change affects a component used on high-traffic checkout or payment flows
- Change is a breaking API change affecting all consumers simultaneously
- Change removes a component with no migration path
- Change fails accessibility requirements in production

**HIGH risk:**
- Change is visually breaking for 2+ consumer products
- Change requires coordinated migration across multiple teams
- Change affects a token used by 10+ components
- Change alters keyboard navigation or ARIA behaviour

**MEDIUM risk:**
- Change is visually breaking for 1 consumer product
- Change requires migration but is isolated to one team
- Change affects a token used by 2-9 components
- Change is purely additive but affects a frequently-used component

**LOW risk:**
- Change is purely additive (new prop with a safe default, new variant)
- Change is visual-only in a low-traffic flow
- Change is isolated to internal documentation or types
- Change is a bug fix that restores previously documented behaviour

### Versioning Recommendation

| Change Type | Breaking? | Recommended Version Bump |
|-------------|-----------|--------------------------|
| Remove a component or prop | Yes | MAJOR |
| Rename a component or prop | Yes | MAJOR |
| Change default behaviour | Yes | MAJOR |
| Change DOM structure that breaks CSS | Yes | MAJOR |
| Add a new required prop | Yes | MAJOR |
| Change visual output of existing variant | Maybe | MINOR (document in changelog) |
| Add a new variant or prop (optional, backwards-compatible) | No | MINOR |
| Fix a bug (restores documented behaviour) | No | PATCH |
| Fix a typo in a string | No | PATCH |
| Update internal implementation only | No | PATCH |
| Add a new component to GDS | No | MINOR |

**GDS versioning policy:**
- MAJOR: Must be coordinated across all consumer teams before release; requires deprecation notice in previous MINOR
- MINOR: Communicated to #global-design-system with changelog entry and migration notes
- PATCH: Released continuously; consumers notified via automated changelog

### Rollout Strategy

Based on risk level, recommend one of the following:

**Staged rollout (CRITICAL/HIGH risk):**
1. Release under a feature flag or new token alias
2. Migrate one consumer product at a time
3. Hold a cross-team migration sync
4. Monitor for regressions before proceeding to the next consumer

**Coordinated rollout (MEDIUM risk):**
1. Notify all consumer teams via #global-design-system with a migration guide
2. Release to staging across all consumers simultaneously
3. Allow a 1-sprint migration window before merging to main
4. Monitor Storybook visual regression tests

**Standard rollout (LOW risk):**
1. Release with full changelog entry
2. Notify via #global-design-system
3. No migration window required

---

## Output: Impact Assessment Report

After completing all five stages, produce the following report:

```markdown
## GDS Impact Assessment Report

**Component:** {ComponentName}
**Change type:** {Visual / Behavioural / API / Token / Content / Structural}
**Proposed change:** {One-sentence description}
**Assessed by:** {Name / Claude instance}
**Date:** {Date}

---

### Consumer Summary

| Product | Files Using Component | Breaking? | Severity |
|---------|----------------------|-----------|----------|
| ICCP Frontend | {N} | Yes / No | High / Med / Low |
| Microflex | {N} | Yes / No | High / Med / Low |
| Resale Checkout | {N} | Yes / No | High / Med / Low |
| Figma library | {N} instances | Yes / No | High / Med / Low |

**Total affected consumers:** {N} products, {N} pages/flows

---

### Component Dependency Chain

**Upstream (components that use this component):**
- {ComponentName} → used by {List}

**Downstream (components this component uses):**
- {ComponentName} → uses {List}

**Token dependencies:**
- {Token name}: used by {N} additional components

---

### Breaking Changes

| Change | Breaking for | Severity | Migration Required |
|--------|-------------|----------|--------------------|
| {description} | {consumer} | High / Med / Low | Yes / No |

**Migration path:** {Description, or "None required"}

---

### Risk Assessment

**Overall risk level:** CRITICAL / HIGH / MEDIUM / LOW

**Justification:** {1-2 sentences explaining the risk rating}

**Rollout strategy:** Staged / Coordinated / Standard

---

### Versioning Recommendation

**Recommended bump:** MAJOR / MINOR / PATCH
**New version:** {e.g., 3.0.0 / 2.5.0 / 2.4.1}
**Changelog entry required:** Yes / No

**Changelog draft:**
```
## {version} — {Date}

### {Changed / Added / Fixed / Breaking}
- {Component}: {Description of change}
  - **Migration:** {Steps for consumers, or "No migration required"}
```

---

### Recommended Actions Before Shipping

- [ ] Notify consumer teams via #global-design-system
- [ ] Update Storybook stories to reflect the change
- [ ] Update Figma library and re-publish instances
- [ ] Write or update visual regression tests
- [ ] Update GDSM documentation for the component
- [ ] Create migration guide (if breaking)
- [ ] Coordinate with {team names} on migration timeline
- [ ] Add deprecation warning (if MAJOR bump in a MINOR release)

---

### Sign-off Required

| Role | Person | Status |
|------|--------|--------|
| GDS Lead | {Name} | Pending |
| Consumer team lead (ICCP) | {Name} | Pending (if HIGH/CRITICAL) |
| Consumer team lead (Microflex) | {Name} | Pending (if HIGH/CRITICAL) |
| Accessibility reviewer | {Name} | Pending (if accessibility impact) |
```

---

## Red Flags — Stop and Reassess

These thoughts signal that the analysis is incomplete:

- "Only designers use this" — developers also consume the same component
- "We can do the migration later" — migration must be planned before shipping
- "It's just a patch" — patches still require consumer identification
- "Nobody uses that prop" — verify via codebase search, not assumption
- "The Figma library won't need updating" — any visual change requires a Figma update
- "Let's check the impact after the PR is merged" — too late

**All of these mean:** Return to Stage 2 and complete the consumer mapping properly.

---

## Common Pitfalls

| Assumption | Reality |
|------------|---------|
| "It's a small change" | Small changes to shared tokens cascade across all consumers simultaneously |
| "The tests pass, so nothing broke" | Unit tests do not catch visual regressions or Figma library breakage |
| "We only have three consumers" | Three products means three teams to coordinate — that is significant |
| "It's a new variant, nothing breaks" | New variants may change component width/height in auto-layout Figma frames |
| "Token values are internal" | Token values determine rendered pixels; all visual changes are breaking for designers |
| "I know which teams use it" | Codebase search always finds usages that memory misses |

---

## Success Criteria

The impact analysis is complete when:

- [ ] Component identified with change type and atomic level
- [ ] All three consumer products searched for direct usage
- [ ] Figma library instance count obtained
- [ ] Upstream component dependency chain documented
- [ ] Downstream token dependency chain documented
- [ ] Breaking change matrix completed for all consumer types
- [ ] Affected pages and flows counted per product
- [ ] Risk level assigned with written justification
- [ ] Semantic version bump recommended
- [ ] Rollout strategy selected and documented
- [ ] Impact Assessment Report produced
- [ ] Required sign-offs identified
- [ ] Pre-ship action checklist populated
