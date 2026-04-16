---
name: gds:engineering-build
description: GDS engineering implementation skill. Handles component implementation, variant additions, bug fixes, icon integration, and content changes following GDS conventions. Use when building React components, adding variants, fixing bugs, adding icons, or making UX/content changes in the GDS codebase at /Users/james.odwyer/gds. Invoked by W1 (new component), W2 (new variant), W3 (add to GDS), W4 (bug fix), W7 (new icon), W8 (UX audit), W9 (content change).
triggers:
  - "implement the component"
  - "build the component"
  - "write the code"
  - "engineering implementation"
  - "add variant"
  - "fix the bug"
  - "add the icon"
  - "update the component"
  - "content change"
  - "UX change"
  - "ready to build"
used_by:
  - W1 (new component)
  - W2 (new variant)
  - W3 (add to GDS)
  - W4 (bug fix)
  - W7 (new icon)
  - W8 (UX audit)
  - W9 (content change)
---

# GDS Engineering Build

## Overview

This skill drives all engineering implementation work for the Global Design System (GDS) at Ticketmaster. It translates design specifications and requirements from upstream agents into production-ready React components, following the established patterns in the GDS codebase at `/Users/james.odwyer/gds`.

The GDS is a shared component library (`@ticketmaster/global-design-system`) built with:
- **React 18** with TypeScript (strict mode, `isolatedModules`)
- **styled-components v5** for all styling — never raw CSS values, always design tokens
- **Storybook 10** (`@storybook/react-webpack5`) for component development and documentation
- **Jest 30** with `@testing-library/react` for unit testing
- **SVGO 4** + **pixo** for SVG/icon processing
- **ESLint 9** (flat config) with `jsx-a11y`, `import`, `filenames/match-exported` rules enforced at zero warnings

---

## Prerequisites

Before starting, confirm you have received from the upstream agent:

- [ ] Component name and purpose
- [ ] Design specification (Figma link or written spec)
- [ ] List of variants and interaction states to implement
- [ ] Responsive requirements (mobile / tablet / desktop breakpoints)
- [ ] Accessibility requirements (ARIA roles, keyboard nav, screen reader behaviour)
- [ ] For bug fixes: a clear reproduction case and the expected correct behaviour
- [ ] For icons: the source SVG file(s)

If any of these are missing, request them before proceeding.

---

## Required Workflow

**Follow these steps in order. Do not skip steps.**

---

### Step 1: Assess Feasibility and Understand Existing Patterns

Before writing a single line of code, orient yourself in the codebase.

**Read the existing component most similar to what you are building:**

```
Read /Users/james.odwyer/gds/src/components/<ClosestComponent>/index.tsx
Read /Users/james.odwyer/gds/src/components/<ClosestComponent>/index.styles.ts  (if present)
Read /Users/james.odwyer/gds/src/components/<ClosestComponent>/__test__/index.spec.tsx
Read /Users/james.odwyer/gds/src/components/<ClosestComponent>/__stories__/index.stories.tsx
```

Use the `NewComponentTemplate` at `/Users/james.odwyer/gds/src/components/NewComponentTemplate/` as the authoritative starting point for brand-new components.

**For new variants on existing components**, read the full existing component before touching anything.

**Answer these questions before proceeding:**

1. Can this be built by extending an existing component? (prefer `as` prop / composition over duplication)
2. Are all required design tokens available in `../../dimensions` and `../../themes/types`? (check `spacing`, `textStyle`, `iconSize`, `elevation`, `lineHeight`, `minTapSize`)
3. Does a similar interaction pattern exist elsewhere? (check `Button`, `Accordion`, `Checkbox`)
4. Does the implementation require a new dependency? (avoid unless essential — document your reasoning if required)

**For bug fixes only**, reproduce the failing behaviour in the existing `__test__/index.spec.tsx` first. Write a failing test that pinpoints the defect before touching the implementation.

---

### Step 2: Set Up File Structure

GDS follows strict directory and file naming conventions. Every component must follow this layout exactly:

```
src/components/<ComponentName>/
  index.tsx                          # Main component (required)
  index.styles.ts                    # styled-components (required if styles exist)
  types.ts                           # Shared types if complex (optional)
  <SubComponent>.tsx                 # Named sub-components if needed (optional)
  __test__/
    index.spec.tsx                   # Jest unit tests (required)
  __stories__/
    index.stories.tsx                # Storybook stories (required)
```

**Naming rules enforced by ESLint `filenames/match-exported`:**
- File name must match the default export name exactly
- Use PascalCase for component files (`AlertBox.tsx`)
- Use `index.tsx` as the main entry point for each component directory

**For icons**, the source SVG goes in `src/svg/with-themes/src/` and is processed by the build pipeline. Do not manually create icon component files — use the build commands instead (see Step 6).

---

### Step 3: Implement the Component

#### 3a. TypeScript Props Interface

Define all props with explicit TypeScript types. Every public prop requires a JSDoc comment explaining its purpose. Follow the pattern from the Button component:

```tsx
"use client";
import React, { ComponentPropsWithoutRef } from "react";
import styled from "styled-components";
import { spacing, textStyle } from "../../dimensions";

type Variant = "primary" | "secondary";  // Use string unions for variant enums

type Props = {
  /**
   * Controls the visual variant of the component.
   * @default "primary"
   */
  variant?: Variant;
  /** Content rendered inside the component. */
  children: React.ReactNode;
} & ComponentPropsWithoutRef<"div">;  // Extend the native HTML element props
```

**TypeScript rules (enforced by tsconfig strict mode):**
- `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns` are all `true`
- Use `type` not `interface` — enforced by `@typescript-eslint/consistent-type-definitions`
- Prefix styled-component transient props with `$` (e.g., `$variant`, `$isLoading`) to prevent them from being forwarded to the DOM

#### 3b. Design Tokens — Never Raw Values

All visual values must come from GDS design tokens. Raw pixel values, colour hex codes, and hardcoded strings are not permitted.

| What you need | Where to import from |
|---|---|
| Spacing | `import { spacing } from "../../dimensions"` — use named tokens like `spacing.club`, `spacing.auditorium`, `spacing.hall` |
| Typography | `import { textStyle } from "../../dimensions"` — use `textStyle.rainier`, `textStyle.boising`, etc. |
| Elevation / shadows | `import { elevation } from "../../dimensions"` — use `elevation.level1`, `elevation.level2` |
| Icon sizes | `import { iconSize } from "../../dimensions"` — use `iconSize.viewBox` |
| Line height | `import { lineHeight } from "../../dimensions"` |
| Min tap size | `import { minTapSize } from "../../dimensions"` |
| Theme colours | Access via `theme._buttons[variant]`, `theme.status[variant]`, `theme.text.primary`, `theme.base.bg` from `DefaultTheme` |
| Colour modifiers | `import { darker, muted, light, weakest } from "../../colors/modifiers"` |

**Example of a correctly tokenised styled-component:**

```ts
// CORRECT — uses design tokens
const Container = styled.div<{ $variant: Variant }>`
  padding: ${spacing.auditorium};
  background-color: ${({ theme }) => theme.base.bg};
  ${textStyle.rainier};
`;

// WRONG — hardcoded values
const Container = styled.div`
  padding: 16px;
  background-color: #ffffff;
  font-size: 14px;
`;
```

#### 3c. Interaction States

Every interactive component must implement all six states. Map each state to styled-components selectors:

| State | Selector |
|---|---|
| Default | base styles |
| Hover | `&:not(:disabled):hover` |
| Pressed / Active | `&:not(:disabled):active` |
| Disabled | `&:disabled` — also handle `aria-disabled="true"` for link-rendered elements |
| Focus | `&:focus { outline-offset: 4px; }` — never remove the focus ring |
| Loading | Conditional via prop, show `<Spinner>` from `../shared/Spinner`, hide text with `visibility: hidden` not `display: none` |

For link-style components (rendered as `<a>`), implement `aria-disabled="true"` patterns: remove `href`, apply disabled styles, do not set `type`. See `Button/index.tsx` for the reference implementation.

#### 3d. Responsive Behaviour

GDS uses three breakpoints. These are not defined as tokens — use literal values matching the Storybook preview breakpoints:

| Breakpoint | Min-width |
|---|---|
| Mobile (default) | — |
| Tablet | `@media (min-width: 768px)` |
| Desktop | `@media (min-width: 900px)` (typography switches here, per `.storybook/preview.tsx`) |

Use CSS logical properties (`padding-inline-start`, `margin-block-end`) for RTL support. The GDS has `storybook-addon-rtl` installed — designs must work in both LTR and RTL.

#### 3e. Accessibility Requirements

Every component must meet WCAG 2.2 AA. Implement these patterns:

- Add `data-component="<ComponentName>"` and `data-version="0.1.0"` to the root element (per `NewComponentTemplate`)
- Use semantic HTML elements — never use `<div>` for interactive elements
- Ensure `aria-label`, `aria-labelledby`, `aria-describedby` are available as props where relevant
- `aria-live` regions: use `role="status"` for non-urgent announcements, `role="alert"` for urgent ones (see `AlertBox`)
- Keyboard navigation: all interactive elements must be reachable and operable with keyboard only
- Screen reader: test that visible label text is also announced to screen readers
- High contrast mode: add `@media (-ms-high-contrast: active), (forced-colors: active)` styles for critical visual differentiators

#### 3f. Component Data Attributes

Every component root element must include:

```tsx
<Container data-component="ComponentName" data-version="0.1.0">
```

This enables automated testing, analytics, and version tracking across consuming applications.

---

### Step 4: Implement for Icons (W7 workflow only)

For new SVG icons, follow the GDS build pipeline — do not manually create icon components.

**SVG Preparation Checklist:**

Before adding the SVG, verify it meets these requirements. Check against the SVGO config at `/Users/james.odwyer/gds/svgo.config.js`:

- [ ] `viewBox` attribute is present (e.g., `viewBox="0 0 24 24"`)
- [ ] `width` and `height` attributes are removed (SVGO `removeDimensions` handles this)
- [ ] `xmlns` attribute is removed (SVGO `removeXMLNS` handles this)
- [ ] All `fill` attributes are removed (SVGO `removeAttrs` with `attrs: "fill"` handles this) — fill is applied via theme at runtime
- [ ] No hardcoded colour values remain in `stroke` or `style` attributes
- [ ] No unnecessary metadata, comments, or editor-specific attributes
- [ ] Path data uses relative coordinates where possible

**Manual pre-optimisation with SVGO (run before adding to pipeline):**

```bash
cd /Users/james.odwyer/gds
npx svgo --config svgo.config.js -i ./path/to/source.svg -o ./src/svg/with-themes/src/IconName.svg
```

**Add the optimised SVG:**

Place the optimised file at:
```
src/svg/with-themes/src/<IconName>.svg
```

**Run the icon build pipeline:**

```bash
cd /Users/james.odwyer/gds
npm run build:icons
```

This runs: `optimize:svg` → `svg:colours` → `svg:themes` via the `pixo` template, generating a typed React component in `src/icons/dist/`.

**Verify the generated icon component:**

After the build, check the generated file at `src/icons/dist/<IconName>.tsx`. Confirm:
- It accepts `size`, `rotate`, and theme-aware props
- It renders the correct SVG shape
- ARIA attributes: the icon should have `aria-hidden="true"` by default when used decoratively. Add `role="img"` and `aria-label` props if the icon carries semantic meaning.

**Add an icon story** at `src/icons/__stories__/` following the existing icon story pattern if one exists, or in the component story if used within a component.

---

### Step 5: Handle Bug Fixes (W4 workflow only)

Bug fixes follow a strict test-first order:

**5a. Write a failing regression test first.**

In `__test__/index.spec.tsx`, add a test that:
1. Reproduces the exact reported bug condition
2. Asserts the *correct* expected behaviour (what should happen, not what currently happens)
3. Fails before the fix is applied

This is the regression test. It proves the bug exists and will prove it is fixed.

**5b. Implement the minimum change to make the test pass.**

Change only what is necessary. Do not refactor unrelated code in the same commit. Do not change tests to make them pass — fix the implementation.

**5c. Verify no existing tests have regressed.**

Run the full test suite (Step 7) before declaring the fix complete.

---

### Step 6: Write Unit Tests

Unit tests live at `src/components/<ComponentName>/__test__/index.spec.tsx`.

**Import pattern (required):**

```tsx
import React from "react";
import { render, screen, fireEvent } from "../../../test/utils";
import ComponentName from "..";
```

Always import from `../../../test/utils` — this wrapper provides the GDS `ThemeProvider` context required for styled-components theme access.

**Required test coverage — every component needs tests for:**

| Category | What to test |
|---|---|
| Rendering | Renders without crashing; snapshot for default state |
| Props | Each significant prop changes the output correctly |
| Variants | Each visual variant renders correctly (snapshot per variant) |
| States | Disabled state, loading state (if applicable), error state (if applicable) |
| Interactions | Click handlers called, toggle behaviour, controlled vs uncontrolled |
| Keyboard navigation | Tab focus order, Enter/Space activation, Escape dismissal, Arrow key navigation |
| Edge cases | Empty children, very long text, null/undefined optional props |
| Accessibility | `aria-expanded`, `aria-controls`, `aria-labelledby` set correctly; `role` attributes present |

**Test naming convention:**

```tsx
// For simple components
test("Should render as button by default", () => { ... });

// For complex components with multiple concerns
describe("Accordion", () => {
  describe("Basic Rendering", () => {
    it("renders with default props", () => { ... });
  });
  describe("Keyboard Navigation", () => {
    it("navigates forward with ArrowDown", () => { ... });
  });
});
```

**Snapshot tests:**

Use `expect(container).toMatchSnapshot()` for visual regression on the rendered DOM. Create snapshots for: default state, each named variant, disabled state, and loading state.

**Interaction testing pattern:**

```tsx
import { render, screen, fireEvent } from "../../../test/utils";

it("toggles accordion on click", () => {
  render(<MyComponent />);
  const button = screen.getByRole("button", { name: "Toggle" });

  expect(button).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
});
```

---

### Step 7: Write Storybook Stories

Stories live at `src/components/<ComponentName>/__stories__/index.stories.tsx`.

**Required meta configuration:**

```tsx
import type { Meta, StoryObj } from "@storybook/react-webpack5";
import ComponentName from "..";

const meta: Meta<typeof ComponentName> = {
  title: "Components/ComponentName",   // Matches alphabetical sort in Storybook
  component: ComponentName,
  args: {
    // Default args matching the component's prop defaults
  },
  argTypes: {
    // Control types for interactive props
    variant: {
      control: "radio",
      options: ["primary", "secondary"],
    },
  },
};

export default meta;

type Story = StoryObj<typeof ComponentName>;
```

**Required stories — every component needs these named exports:**

| Story name | Purpose |
|---|---|
| `Basic` | Default state with no special props |
| One story per named variant | `Primary`, `Secondary`, `Disabled`, etc. |
| `Disabled` | Explicitly disabled state |
| `Loading` | Loading state if the component has one |
| `RTL` | Right-to-left layout (`globals: { addonRtl: "rtl" }`) |
| `Inverse` | If an inverse/dark variant exists (`globals: { backgrounds: { value: "dark" } }`) |

**For beta components**, add the `tags: ["beta"]` array to `meta`. This triggers the beta badge in Storybook via `storybook-addon-tag-badges`.

**For stories that are visual-only (not for interactive development)**, add `tags: ["!dev"]` to suppress them from the dev stories list.

**The `NewComponentTemplate` is excluded** from Storybook stories by the glob pattern in `.storybook/main.ts`. New component stories are auto-included as soon as the file exists.

---

### Step 8: Run Linting and Type Checks

Run all checks and fix every error before declaring implementation complete. Zero warnings are permitted (`--max-warnings 0`).

```bash
cd /Users/james.odwyer/gds

# TypeScript type checking — fix all type errors
npm run typecheck

# ESLint — fix all lint errors (zero warnings tolerance)
npm run lint:js

# CSS-in-JS lint (styled-components patterns)
npm run lint:css

# All linting combined
npm run lint
```

**Common lint errors to watch for:**

- `filenames/match-exported` — file name must exactly match the default export name
- `import/no-cycle` — do not create circular import chains
- `@typescript-eslint/consistent-type-definitions` — use `type` not `interface`
- `no-console` — `console.log` is an error; `console.warn` is permitted
- `react-hooks/exhaustive-deps` — all `useEffect`/`useCallback` dependencies must be declared

---

### Step 9: Produce Build Summary

After completing the implementation, produce a structured build summary for the downstream QA agent. Include:

```markdown
## Engineering Build Summary

### Component: <ComponentName>

**Workflow type:** W1 / W2 / W3 / W4 / W7 / W8 / W9

### Files Created / Modified
- `src/components/<ComponentName>/index.tsx` — main component
- `src/components/<ComponentName>/index.styles.ts` — styled-components
- `src/components/<ComponentName>/__test__/index.spec.tsx` — unit tests
- `src/components/<ComponentName>/__stories__/index.stories.tsx` — Storybook stories
- (list any additional files)

### Props API
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| ... | ... | ... | ... |

### Variants Implemented
- [ ] Default
- [ ] (list each named variant)
- [ ] Disabled
- [ ] Loading (if applicable)

### Interaction States Implemented
- [ ] Default
- [ ] Hover
- [ ] Pressed / Active
- [ ] Disabled
- [ ] Focus
- [ ] Loading (if applicable)

### Responsive Behaviour
- Mobile: (describe)
- Tablet (768px+): (describe)
- Desktop (900px+): (describe)

### Accessibility Notes
- ARIA roles used: (list)
- Keyboard navigation: (describe)
- Screen reader: (describe)
- RTL: supported / not applicable

### Design Token Usage
- Spacing tokens: (list)
- Typography tokens: (list)
- Theme colour paths: (list)

### Test Coverage
- Unit tests written: X
- Snapshot tests: X
- Interaction tests: X

### Lint / Type Check Status
- [ ] `npm run typecheck` — PASS
- [ ] `npm run lint` — PASS (0 warnings)

### Known Deviations from Design Spec
(List any intentional deviations and the reason)

### Items for QA Attention
(Flag anything that needs extra scrutiny in QA)
```

---

## Output Schema

After completing the implementation, produce a structured output using the following schema. This output is consumed by the downstream QA agent and release workflow.

```yaml
status: complete | blocked
component_path: "src/components/<ComponentName>/index.tsx"
storybook_url: "http://localhost:6060/?path=/story/components-<componentname>--basic"
api_implemented:
  props:
    - name: "<propName>"
      type: "<TypeScript type>"
      default: "<default value>"
      description: "<JSDoc description>"
  events:
    - name: "<eventName>"
      type: "<handler signature>"
  slots:
    - name: "children"
      type: "React.ReactNode"
states_implemented:
  default: true | false
  hover: true | false
  focus: true | false
  pressed: true | false
  disabled: true | false
  error: true | false
  loading: true | false
  skeleton: true | false
token_compliance:
  all_colours_tokenised: true | false
  all_spacing_tokenised: true | false
  all_typography_tokenised: true | false
  hardcoded_values_found: [] # list any violations; empty array means compliant
test_coverage_percent: 0-100
bundle_size_delta: "+Xkb | -Xkb | unchanged"
build_notes: |
  Free-text field. Document:
  - Any deviations from the design spec (with justification)
  - Any new dependencies introduced (with justification)
  - Any items flagged for QA attention
  - Known limitations or follow-up work
blocked_reason: null | "<Reason implementation is blocked>"
```

**Rules for the `status` field:**
- Set `status: complete` only when all required steps have been completed and all linting and type checks pass.
- Set `status: blocked` if any prerequisite is missing, a lint error cannot be resolved, or an upstream decision is needed. Populate `blocked_reason` with a clear description.

---

## Code Quality Checks

Before setting `status: complete`, verify all of the following. Every check must pass — none are optional.

### Token Compliance Audit

Run a manual scan of all styled-components in the files you created or modified:

```bash
# Search for raw hex colour values in component files — must return no results
grep -r "#[0-9a-fA-F]\{3,6\}" src/components/<ComponentName>/

# Search for raw pixel values in styled-components — must return no results for non-breakpoint values
grep -r "[^a-z][0-9]\+px" src/components/<ComponentName>/index.styles.ts
```

Flag any hit as a token compliance violation. The only permitted raw pixel values are the breakpoint media query values (`768px`, `900px`) and border radius values if a token equivalent is not available.

### Linting Checklist

- [ ] `npm run typecheck` — exits 0 with no errors
- [ ] `npm run lint:js` — exits 0 with 0 warnings (`--max-warnings 0`)
- [ ] `npm run lint:css` — exits 0 with no styled-components violations
- [ ] `npm run lint` — combined lint passes with 0 errors and 0 warnings
- [ ] No `@ts-ignore` or `@ts-expect-error` comments added without an explanatory note

### Test Coverage Checklist

- [ ] All new props have at least one test
- [ ] All interaction states have at least one test
- [ ] All keyboard interactions have at least one test
- [ ] Snapshot tests created for default state and each named variant
- [ ] No existing passing tests have been broken
- [ ] `npm run test -- --coverage` shows coverage is not lower than before this change

### Accessibility Checklist

- [ ] `data-component` and `data-version` attributes are present on the root element
- [ ] All interactive elements are reachable and operable via keyboard only
- [ ] Focus ring is present — `outline` is never set to `none` without a replacement
- [ ] `aria-label`, `aria-labelledby`, or `aria-describedby` are available as props where the element has no visible text label
- [ ] Loading state hides content with `visibility: hidden` not `display: none`
- [ ] Disabled links use `aria-disabled="true"` pattern, not the `disabled` attribute

---

## Implementation Rules

### Never Deviate From These Patterns

- **Never use raw CSS values** — always use design tokens from `../../dimensions` or theme values
- **Never use `interface`** — use `type` (enforced by ESLint)
- **Never remove focus rings** — only adjust `outline-offset`, never set `outline: none`
- **Never use `display: none`** to hide loading content — use `visibility: hidden` to preserve layout
- **Never forward transient props to the DOM** — prefix with `$` in styled-components
- **Never create a new dependency** without justifying it in the build summary
- **Never import from outside the `src/` tree** in component files (no relative paths escaping `src/`)
- **Never use `console.log`** — ESLint will error; use `console.warn` for intentional warnings

### Composition Over Duplication

When a new requirement is similar to an existing component:
1. Prefer extending the existing component via its `as` prop or compound component pattern
2. If extending is not feasible, extract shared logic into `src/components/shared/`
3. Only create a new top-level component when the design diverges meaningfully

---

## Reference: GDS Component Patterns

### Polymorphic Component (renders as different HTML elements)

See `Button/index.tsx` for the full pattern using `as?: E extends ElementType` and `ComponentPropsWithRef<E>`.

### Compound Component (sub-components as static properties)

See `Accordion` for `Accordion.Item`, `Accordion.Header`, `Accordion.Panel` pattern.

### Forwarded Ref

```tsx
const ComponentName = React.forwardRef<HTMLButtonElement, Props>(function ComponentName(props, ref) {
  return <StyledElement ref={ref} {...props} />;
});
```

### Controlled + Uncontrolled State

Support both controlled (prop + onChange) and uncontrolled (defaultValue) patterns for form elements. See `Checkbox` for the reference.

### Theme-Aware Styles

```ts
// Access theme in styled-components
const StyledElement = styled.div<{ $variant: Variant }>`
  color: ${({ theme, $variant }) => theme._buttons[$variant].color};
  background-color: ${({ theme }) => theme.base.bg};
`;
```

---

## NPM Scripts Reference

```bash
# Development
npm run start               # Start Storybook on port 6060
npm run test                # Run Jest test suite
npm run test:watch          # Jest in watch mode

# Quality checks
npm run typecheck           # TypeScript type checking (no emit)
npm run lint                # ESLint + stylelint combined
npm run lint:js             # ESLint only (--max-warnings 0)
npm run lint:css            # stylelint on styled-components

# Build
npm run build               # Build lib + dist
npm run build:icons         # Process SVGs into icon components
npm run build:stickers      # Process sticker SVGs
npm run build:flags         # Process flag SVGs

# Formatting
npm run prettier            # Prettier format all files
```

All commands must be run from `/Users/james.odwyer/gds`.
