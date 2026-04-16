---
name: gds:accessibility-review
description: Validate WCAG 2.2 AA+ compliance for a GDS component. Checks colour contrast, focus indicators, keyboard navigation, ARIA roles and attributes, screen reader compatibility, touch targets, motion preferences, colour-only information, form labels, and heading hierarchy. Produces a structured accessibility report with WCAG criteria checked, pass/fail results, issue severity, and remediation steps. Used for new components, new variants, additions to GDS, bug fixes, icons, UX audits, and content changes.
triggers:
  - "accessibility review"
  - "accessibility audit"
  - "a11y"
  - "WCAG"
  - "screen reader"
  - "keyboard navigation"
  - "colour contrast"
  - "focus indicator"
  - "ARIA"
  - "touch target"
  - "accessible"
  - "accessibility check"
used_by:
  - W1 (new component)
  - W2 (new variant)
  - W3 (add to GDS)
  - W4 (bug fix)
  - W7 (new icon)
  - W8 (UX audit)
  - W9 (content change)
---

# GDS Accessibility Review

## Overview

The Global Design System targets WCAG 2.2 AA compliance as its minimum standard, with AAA compliance sought wherever feasible. Every GDS component must pass an accessibility review before it is documented, published to Figma, or shipped to a consumer product. Accessibility is a core feature of the component, not an afterthought.

**Core principle:** You have NOT reviewed a component's accessibility until you have verified contrast ratios with measurement, confirmed keyboard navigation paths, validated ARIA attributes against the ARIA specification, and checked every interactive element's touch target size. Visual inspection is not verification.

## When to Use

**REQUIRED before:**
- Publishing a new component to GDS
- Publishing a new variant to the Figma library
- Shipping a bug fix that touches interactive elements, colour, or DOM structure
- Adding a new icon to GDS
- Completing a UX audit
- Approving a content or copy change that affects ARIA labels or user-facing text

**Skip only when:**
- The change is purely internal refactoring with zero output change, verified by automated accessibility tests
- A full review was completed in the current sprint for the same component with no changes to interactive behaviour, colour, content, or structure since

## The Iron Law

```
NO COMPONENT SHIPS WITHOUT WCAG 2.2 AA VERIFICATION
```

**Violations:**
- "It looks accessible" (not measured)
- "Developers will add the ARIA" (design must specify ARIA requirements)
- "Screen reader users are a small percentage" (WCAG compliance is non-negotiable in GDS)
- "Contrast is probably fine" (probably is not verified)
- "We'll fix accessibility in the next sprint" (accessibility is shipped on every component, every time)

---

## Eleven-Criterion Accessibility Framework

```
CRITERION 1: Colour Contrast — Text
         ↓
CRITERION 2: Colour Contrast — UI Components and Focus
         ↓
CRITERION 3: Keyboard Navigation
         ↓
CRITERION 4: ARIA Roles and Attributes
         ↓
CRITERION 5: Screen Reader Compatibility
         ↓
CRITERION 6: Touch Target Sizes
         ↓
CRITERION 7: Motion and Animation
         ↓
CRITERION 8: Colour as the Only Indicator
         ↓
CRITERION 9: Form Labels and Error Messages
         ↓
CRITERION 10: Heading Hierarchy
         ↓
CRITERION 11: Focus Management
         ↓
       OUTPUT: Accessibility Report
```

---

## Criterion 1: Colour Contrast — Text

**WCAG 2.2 Success Criteria:** 1.4.3 (AA), 1.4.6 (AAA)

**Objective:** Verify that all text in the component meets minimum contrast ratios against its background.

### Contrast Ratio Requirements

| Text Type | WCAG AA (minimum) | WCAG AAA (target) |
|-----------|------------------|------------------|
| Normal text (< 18pt / < 14pt bold) | 4.5:1 | 7:1 |
| Large text (≥ 18pt / ≥ 14pt bold) | 3:1 | 4.5:1 |
| Logotype / decorative text | Exempt | Exempt |
| Disabled text | Exempt | Exempt |
| Placeholder text | 4.5:1 | 7:1 |

**Note:** GDS defines "large text" as font size 18px+ at weight 400, or 14px+ at weight 700 (bold).

### How to Measure

Measure contrast ratios using one of the following tools:
- WebAIM Contrast Checker (https://webaim.org/resources/contrastchecker/)
- Figma Contrast plugin
- macOS Colour Meter (for screenshots)
- axe DevTools browser extension (for implemented components)

**Never estimate by eye — always measure.**

### GDS Colour Pairs — Reference Contrast Ratios

| Foreground Token | Background Token | Ratio | AA Normal | AA Large |
|-----------------|-----------------|-------|-----------|----------|
| Cosmos (#121212) | Moon (#FFFFFF) | 18.6:1 | PASS | PASS |
| Cosmos (#121212) | Mercury (#F5F5F5) | 16.0:1 | PASS | PASS |
| Moon (#FFFFFF) | Neptune (#024DDF) | 5.7:1 | PASS | PASS |
| Moon (#FFFFFF) | Mars (#EB0000) | 4.6:1 | PASS | PASS |
| Moon (#FFFFFF) | Earth (#048851) | 4.6:1 | PASS | PASS |
| Text/Secondary | Moon (#FFFFFF) | Verify | Must ≥ 4.5:1 | — |
| Text/Disabled | any background | Exempt | Exempt | Exempt |

### Text Contrast Checklist

For each text element in the component:
- [ ] Text colour token and background token identified
- [ ] Contrast ratio measured (not estimated)
- [ ] Normal text achieves ≥ 4.5:1
- [ ] Large text achieves ≥ 3:1
- [ ] Placeholder text achieves ≥ 4.5:1
- [ ] Error message text achieves ≥ 4.5:1 (Mars on white: 4.6:1 — verify exact background)
- [ ] Text on coloured backgrounds (e.g., Neptune blue button) achieves ≥ 4.5:1

**Failure:** Any non-exempt text element that does not meet the minimum ratio for its size.

---

## Criterion 2: Colour Contrast — UI Components and Focus Indicators

**WCAG 2.2 Success Criteria:** 1.4.11 Non-text Contrast (AA), 2.4.11 Focus Appearance (AA, new in 2.2)

**Objective:** Verify that interactive component boundaries and focus indicators are sufficiently visible.

### Non-Text Contrast Requirements

All of the following MUST achieve ≥ 3:1 contrast against adjacent colour:
- Input field borders
- Button borders (outline/ghost variants)
- Checkbox and radio button borders
- Toggle switch track borders
- Icon boundaries when the icon conveys meaning
- Any visual indicator of interactive state (underline, background shift, etc.)

### Focus Indicator Requirements (WCAG 2.2 AA — 2.4.11)

GDS focus indicators MUST:
- Be a minimum 2px solid outline
- Use the `Border/Focus` token
- Maintain a 2px offset from the component edge (so focus ring does not overlap content)
- Achieve ≥ 3:1 contrast against the background immediately surrounding the component
- Achieve ≥ 3:1 contrast against the component itself (the focus ring must be visible against both the background and the component surface)

**WCAG 2.2 focus indicator specifics (2.4.11):**
- The focus indicator must have an area of at least the perimeter of the unfocused component × 2px
- It must NOT be solely a change of colour (must also include outline, underline, or enclosure)

### Component Contrast Checklist

- [ ] All input borders achieve ≥ 3:1 against the page background
- [ ] All button outlines (ghost/outline variants) achieve ≥ 3:1 against the background
- [ ] Checkbox and radio borders achieve ≥ 3:1 against the form background
- [ ] Icons that convey meaning achieve ≥ 3:1 against their background
- [ ] Focus indicator uses `Border/Focus` token
- [ ] Focus ring achieves ≥ 3:1 against page background
- [ ] Focus ring achieves ≥ 3:1 against the focused component's surface colour
- [ ] Focus indicator is a solid outline, not just a colour change

---

## Criterion 3: Keyboard Navigation

**WCAG 2.2 Success Criteria:** 2.1.1 Keyboard (A), 2.1.2 No Keyboard Trap (A), 2.4.3 Focus Order (A), 2.4.7 Focus Visible (AA)

**Objective:** Confirm that all interactive elements are reachable and operable using only a keyboard.

### Required Keyboard Interactions by Component

**Buttons:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the button |
| Shift+Tab | Move focus away from the button |
| Enter | Activate the button |
| Space | Activate the button |

**Links:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the link |
| Enter | Follow the link |

**Checkboxes:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the checkbox |
| Space | Toggle checked state |

**Radio buttons (grouped):**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the selected radio (or first in group) |
| Arrow Up / Arrow Left | Move focus AND selection to the previous radio |
| Arrow Down / Arrow Right | Move focus AND selection to the next radio |
| Tab (again) | Exit the radio group |

**Select / Combobox:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the control |
| Enter or Space | Open the dropdown |
| Arrow Up / Arrow Down | Navigate options |
| Enter | Select the focused option |
| Escape | Close without selecting |

**Modal / Dialog:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus through interactive elements within the dialog only (focus trap) |
| Shift+Tab | Move focus backwards within the dialog |
| Escape | Close the dialog and return focus to the trigger |

**Tooltip:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the trigger element |
| Enter or Focus | Show tooltip |
| Escape | Dismiss tooltip |

**Accordion:**
| Key | Expected Behaviour |
|-----|------------------|
| Tab | Move focus to the accordion header |
| Enter or Space | Expand / collapse the panel |
| Arrow Down | Move focus to the next header |
| Arrow Up | Move focus to the previous header |

### Keyboard Navigation Checklist

- [ ] All interactive elements reachable via Tab key
- [ ] Focus order is logical — follows visual reading order (left-to-right, top-to-bottom)
- [ ] No keyboard trap — focus can always move away from any element
- [ ] Modal/Dialog implements a focus trap within the overlay
- [ ] Modal/Dialog returns focus to the trigger element on close
- [ ] Arrow key navigation implemented for widget roles (listbox, radiogroup, menu, tabs)
- [ ] All keyboard interactions are documented in the component specification
- [ ] No interaction requires a mouse-only gesture (e.g., drag-and-drop MUST have a keyboard alternative)

---

## Criterion 4: ARIA Roles and Attributes

**WCAG 2.2 Success Criteria:** 4.1.2 Name, Role, Value (A), 4.1.3 Status Messages (AA)

**Objective:** Verify that ARIA roles, states, and properties are correctly applied and match the component's behaviour.

### ARIA Role Reference by Component

| GDS Component | ARIA Role | Required Attributes |
|---------------|-----------|---------------------|
| Button | `role="button"` (implicit on `<button>`) | `aria-disabled` when disabled; `aria-pressed` for toggle buttons; `aria-expanded` for disclosure buttons |
| Link | `role="link"` (implicit on `<a>`) | `aria-current="page"` for active nav links |
| Checkbox | `role="checkbox"` (implicit on `<input type="checkbox">`) | `aria-checked`; `aria-disabled` when disabled |
| Radio group | `role="radiogroup"` on container | `role="radio"` on each input; `aria-checked` |
| TextInput, InputField | `role="textbox"` (implicit) | `aria-required` when required; `aria-invalid="true"` when in error state; `aria-describedby` pointing to error message |
| SelectInput | `role="combobox"` | `aria-expanded`; `aria-haspopup="listbox"`; `aria-controls` pointing to listbox |
| Modal, SidePanel | `role="dialog"` | `aria-modal="true"`; `aria-labelledby` pointing to dialog title; `aria-describedby` if content description is needed |
| Toast, AlertBox | `role="alert"` for errors/warnings | `aria-live="assertive"` for urgent; `aria-live="polite"` for informational |
| LoadingSpinner | `role="status"` | `aria-live="polite"`; `aria-label="Loading"` or `aria-label` with a descriptive string |
| Tooltip | `role="tooltip"` | `aria-describedby` on the trigger element pointing to the tooltip |
| Navigation (Header/Footer) | `<nav>` with `aria-label` | `aria-label="Main navigation"` or similar unique label |
| Icon (standalone, meaningful) | `role="img"` | `aria-label` describing what the icon represents |
| Icon (decorative) | No role | `aria-hidden="true"` |
| Badge | `role="status"` (if live count) | `aria-live="polite"` if count updates dynamically |
| Accordion | `role="button"` on trigger | `aria-expanded="true/false"`; `aria-controls` pointing to panel |
| Tabs | `role="tablist"` on container | `role="tab"` on each tab; `role="tabpanel"` on each panel; `aria-selected`; `aria-controls` |
| ToggleSwitch | `role="switch"` | `aria-checked="true/false"`; `aria-label` if no visible label |

### ARIA Attribute Rules

- [ ] No ARIA role overrides a native semantic element incorrectly (e.g., do NOT use `role="button"` on an `<a>` tag — use a `<button>`)
- [ ] `aria-label` is present when the visible label is insufficient or absent
- [ ] `aria-labelledby` is used when the label exists visually and can be referenced by ID
- [ ] `aria-describedby` is used when additional description is associated (e.g., error message, hint text)
- [ ] `aria-live` regions are used for dynamically updated content (toast notifications, live search results, loading states)
- [ ] `aria-hidden="true"` is applied to all decorative icons and purely visual elements
- [ ] `aria-disabled="true"` is used (in addition to the native `disabled` attribute) on custom interactive elements
- [ ] `aria-invalid="true"` is applied to inputs in an error state
- [ ] `aria-required="true"` is applied to required form fields
- [ ] `aria-expanded` accurately reflects open/close state for disclosures and dropdowns
- [ ] `aria-current` is used for navigation items representing the current page or step

**Common ARIA mistakes — FAIL immediately:**
- Using `aria-label` on a `<div>` that is not interactive (labels are for interactive elements and landmarks)
- Applying `aria-live` to the entire page or a large container — it must be scoped tightly
- Using `role="presentation"` on interactive elements (removes them from accessibility tree)
- Missing `aria-labelledby` on a `<dialog>` — screen readers will not announce the dialog title

---

## Criterion 5: Screen Reader Compatibility

**WCAG 2.2 Success Criteria:** 1.3.1 Info and Relationships (A), 1.3.3 Sensory Characteristics (A), 4.1.2 Name, Role, Value (A)

**Objective:** Verify that the component communicates all necessary information to screen readers without relying on visual context alone.

### Screen Reader Announcement Checklist

**Component identification:**
- [ ] Every interactive element has a programmatic name (visible label, `aria-label`, or `aria-labelledby`)
- [ ] Component role is announced (button, checkbox, combobox, dialog, etc.)
- [ ] Component state is announced (checked, expanded, selected, invalid, disabled, required)

**Dynamic content:**
- [ ] State changes triggered by user interaction are announced (e.g., "Panel expanded", "Item selected", "Error: field is required")
- [ ] Loading states are announced via `aria-live="polite"` or `role="status"`
- [ ] Success/error feedback after form submission is announced
- [ ] Toast notifications use `role="alert"` (assertive) for errors and `aria-live="polite"` for success/info

**Icons:**
- [ ] Meaningful icons have `aria-label` or are accompanied by visible text
- [ ] Decorative icons have `aria-hidden="true"`
- [ ] Icon-only buttons have `aria-label` describing the action (e.g., `aria-label="Close dialog"`)

**Images and media:**
- [ ] All meaningful images have `alt` text
- [ ] Decorative images have `alt=""`
- [ ] Complex images (charts, diagrams) have long descriptions via `aria-describedby` or a visible caption

**Content relationships:**
- [ ] Form fields are associated with their labels via `<label for>` or `aria-labelledby`
- [ ] Error messages are associated with their input via `aria-describedby`
- [ ] Required fields are identified programmatically via `aria-required="true"` and/or a visible indicator
- [ ] Grouped elements use grouping roles (`<fieldset>` + `<legend>` for radio groups and checkboxes)

### Announcement Templates

When specifying ARIA for new components, use these announcement patterns as a guide:

**Button:** "{Button label}, button"
**Toggle button (on):** "{Label}, toggle button, pressed"
**Checkbox (checked):** "{Label}, checkbox, checked"
**Input (with error):** "{Label}, edit text, invalid entry, {error message}"
**Modal (on open):** "{Dialog title}, dialog"
**Loading spinner:** "Loading" (announced once when it appears)
**Toast (success):** "{Success message}" (announced via `aria-live="polite"`)
**Toast (error):** "{Error message}" (announced immediately via `role="alert"`)

---

## Criterion 6: Touch Target Sizes

**WCAG 2.2 Success Criteria:** 2.5.5 Target Size (AAA), 2.5.8 Target Size Minimum (AA, new in 2.2)

**Objective:** Confirm that all interactive elements meet the minimum touch target size.

### GDS Touch Target Requirements

| Standard | Minimum Size | GDS Target |
|----------|-------------|-----------|
| WCAG 2.2 AA (2.5.8) | 24×24px | GDS minimum |
| WCAG 2.5.5 AAA | 44×44px | GDS standard |
| GDS Button (small) | 32×32px touch area minimum | 32px height + adequate padding |
| GDS Button (medium) | 40px height | Meets WCAG AAA |
| GDS Button (large) | 48px height | Meets WCAG AAA |
| Icon-only buttons | 44×44px minimum | Per GDS standard |
| Checkbox, Radio | 44×44px interactive area | Padding must extend the touch target |
| ToggleSwitch | 44×44px interactive area | The track + knob combined |
| Links in body text | Minimum 24px height per 2.5.8 | Aim for 44px where possible |

### Touch Target Checklist

- [ ] All buttons meet the 44×44px minimum (height × minimum width)
- [ ] Icon-only buttons (CircleButton, SquareButton, IconButton) are 44×44px minimum
- [ ] Checkboxes and radio buttons have a 44×44px interactive area (via padding if needed)
- [ ] Toggle switches have a 44×44px interactive area
- [ ] Navigation links have adequate spacing between them (non-overlapping touch targets)
- [ ] No interactive element has a touch target smaller than 24×24px (WCAG 2.5.8 AA minimum)
- [ ] On mobile breakpoints, touch targets are verified at the 375px viewport width

**Note on GDS button heights:**
- Small button: 32px height — DOES NOT meet 44×44px AAA alone, but meets WCAG 2.5.8 AA with sufficient surrounding whitespace
- Medium button: 40px height — close to AAA, ensure minimum width of 44px
- Large button: 48px height — meets WCAG AAA

---

## Criterion 7: Motion and Animation

**WCAG 2.2 Success Criteria:** 2.3.3 Animation from Interactions (AAA)

**Objective:** Verify that the component respects the operating system's reduced-motion preference and does not rely on animation to convey critical information.

### Motion Rules

**Any component with transitions, animations, or motion effects MUST:**
- Wrap animations in `@media (prefers-reduced-motion: reduce)` and provide a no-animation fallback
- Not require animation for the user to understand the component's state or content
- Not use flashing or strobing effects (>3 Hz flashes — see WCAG 2.3.1)

### Motion Audit Checklist

- [ ] All CSS transitions have a `prefers-reduced-motion: reduce` override (instant or no transition)
- [ ] All CSS animations have a `prefers-reduced-motion: reduce` override
- [ ] Animated state changes (e.g., accordion expand, modal open) communicate the new state even if animation is disabled
- [ ] Loading indicators (skeleton screens, spinners) are visible in both animated and non-animated modes
- [ ] No animation flashes more than 3 times per second
- [ ] Parallax scrolling effects have a disable option via reduced-motion media query

### Implementation Pattern

```css
/* Default: animated */
.component-transition {
  transition: height 200ms ease-in-out;
}

/* Reduced motion: instant */
@media (prefers-reduced-motion: reduce) {
  .component-transition {
    transition: none;
  }
}
```

This pattern MUST be documented in the component specification for all animated components.

---

## Criterion 8: Colour as the Only Indicator

**WCAG 2.2 Success Criteria:** 1.4.1 Use of Colour (A)

**Objective:** Verify that information is not conveyed by colour alone — there must always be a secondary, non-colour indicator.

### Common Colour-Only Violations

**Form validation:** A red border on an input field is not sufficient — there must also be:
- An icon (e.g., an error icon)
- An error message with descriptive text
- An ARIA attribute (`aria-invalid="true"`, `aria-describedby` pointing to the error)

**Status indicators:** A green/red dot conveying "active/inactive" is not sufficient — there must also be:
- A visible label ("Active", "Inactive")
- Or an `aria-label` if the label is visually hidden

**Required fields:** An asterisk with a colour change is not sufficient — there must also be:
- A visible legend explaining the asterisk convention (e.g., "* Required")
- `aria-required="true"` on the field

**Navigation focus:** A colour change alone is not sufficient — there must also be:
- An outline or underline (the GDS focus ring handles this)

**Links in body text:** Links styled only by colour change are not sufficient — there must also be:
- An underline
- Or another non-colour visual distinction (bold weight, icon, etc.)

### Colour-Only Indicator Checklist

- [ ] Error states use icon + colour + text message (not colour alone)
- [ ] Success states use icon + colour + text message (not colour alone)
- [ ] Warning states use icon + colour + text message (not colour alone)
- [ ] Required field indicator uses visible text legend + `aria-required` (not asterisk colour alone)
- [ ] Active navigation state uses underline, weight, or icon (not colour alone)
- [ ] Selected state in lists/tabs uses a visual shape indicator (not colour alone)
- [ ] Links in body text are underlined OR use a non-colour visual distinction
- [ ] Status badges use text or icon alongside colour coding

---

## Criterion 9: Form Labels and Error Messages

**WCAG 2.2 Success Criteria:** 1.3.1 Info and Relationships (A), 3.3.1 Error Identification (A), 3.3.2 Labels or Instructions (A), 3.3.3 Error Suggestion (AA)

**Objective:** Confirm that all form elements have proper labels, required indicators, and error messages.

### Form Field Checklist

**Labels:**
- [ ] Every input has a visible label
- [ ] Label is programmatically associated via `<label for="id">` or `aria-labelledby`
- [ ] Labels are not placeholder text (placeholder disappears and is never a replacement for a visible label)
- [ ] Labels remain visible when the field is filled — placeholder text is not a label

**Required fields:**
- [ ] Required fields are identified visually (asterisk, "required" text, or bold label)
- [ ] A legend explains the visual convention (e.g., "* Required" at the top of the form)
- [ ] `aria-required="true"` is applied to required fields programmatically

**Error messages:**
- [ ] Error messages are visible and adjacent to the field they describe
- [ ] Error messages identify WHAT went wrong (not just "Error")
- [ ] Error messages suggest HOW to fix the problem where possible (WCAG 3.3.3 AA)
- [ ] Error messages are associated with the input via `aria-describedby`
- [ ] `aria-invalid="true"` is applied to the input when it is in an error state
- [ ] Error messages use `Mars` (#EB0000) token for colour — and also use an icon (Criterion 8)
- [ ] Error messages achieve ≥ 4.5:1 contrast (Mars on white: 4.6:1 — verify against actual background)

**Input instructions:**
- [ ] If the input has a specific format requirement (e.g., "DD/MM/YYYY"), the instruction is visible BEFORE the user attempts to fill it, not only after an error
- [ ] Password requirements are visible before the user types, not only shown as error after submit
- [ ] Character limits are visible before the user hits the limit (TextAreaLimited uses a counter — confirm it is visible)

---

## Criterion 10: Heading Hierarchy

**WCAG 2.2 Success Criteria:** 1.3.1 Info and Relationships (A), 2.4.6 Headings and Labels (AA)

**Objective:** Verify that heading levels communicate the correct document structure and are not used purely for visual styling.

### Heading Rules

**Structural rules:**
- [ ] Heading levels follow a logical hierarchy — h1 → h2 → h3 (no skipping levels)
- [ ] Only one `<h1>` per page context (the primary page title)
- [ ] Headings are not used purely for visual styling (use typography tokens/classes instead)
- [ ] Non-heading text is not promoted to a heading role to make it larger

**GDS heading components and their semantic roles:**

| GDS Component | Rendered Element | Appropriate Use |
|---------------|-----------------|----------------|
| DisplayHeading | `<h1>` | Page-level hero heading |
| TitleHeading | `<h2>` | Section headings within a page |
| SectionHeading | `<h3>` | Sub-section headings |

- [ ] GDS heading components are mapped to the correct semantic heading level in context
- [ ] No heading component is used for visual styling when the content is not structurally a heading
- [ ] Interactive components that open sections (Accordion, Modal) have correctly labelled headings inside them

---

## Criterion 11: Focus Management

**WCAG 2.2 Success Criteria:** 2.4.3 Focus Order (A), 2.4.7 Focus Visible (AA), 2.4.11 Focus Appearance (AA), 2.4.12 Focus Not Obscured (AA, new in 2.2), 3.2.1 On Focus (A)

**Objective:** Verify that focus moves correctly through and within the component, that focus is always visible, and that it is not obscured by overlapping content.

### Focus Management Rules

**General focus rules:**
- [ ] Focus order matches the visual/logical reading order
- [ ] Focus is never lost (no orphaned focus states after dynamic content changes)
- [ ] Focus is never programmatically moved without a user interaction triggering it
- [ ] Focus does not cause unexpected context changes (WCAG 3.2.1)

**Overlay components (Modal, SidePanel, Tooltip, Dropdown):**
- [ ] Focus moves INTO the overlay when it opens (to the title or first interactive element)
- [ ] Focus is TRAPPED inside the overlay while it is open (Tab does not leave the overlay)
- [ ] Focus returns to the TRIGGER element when the overlay closes
- [ ] The close button is reachable by Tab within the overlay

**Dynamic content:**
- [ ] When new content is loaded (e.g., search results, pagination), focus moves appropriately or an announcement is made
- [ ] When a section is removed (e.g., Toast dismissed), focus returns to a logical element

**Focus not obscured (WCAG 2.4.12 AA — new in 2.2):**
- [ ] Sticky headers do not overlap the focused element
- [ ] Cookie banners do not obscure the focused element
- [ ] Fixed sidebars do not hide the focused element
- [ ] Scroll containers clip focus indicators are scrolled into view automatically

**Focus visible (WCAG 2.4.7 AA, 2.4.11 AA — 2.2):**
- [ ] All interactive elements show a visible focus indicator (the GDS 2px `Border/Focus` ring)
- [ ] Focus indicator achieves ≥ 3:1 contrast (verified in Criterion 2)
- [ ] Focus indicator is present in BOTH light and dark themes

---

## Output: Accessibility Report

Produce this report after completing all eleven criteria:

```markdown
## GDS Accessibility Report

**Component:** {ComponentName}
**Workflow:** W1 / W2 / W3 / W4 / W7 / W8 / W9
**WCAG Target:** 2.2 AA (with AAA where noted)
**Reviewed by:** {Name / Claude instance}
**Date:** {Date}
**Testing method:** Design review / Code review / Assistive technology testing

---

### Summary

| Criterion | WCAG SC | Status | Issues |
|-----------|---------|--------|--------|
| 1. Text contrast | 1.4.3 (AA) | PASS / FAIL | {N} |
| 2. UI / Focus contrast | 1.4.11, 2.4.11 (AA) | PASS / FAIL | {N} |
| 3. Keyboard navigation | 2.1.1, 2.4.3 (A/AA) | PASS / FAIL | {N} |
| 4. ARIA roles and attributes | 4.1.2 (A) | PASS / FAIL | {N} |
| 5. Screen reader compatibility | 1.3.1, 4.1.2 (A) | PASS / FAIL | {N} |
| 6. Touch target sizes | 2.5.8 (AA), 2.5.5 (AAA) | PASS / FAIL | {N} |
| 7. Motion and animation | 2.3.3 (AAA) | PASS / FAIL / N/A | {N} |
| 8. Colour as only indicator | 1.4.1 (A) | PASS / FAIL | {N} |
| 9. Form labels and errors | 3.3.1, 3.3.2, 3.3.3 (A/AA) | PASS / FAIL / N/A | {N} |
| 10. Heading hierarchy | 1.3.1, 2.4.6 (A/AA) | PASS / FAIL / N/A | {N} |
| 11. Focus management | 2.4.3, 2.4.7, 2.4.11, 2.4.12 (AA) | PASS / FAIL | {N} |

**Overall WCAG 2.2 AA result:** PASS / FAIL

---

### Issues Found

#### {Severity}: {Criterion Name} — {Brief Issue Title}

**WCAG criterion:** {SC number and name}
**Severity:** Blocker / Major / Minor
**Description:** {What was found}
**Impact:** {Which users are affected and how — e.g., "Screen reader users will not hear the error message"}
**Remediation:** {Specific steps to fix — include token names, ARIA attributes, or code patterns}
**Effort:** Low / Medium / High

[Repeat for each issue]

---

### Contrast Measurements

| Element | Foreground | Background | Ratio | Required | Status |
|---------|------------|------------|-------|----------|--------|
| Button label | Moon (#FFF) | Neptune (#024DDF) | 5.7:1 | 4.5:1 | PASS |
| Input label | Cosmos (#121212) | Moon (#FFF) | 18.6:1 | 4.5:1 | PASS |
| Placeholder | {token} | {token} | {ratio}:1 | 4.5:1 | PASS / FAIL |
| Error message | Mars (#EB0000) | Moon (#FFF) | 4.6:1 | 4.5:1 | PASS |
| Focus ring | {token} | {background} | {ratio}:1 | 3:1 | PASS / FAIL |

---

### Keyboard Interaction Specification

| Key | Action | Result |
|-----|--------|--------|
| Tab | Focus enters component | First interactive element receives focus |
| {key} | {action} | {result} |

---

### ARIA Specification

```html
<!-- Required ARIA for this component -->
<{element}
  role="{role}"
  aria-label="{label}"
  aria-{attribute}="{value}"
>
```

---

### Touch Target Measurements

| Element | Width | Height | Meets AA (24px) | Meets AAA (44px) |
|---------|-------|--------|-----------------|-----------------|
| {Element} | {W}px | {H}px | Yes / No | Yes / No |

---

### Severity Definitions

| Severity | Definition | Must Fix Before |
|----------|-----------|-----------------|
| Blocker | Prevents a user group from accessing core functionality | Shipping to any consumer |
| Major | Significantly degrades the experience for a user group | Publishing to Figma library |
| Minor | Minor degradation or best-practice deviation | Next sprint / scheduled fix |

---

### Remediation Priority

**Fix before shipping (Blockers):**
1. {Issue title} — {one-line fix}

**Fix before Figma library publish (Major):**
1. {Issue title} — {one-line fix}

**Fix in next sprint (Minor):**
1. {Issue title} — {one-line fix}
```

---

## Common Failures and Remediation

| Failure | WCAG Criterion | Fix |
|---------|---------------|-----|
| Missing focus ring | 2.4.7 AA | Add `Border/Focus` 2px outline with 2px offset to all interactive elements |
| Colour-only error state | 1.4.1 A | Add error icon + `aria-invalid` + `aria-describedby` linked to visible error message |
| Icon-only button with no label | 4.1.2 A | Add `aria-label="Close"` (or descriptive action) to the button element |
| Placeholder used as label | 3.3.2 A | Add a persistent visible `<label>` element above the input |
| Missing `aria-live` on toast | 4.1.3 AA | Add `role="alert"` (errors) or `aria-live="polite"` (success/info) to the toast container |
| Focus not trapped in modal | 2.1.2 A | Implement focus trap within `role="dialog"` using JS; return focus on close |
| Animation with no reduced-motion override | 2.3.3 AAA | Wrap in `@media (prefers-reduced-motion: reduce) { transition: none; }` |
| Small touch target (icon button < 44px) | 2.5.5 AAA / 2.5.8 AA | Increase padding to achieve 44×44px interactive area |
| Link colour-only distinction in body | 1.4.1 A | Add `text-decoration: underline` to all inline links |
| Form group missing `<fieldset>`+`<legend>` | 1.3.1 A | Wrap radio group or related checkboxes in `<fieldset>` with `<legend>` |
| Error message not programmatically linked | 3.3.1 A | Add `aria-describedby="{error-id}"` on the input and `id="{error-id}"` on the message |
| Heading level skip (h1 → h3) | 1.3.1 A | Insert the missing heading level or restructure content hierarchy |

---

## Success Criteria

The accessibility review is complete when:

- [ ] All eleven criteria evaluated — none skipped
- [ ] All text contrast ratios measured with a tool (not estimated)
- [ ] All UI component and focus ring contrast ratios measured
- [ ] Keyboard interaction path documented for all interactive elements
- [ ] ARIA specification written for the component
- [ ] Screen reader announcements specified for all states and dynamic content
- [ ] Touch target sizes verified at desktop and mobile viewports
- [ ] Motion/animation reduced-motion override confirmed (or N/A justified)
- [ ] All colour-only indicators identified and secondary indicators added
- [ ] All form fields have programmatically associated labels and error messages
- [ ] Heading hierarchy is logical and documented
- [ ] Focus management for overlays and dynamic content verified
- [ ] Accessibility Report produced with all issues logged
- [ ] Severity assigned to each issue (Blocker / Major / Minor)
- [ ] Remediation steps provided for every failing criterion
- [ ] Overall WCAG 2.2 AA result declared (PASS or FAIL)
