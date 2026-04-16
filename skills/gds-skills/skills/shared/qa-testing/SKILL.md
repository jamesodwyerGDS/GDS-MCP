---
name: gds:qa-testing
description: Comprehensive QA verification skill for GDS components and changes. Runs visual verification against Figma spec, cross-browser testing (Chrome, Firefox, Safari, Edge), cross-device testing (desktop to 320px mobile), screen reader testing (NVDA, VoiceOver, TalkBack), keyboard navigation, automated accessibility audits (axe-core, Lighthouse), performance checks, and regression testing. Produces a structured pass/fail report with defect severity classifications. Used for new components, new variants, additions to GDS, bug fixes, icons, UX audits, and content changes.
triggers:
  - "run QA"
  - "run tests"
  - "verify the component"
  - "test the component"
  - "QA the build"
  - "check the implementation"
  - "accessibility audit"
  - "cross-browser test"
  - "visual regression"
  - "ready for QA"
  - "run qa testing"
used_by:
  - W1 (new component)
  - W2 (new variant)
  - W3 (add to GDS)
  - W4 (bug fix)
  - W7 (new icon)
  - W8 (UX audit)
  - W9 (content change)
---

# GDS QA Testing

## Overview

This skill executes comprehensive quality assurance verification for Global Design System (GDS) components and changes before they are released. QA is not an optional step — it is the gate between a complete engineering build and a published release.

**Core principle:** Every criterion in this skill is a deterministic pass/fail check. Subjective assessment is not permitted. If a check does not have a clear pass/fail outcome, it is not a QA check — it is a design review decision and must be escalated before QA begins.

**QA follows engineering, always.** The input to this skill is the completed output from the `gds:engineering-build` skill with `status: complete`. Never begin QA against a blocked or incomplete build.

The GDS codebase is at `/Users/james.odwyer/gds`. All commands are run from that directory.

## The Iron Law

```
NO RELEASE WITHOUT A COMPLETED QA RUN WITH STATUS: PASSED
```

**Violations that do not constitute a QA pass:**
- "It looked fine on my machine" — not tested across the required matrix
- "We can fix the screen reader issue in a follow-up" — screen reader failures block release
- "The visual diff is close enough" — visual regression must pass exactly
- "We only have one critical defect" — one unresolved critical defect is a release blocker
- "The designer approved the screenshot" — designer approval is not a QA run

---

## Required Inputs

Before starting, confirm you have received from the engineering build agent:

- [ ] `status: complete` build output from `gds:engineering-build` — do not proceed if status is `blocked`
- [ ] `component_path` — file path to the implemented component
- [ ] `storybook_url` — URL to the Storybook stories for the component
- [ ] `api_implemented` — the full props/events/slots API as built
- [ ] `states_implemented` — map of which states were implemented (default, hover, focus, pressed, disabled, error, loading, skeleton)
- [ ] Approved design spec (Figma link or written spec from the design review)
- [ ] Accessibility requirements from the `gds:accessibility-review` skill output
- [ ] For bug fixes (W4): the original defect report and exact reproduction steps

If the build `status` is `blocked`, return the blocked status to the workflow orchestrator with a note that QA cannot begin.

---

## QA Test Matrix

```
PHASE 1: Visual Verification
         ↓
PHASE 2: Cross-Browser Testing
         ↓
PHASE 3: Cross-Device Testing
         ↓
PHASE 4: Screen Reader Testing
         ↓
PHASE 5: Keyboard Navigation
         ↓
PHASE 6: Automated Accessibility Audit
         ↓
PHASE 7: Performance Assessment
         ↓
PHASE 8: Regression Testing
         ↓
PHASE 9: Edge Case Testing
         ↓
       OUTPUT: QA Report
```

---

## Phase 1: Visual Verification

**Objective:** Confirm the built component matches the approved design spec for every state at every breakpoint.

### Setup

Start the GDS Storybook instance and navigate to the component stories:

```bash
cd /Users/james.odwyer/gds
npm run start
# Opens at http://localhost:6060
```

Navigate to `Components/<ComponentName>` and work through each story systematically.

### Visual Verification Checklist

For each state listed as `true` in `states_implemented`, compare the rendered output against the approved Figma spec side by side.

**For every state (default, hover, focus, pressed, disabled, error, loading, skeleton):**
- [ ] Visual output matches the approved design spec — no colour, spacing, or typography deviation
- [ ] GDS design tokens are visibly applied correctly:
  - Neptune `#024DDF` — primary actions, CTAs, links
  - Cosmos `#121212` — body text on light backgrounds
  - Earth `#048851` — success and confirmation states
  - Mars `#EB0000` — error and destructive states
  - Jupiter `#FFB932` — warning states (mapped via `Supernova` or `Warning` semantic token)
- [ ] Averta font is rendering — not a fallback system font (check computed styles in browser devtools)
- [ ] Spacing matches the 8px grid — inspect computed padding/margin values in devtools
- [ ] Border radius matches the approved token (`radius/default` = 4px, `radius/pill` = 24px, `radius/circle` = 50%)
- [ ] Elevation and shadow matches the approved token if applicable
- [ ] Icon sizes are correct — 16px, 20px, or 24px per the GDS icon scale
- [ ] Focus ring is visible: 2px solid `Border/Focus` token colour, 2px offset, never `outline: none`
- [ ] Typography scale is correct — Averta, correct weight (400/600/700/900), correct size token

**For loading and skeleton states:**
- [ ] Content is hidden with `visibility: hidden` (layout preserved), not `display: none`
- [ ] Spinner renders from `../shared/Spinner` — not a custom loader
- [ ] Skeleton placeholder correctly mimics the component's layout dimensions

**Failure threshold:** Any visible deviation from the approved design spec is a **High** defect. Pixel-perfect match is required for spacing and sizing values.

---

## Phase 2: Cross-Browser Testing

**Objective:** Verify the component renders and behaves correctly in all supported browsers.

### Browser Matrix

| Browser | Versions | Platform |
|---------|----------|----------|
| Chrome | Latest, Latest - 1 | macOS, Windows |
| Firefox | Latest, Latest - 1 | macOS, Windows |
| Safari | Latest, Latest - 1 | macOS |
| Edge | Latest, Latest - 1 | Windows |

Use Playwright to run tests across browser engines:

```bash
cd /Users/james.odwyer/gds
npx playwright test --browser=chromium
npx playwright test --browser=firefox
npx playwright test --browser=webkit
```

Use `mcp__plugin_playwright_playwright__browser_console_messages` to capture console errors in each browser during interactive testing.

### Cross-Browser Checklist

For each browser and version, run through the full component interaction in Storybook:

**Visual consistency:**
- [ ] Layout matches the Chrome reference across Firefox, Safari, and Edge
- [ ] Averta font loads correctly via the font stack — no fallback system font visible
- [ ] CSS custom properties resolve correctly in all browsers
- [ ] Pseudo-elements (`:before`, `:after`) render identically across browsers
- [ ] `styled-components` CSS-in-JS output is consistent — no vendor-prefix failures

**Interaction consistency:**
- [ ] Click and tap events fire correctly in each browser
- [ ] Hover states activate on mouse entry in each browser
- [ ] Focus states activate via keyboard Tab in each browser — focus ring is visible in all browsers
- [ ] Form element behaviour (if applicable) is consistent across browsers
- [ ] `prefers-reduced-motion` is respected in each browser — test by enabling reduced motion in OS accessibility settings

**Console output:**
- [ ] Zero `console.error` output in all browsers during standard interaction
- [ ] Zero React prop-types warnings or styled-components DOM forwarding warnings

**Record results:**

```
Cross-Browser:
  Chrome latest:    PASS / FAIL
  Chrome latest-1:  PASS / FAIL
  Firefox latest:   PASS / FAIL
  Firefox latest-1: PASS / FAIL
  Safari latest:    PASS / FAIL
  Safari latest-1:  PASS / FAIL
  Edge latest:      PASS / FAIL
  Edge latest-1:    PASS / FAIL
```

**Failure threshold:** Any browser where the component is visually broken or non-functional is a **Critical** defect. An invisible focus ring in any browser is a **High** defect.

---

## Phase 3: Cross-Device Testing

**Objective:** Verify the component is responsive and usable across all required viewport widths.

### Device and Viewport Matrix

| Category | Viewport Width | Represents |
|----------|---------------|------------|
| Desktop large | 1440px | Standard widescreen desktop |
| Desktop standard | 1024px | Laptop / small desktop |
| Tablet | 768px | iPad portrait, most tablet breakpoints |
| Mobile standard | 375px | iPhone SE, most mid-range Android phones |
| Mobile small | 320px | Minimum supported mobile width |

Use `mcp__plugin_playwright_playwright__browser_resize` to test each viewport, or use Chrome DevTools device emulation.

### Cross-Device Checklist

**Desktop (1440px and 1024px):**
- [ ] Component renders at intended dimensions with no overflow or clipping
- [ ] Multi-column layouts (if applicable) display correctly at both widths
- [ ] No horizontal scroll introduced at either desktop width
- [ ] Typography is at desktop scale — GDS switches text styles at the `@media (min-width: 900px)` breakpoint

**Tablet (768px):**
- [ ] Layout adapts correctly at the `@media (min-width: 768px)` breakpoint
- [ ] No horizontal scroll at 768px
- [ ] Touch target sizes are a minimum of 44x44px for all interactive elements
- [ ] Stacked or single-column fallback layout (if applicable) is functional

**Mobile standard (375px):**
- [ ] Single-column layout renders correctly
- [ ] Text does not truncate unexpectedly — wraps or ellipsises per the design spec
- [ ] All interactive elements are reachable and tappable
- [ ] Full-width elements span correctly where the design specifies

**Mobile small (320px):**
- [ ] No content overflow or horizontal scroll
- [ ] All interactive elements remain reachable and tappable
- [ ] No layout collapse or broken stacking at the minimum supported width

**RTL (right-to-left) support:**
- [ ] Enable RTL via `storybook-addon-rtl` (append `&globals=addonRtl:rtl` to the story URL)
- [ ] Padding, margin, and layout directions are correctly flipped using CSS logical properties
- [ ] Directional icons (arrows, chevrons) mirror correctly in RTL
- [ ] Text alignment is correct in RTL at all viewport widths

**Record results:**

```
Cross-Device:
  Desktop 1440px:  PASS / FAIL
  Desktop 1024px:  PASS / FAIL
  Tablet 768px:    PASS / FAIL
  Mobile 375px:    PASS / FAIL
  Mobile 320px:    PASS / FAIL
  RTL:             PASS / FAIL
```

**Failure threshold:** A layout breakage at any required viewport is a **High** defect. An interactive element under 44x44px on mobile is a **High** defect. Horizontal scroll introduced at any viewport is a **High** defect.

---

## Phase 4: Screen Reader Testing

**Objective:** Verify the component is fully understandable and operable using assistive technology.

### Screen Reader Matrix

| Screen Reader | Browser | Platform |
|--------------|---------|----------|
| NVDA (latest) | Chrome (latest) | Windows |
| VoiceOver | Safari (latest) | macOS |
| VoiceOver | Safari (latest) | iOS — test at 375px viewport |
| TalkBack (latest) | Chrome (latest) | Android — test at 375px viewport |

### Screen Reader Testing Protocol

For each screen reader and browser combination, navigate to the component's Storybook Basic story and perform the following checks:

**Announcement testing:**
- [ ] The component's purpose is announced correctly when it receives focus (role and name)
- [ ] The component's current state is announced: "expanded", "collapsed", "checked", "loading", "disabled" as applicable
- [ ] Error messages are announced immediately when an error state is triggered — verify `role="alert"` is on error containers
- [ ] Status updates are announced with appropriate urgency: `role="status"` for non-urgent, `role="alert"` for urgent
- [ ] Decorative icons have `aria-hidden="true"` and are not announced to screen readers
- [ ] Informational icons have `role="img"` and an appropriate `aria-label`

**Label and description testing:**
- [ ] Every interactive element has an accessible name — either visible text content, `aria-label`, or `aria-labelledby`
- [ ] `aria-describedby` is correctly wired for supplementary descriptions such as helper text or error messages
- [ ] Groups of related form elements use `fieldset`/`legend` or `role="group"` with `aria-labelledby`
- [ ] No interactive element has an empty or missing accessible name

**Landmark and structure testing:**
- [ ] Component uses semantic HTML elements — no interactive `<div>` or `<span>` without an appropriate ARIA role
- [ ] Heading levels within the component are logical and do not skip levels
- [ ] Repeated items (navigation items, option lists) use `<ul>`/`<ol>` list elements

**Dynamic content testing:**
- [ ] After a state change (e.g., accordion expands), the new content is reachable by the screen reader
- [ ] After an async operation completes, the result is announced via the appropriate live region
- [ ] Modal and dialog components trap focus — the screen reader cannot navigate outside the open modal
- [ ] When a modal closes, focus returns to the trigger element

**Live region testing (for loading and error states):**
- [ ] When `isLoading` becomes `true`, the screen reader announces the loading state
- [ ] When loading completes, the screen reader announces the result or updates the state
- [ ] `aria-live="assertive"` is used for urgent announcements (errors, critical status changes)
- [ ] `aria-live="polite"` is used for non-urgent announcements (confirmations, progress updates)

**Record results:**

```
Screen Reader — NVDA + Chrome (Windows):
  Role announced:        PASS / FAIL
  Name announced:        PASS / FAIL
  State changes:         PASS / FAIL
  Error announced:       PASS / FAIL / N/A
  Loading announced:     PASS / FAIL / N/A
  Focus trap (modal):    PASS / FAIL / N/A

Screen Reader — VoiceOver + Safari (macOS):
  Role announced:        PASS / FAIL
  Name announced:        PASS / FAIL
  State changes:         PASS / FAIL
  Error announced:       PASS / FAIL / N/A

Screen Reader — VoiceOver + Safari (iOS, 375px):
  Role announced:        PASS / FAIL
  Name announced:        PASS / FAIL
  Touch interaction:     PASS / FAIL

Screen Reader — TalkBack + Chrome (Android, 375px):
  Role announced:        PASS / FAIL
  Name announced:        PASS / FAIL
  Touch interaction:     PASS / FAIL
```

**Failure threshold:** Any interactive element with no accessible name is a **Critical** defect. Any state change not communicated to the screen reader is a **High** defect. A modal that does not trap focus is a **Critical** defect.

---

## Phase 5: Keyboard Navigation

**Objective:** Verify the component is fully operable using keyboard only, with no dependency on pointer input.

Use `mcp__plugin_playwright_playwright__browser_press_key` to simulate keyboard interactions in Storybook.

### Keyboard Navigation Checklist

**Tab order:**
- [ ] All interactive elements are reachable in a logical tab order (left-to-right, top-to-bottom in LTR)
- [ ] Tab order does not jump unexpectedly or skip elements
- [ ] No positive `tabIndex` values — these break natural document order
- [ ] Decorative and non-interactive elements are excluded from the tab order

**Activation:**
- [ ] `Enter` key activates buttons, links, and form submit actions
- [ ] `Space` key activates buttons, checkboxes, radio buttons, and toggles
- [ ] Both `Enter` and `Space` work for elements with `role="button"`

**Escape dismissal:**
- [ ] `Escape` key closes modals, dropdowns, tooltips, and other overlay components
- [ ] After `Escape`, focus returns to the trigger element that opened the overlay

**Arrow key navigation:**
- [ ] Radio button groups: `Arrow Up` / `Arrow Down` (or `Arrow Left` / `Arrow Right`) navigate between options
- [ ] Listbox / select components: arrow keys navigate options
- [ ] Tab components: arrow keys navigate between tabs
- [ ] Accordion: `Arrow Down` / `Arrow Up` move focus between accordion headers (if the design specifies this behaviour)
- [ ] Date pickers and calendar components: arrow keys navigate calendar dates

**Focus management for dynamic components:**
- [ ] When a modal opens, focus moves to the first focusable element inside the modal
- [ ] When a modal closes, focus returns to the trigger element
- [ ] Dynamically added content (toasts, alerts) does not steal focus unless the content is urgent (`role="alert"`)
- [ ] Focus is never lost or trapped in an element the user cannot escape with keyboard alone

**Focus ring visibility:**
- [ ] Focus ring is visible at every step of keyboard navigation in all browsers
- [ ] Focus ring is 2px solid `Border/Focus` token colour with 2px offset
- [ ] Focus ring meets minimum 3:1 contrast ratio against the surrounding background
- [ ] `outline` is never `none` — only `outline-offset` may be adjusted

**Record results:**

```
Keyboard Navigation:
  Tab reachability:         PASS / FAIL
  Tab order is logical:     PASS / FAIL
  Enter activation:         PASS / FAIL
  Space activation:         PASS / FAIL
  Escape dismissal:         PASS / FAIL / N/A
  Arrow key navigation:     PASS / FAIL / N/A
  Focus management:         PASS / FAIL
  Focus ring visible:       PASS / FAIL
  Focus ring contrast 3:1:  PASS / FAIL
```

**Failure threshold:** Any interactive element that cannot be reached or activated by keyboard is a **Critical** defect. A focus ring that is invisible or below 3:1 contrast is a **High** defect. Focus lost after modal close is a **High** defect.

---

## Phase 6: Automated Accessibility Audit

**Objective:** Run automated tooling to catch WCAG 2.2 AA violations that can be detected programmatically.

### axe-core Audit

The GDS Storybook has `@storybook/addon-a11y` installed, which runs axe-core against each story.

**In Storybook:**
1. Navigate to each story variant in Storybook at `http://localhost:6060`
2. Open the "Accessibility" panel at the bottom of the screen
3. Record the violation count and severity for each story

**In the Jest test suite:**

Confirm the component's test file includes an axe-core test. If not present, it must be added:

```tsx
import { axe, toHaveNoViolations } from "jest-axe";
import { render } from "../../../test/utils";

expect.extend(toHaveNoViolations);

it("has no accessibility violations", async () => {
  const { container } = render(<ComponentName />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

Run the axe-core tests via Jest:

```bash
cd /Users/james.odwyer/gds
npm run test -- --testPathPattern="<ComponentName>"
```

**axe-core checklist:**
- [ ] Zero axe-core violations for the default story
- [ ] Zero axe-core violations for each variant story (primary, secondary, disabled, loading, error)
- [ ] Zero axe-core violations in the RTL story
- [ ] Zero axe-core violations in the inverse/dark theme story
- [ ] No `aria-*` attribute misuse flagged
- [ ] The `jest-axe` test exists in the component's test file

### Lighthouse Accessibility Score

Run Lighthouse against the Storybook story page for the component:

1. Open the component's Basic story in Chrome
2. Open Chrome DevTools → Lighthouse tab
3. Run the "Accessibility" category audit
4. Record the score

**Pass threshold:** Lighthouse accessibility score must be **90 or above**.

**Record results:**

```
Automated Accessibility Audit:
  axe-core violations (critical):  0 (required)
  axe-core violations (serious):   0 (required)
  axe-core violations (moderate):  X
  axe-core violations (minor):     X
  Lighthouse accessibility score:  X/100
  Status: PASS / FAIL
```

**Failure threshold:** Any axe-core violation at critical or serious severity is a **High** defect. Lighthouse accessibility score below 90 is a **High** defect. Lighthouse score below 70 is a **Critical** defect.

---

## Phase 7: Performance Assessment

**Objective:** Verify the component does not introduce performance regressions.

### Bundle Size Check

Retrieve the `bundle_size_delta` from the engineering build output. If not provided, measure it:

```bash
cd /Users/james.odwyer/gds
npm run build

# Check the size of the compiled component
ls -lh lib/components/<ComponentName>/
ls -lh dist/components/<ComponentName>/
```

**Bundle size thresholds:**

| Component type | Expected size (minified JS) | Flag if exceeds |
|----------------|----------------------------|-----------------|
| Simple atom (button, badge) | < 5 KB | 10 KB |
| Medium molecule (input, checkbox) | < 15 KB | 25 KB |
| Complex organism (combobox, accordion) | < 30 KB | 50 KB |
| Icon | < 2 KB per icon | 5 KB |

### Render Performance Check

- [ ] Open the component's Basic story in Chrome
- [ ] Open React DevTools Profiler and record a render cycle
- [ ] Verify no unexpected re-renders on static props
- [ ] Verify `useEffect` hooks do not run on every render due to missing dependency arrays
- [ ] Verify no synchronous `localStorage`, `sessionStorage`, or DOM queries in the render path

### Animation Performance Check

- [ ] CSS transitions and animations use `transform` and `opacity` only — not `width`, `height`, `top`, `left`
- [ ] Enable "reduced motion" in OS accessibility settings and verify the `prefers-reduced-motion` media query disables or reduces animations
- [ ] Check for dropped frames in Chrome DevTools Performance tab — no jank during transitions

### Lighthouse Performance Score

Run Lighthouse against the Storybook story page:

1. Open Chrome DevTools → Lighthouse tab
2. Run the "Performance" category audit
3. Record the score

**Pass threshold:** Lighthouse performance score must be **80 or above**.

**Record results:**

```
Performance Assessment:
  bundle_size_delta:        "+Xkb / -Xkb / unchanged"
  Within size threshold:    YES / NO
  No unexpected re-renders: YES / NO
  prefers-reduced-motion:   PASS / FAIL / N/A
  No render-blocking JS:    PASS / FAIL
  Lighthouse performance:   X/100
  Status: PASS / FAIL
```

**Failure threshold:** Bundle size increase over 15 KB (gzipped) is a **High** defect. `prefers-reduced-motion` not respected is a **High** defect. Lighthouse performance below 80 is a **Medium** defect. Dropped frames in animations is a **Medium** defect.

---

## Phase 8: Regression Testing

**Objective:** Verify the change does not break existing functionality or visual output.

### Jest Test Suite

```bash
cd /Users/james.odwyer/gds
npm run test
```

- [ ] All previously passing tests continue to pass
- [ ] No test suite warnings have become errors
- [ ] Test coverage percentage is not lower than before this change

### Snapshot Regression

Review snapshot diffs from the engineering work:

```bash
cd /Users/james.odwyer/gds
git diff -- "**/__snapshots__/**"
```

- [ ] Snapshot changes are intentional and match the expected visual output change
- [ ] No unexpected snapshot diffs in components that were not intentionally changed
- [ ] Snapshot files for the changed component are committed in the PR

### Storybook Visual Regression

Navigate to stories for components that may be affected by shared style or token changes:

- [ ] Shared components (`shared/Spinner`, `shared/VisuallyHidden`, etc.) render correctly if modified
- [ ] No unintended style changes in other components sharing tokens or styled-component utilities

### Integration Build (for W3 additions to GDS)

- [ ] The component is exported correctly from the package root (`src/index.ts`)
- [ ] TypeScript types are exported alongside the component
- [ ] `npm run build` completes with no new errors

**Record results:**

```
Regression Testing:
  All Jest tests pass:         PASS / FAIL
  Regressions introduced:      NONE / X regressions (list)
  Snapshot diffs intentional:  YES / NO
  Unexpected snapshot changes: NONE / X (describe)
  Build succeeds:              PASS / FAIL
```

**Failure threshold:** Any previously passing test that now fails is a **Critical** defect. An unexpected snapshot diff is a **High** defect. A build failure is a **Critical** defect.

---

## Phase 9: Edge Case Testing

**Objective:** Verify the component handles boundary conditions and unexpected inputs gracefully.

### Edge Case Checklist

**Content length extremes:**
- [ ] Single character labels render without layout collapse
- [ ] Empty strings for optional string props render without errors
- [ ] Labels of 200+ characters wrap or truncate per the design spec — no overflow
- [ ] Long unbreakable strings (e.g., a URL with no spaces) do not overflow the component container

**Missing or undefined data:**
- [ ] All optional props render correctly when omitted — no `undefined` JavaScript errors, no missing layout
- [ ] `children` renders correctly when empty (if `children` is optional per the API)
- [ ] Async data arriving late does not produce a flash of incorrect layout

**Empty states:**
- [ ] If the component has an empty state (e.g., an empty list or no results), the empty state renders per the design spec
- [ ] The empty state does not produce React warnings or `console.error` output

**Extreme viewport conditions:**
- [ ] Component does not overflow its container at 320px
- [ ] Component does not produce excessive whitespace at 2560px or wider (if the component is full-width)

**Concurrent and edge state combinations:**
- [ ] Disabled + Loading simultaneously — verify which state takes precedence and that it matches the design spec
- [ ] Error + Focus simultaneously — error styling and focus ring are both visible
- [ ] Loading → Error transition — the loading state correctly transitions to the error state when an async operation fails

**Record results:**

```
Edge Cases:
  Long text handling:             PASS / FAIL
  Empty/missing optional props:   PASS / FAIL
  Empty state (if applicable):    PASS / FAIL / N/A
  Mobile 320px overflow:          PASS / FAIL
  Concurrent state combinations:  PASS / FAIL
```

**Failure threshold:** Any uncaught JavaScript error in any edge case is a **Critical** defect. Any layout overflow at 320px is a **High** defect.

---

## Defect Severity Levels

All defects found during QA must be classified using the following severity levels. Severity determines release impact.

| Severity | Definition | Release Impact | Examples |
|----------|-----------|----------------|---------|
| **Critical** | Component is broken, inaccessible, or causes errors in normal use | Blocks release entirely — must be resolved before QA is re-run | JavaScript error thrown during interaction, interactive element unreachable by keyboard, no accessible name on an interactive element, modal does not trap focus, build failure, any previously passing test now fails |
| **High** | Component does not meet a GDS standard but does not cause a JavaScript error | Must be fixed before release — cannot be deferred | Visual deviation from approved design spec, cross-browser rendering failure, screen reader state change not announced, Lighthouse a11y score below 90, bundle size increase over 15 KB, focus ring invisible or below 3:1 contrast, `prefers-reduced-motion` not respected |
| **Medium** | Component has a quality issue that does not break standards compliance | Must be fixed in the next sprint — document and defer | Minor animation jank not caused by layout thrashing, Lighthouse performance score below 80, edge case content overflow at extreme text lengths only |
| **Low** | Minor cosmetic or enhancement issue with no functional or accessibility impact | Added to the backlog — no sprint commitment required | Sub-pixel alignment differences at non-critical breakpoints, optional enhancement suggestions, documentation clarifications |

**Release gate:** No release is permitted with any unresolved Critical or High defects.

---

## Bug Fix Verification (W4 workflow only)

For bug fix workflows, perform these additional checks after completing the standard nine phases.

**Verify the original bug is resolved:**
1. Take the exact reproduction case from the engineering build summary
2. Reproduce the scenario in the implemented component
3. Confirm the bug behaviour is gone
4. Confirm the correct behaviour is now present

**Verify the regression test passes:**

```bash
cd /Users/james.odwyer/gds
npm run test -- --testPathPattern="<ComponentName>"
```

All tests in the component's `__test__/` directory must pass, including the regression test the engineering agent wrote.

**Check for scope creep:**
- Review the git diff of the engineering work
- Confirm only the minimum necessary files were changed
- Confirm no unrelated refactoring was bundled into the fix
- Confirm no new features were added alongside the fix

**Record results:**

```
Bug Fix Verification (W4 only):
  Original bug confirmed fixed:       YES / NO
  Regression test passes:             YES / NO
  No unrelated changes bundled:       YES / NO
```

---

## Output Schema

Produce the following structured output after completing all nine phases. This output is the deliverable that determines whether work can proceed to documentation and release.

```yaml
status: passed | failed
component: "<ComponentName>"
workflow: "W1 | W2 | W3 | W4 | W7 | W8 | W9"
qa_run_date: "YYYY-MM-DD"

visual_regression:
  status: passed | failed
  states_verified:
    - default
    - hover
    - focus
    - pressed
    - disabled
    - error
    - loading
    - skeleton
  deviations_found: [] # list visual deviations; empty array = passed

cross_browser_results:
  chrome_latest: passed | failed
  chrome_previous: passed | failed
  firefox_latest: passed | failed
  firefox_previous: passed | failed
  safari_latest: passed | failed
  safari_previous: passed | failed
  edge_latest: passed | failed
  edge_previous: passed | failed
  notes: ""

cross_device_results:
  desktop_1440: passed | failed
  desktop_1024: passed | failed
  tablet_768: passed | failed
  mobile_375: passed | failed
  mobile_320: passed | failed
  rtl: passed | failed
  notes: ""

screen_reader_results:
  nvda_chrome_windows: passed | failed
  voiceover_safari_macos: passed | failed
  voiceover_safari_ios: passed | failed
  talkback_chrome_android: passed | failed
  notes: ""

keyboard_navigation:
  tab_order: passed | failed
  enter_space_activation: passed | failed
  escape_dismissal: passed | failed | not_applicable
  arrow_key_navigation: passed | failed | not_applicable
  focus_management: passed | failed
  focus_ring_visible: passed | failed
  focus_ring_contrast: passed | failed
  status: passed | failed

accessibility_audit_score:
  axe_core_violations_critical: 0 # must be 0 to pass
  axe_core_violations_serious: 0 # must be 0 to pass
  axe_core_violations_moderate: 0
  axe_core_violations_minor: 0
  lighthouse_accessibility: 0-100 # must be >= 90 to pass
  jest_axe_test_present: true | false
  status: passed | failed

performance_assessment:
  bundle_size_delta: "+Xkb | -Xkb | unchanged"
  within_size_threshold: true | false
  lighthouse_performance: 0-100 # must be >= 80 to pass
  prefers_reduced_motion: passed | failed | not_applicable
  unexpected_rerenders: true | false
  status: passed | failed

defects_found:
  - id: "QA-001"
    severity: critical | high | medium | low
    phase: "Phase 1: Visual Verification" # which phase found this defect
    description: "<Clear description of the defect>"
    steps_to_reproduce: "<Step-by-step reproduction>"
    expected: "<Expected behaviour per design spec or GDS standard>"
    actual: "<Actual behaviour observed>"
    status: open | resolved

qa_notes: |
  Free-text field. Document:
  - Any conditional passes or environment-specific behaviours
  - Any manual workarounds required during testing
  - Any follow-up recommendations for the next sprint
  - Items flagged for attention during the release phase
```

**Rules for the `status` field:**
- Set `status: passed` only when all nine phases are complete, all required checks pass, and there are no unresolved Critical or High defects.
- Set `status: failed` if any unresolved Critical or High defect exists. Every defect must be listed in `defects_found` with `status: open`.

---

## Validation Rules

The QA run is only considered complete and valid when all of the following are true. These are not negotiable.

**Completeness:**
- [ ] All nine phases have been executed — no phase skipped
- [ ] Every state listed as `true` in `states_implemented` from the build output was visually verified in Phase 1
- [ ] All four screen reader combinations were tested in Phase 4
- [ ] All five viewport widths were tested in Phase 3
- [ ] All eight browser/version combinations were tested in Phase 2

**Pass criteria:**
- [ ] axe-core reports 0 critical and 0 serious violations across all stories
- [ ] Lighthouse accessibility score is 90 or above
- [ ] All previously passing Jest tests still pass
- [ ] No unexpected snapshot diffs

**Defect gate:**
- [ ] All defects found are listed in `defects_found` — including Low severity
- [ ] No unresolved Critical or High defects remain with `status: open`

**Output completeness:**
- [ ] The output schema is fully populated — no empty or null required fields
- [ ] `qa_notes` is populated with any relevant context

**The `status: passed` declaration is the QA agent's certification that the component meets GDS release standards.** It must not be issued until every validation rule above is satisfied.

---

## Tool Reference

### Playwright MCP Tools for QA

| Tool | Use in QA |
|------|-----------|
| `mcp__plugin_playwright_playwright__browser_navigate` | Navigate to Storybook story URLs |
| `mcp__plugin_playwright_playwright__browser_take_screenshot` | Capture visual evidence for each state and breakpoint |
| `mcp__plugin_playwright_playwright__browser_snapshot` | Get the accessibility tree snapshot for screen reader verification |
| `mcp__plugin_playwright_playwright__browser_click` | Simulate click interactions to trigger state changes |
| `mcp__plugin_playwright_playwright__browser_hover` | Simulate hover to verify hover state rendering |
| `mcp__plugin_playwright_playwright__browser_press_key` | Simulate Tab, Enter, Space, Escape, Arrow keys for keyboard navigation testing |
| `mcp__plugin_playwright_playwright__browser_resize` | Resize the viewport to test each breakpoint in the cross-device matrix |
| `mcp__plugin_playwright_playwright__browser_console_messages` | Capture all console output for error checking in each browser |
| `mcp__plugin_playwright_playwright__browser_evaluate` | Run JavaScript in the browser context (e.g., to check computed styles) |
| `mcp__plugin_playwright_playwright__browser_wait_for` | Wait for loading states to resolve before testing post-load state |

### Storybook Story URL Format

All component stories are accessible at:

```
http://localhost:6060/?path=/story/components-<componentname>--<storyname>
```

Story names are lowercased with hyphens. Examples:

```
http://localhost:6060/?path=/story/components-button--basic
http://localhost:6060/?path=/story/components-button--disabled
http://localhost:6060/?path=/story/components-alertbox--with-success-variant
```

To enable RTL layout: append `&globals=addonRtl:rtl` to the URL.
To enable inverse/dark theme: use the Storybook toolbar theme switcher (Ticketmaster / Livenation themes).

### NPM Commands Reference

```bash
cd /Users/james.odwyer/gds

# Build verification
npm run typecheck           # TypeScript type checking — must pass before QA
npm run lint                # ESLint + stylelint combined — must pass before QA

# Test suite
npm run test                # Run all Jest tests
npm run test -- --testPathPattern="ComponentName"  # Run tests for a specific component

# Storybook
npm run start               # Start Storybook at http://localhost:6060
npm run build:storybook     # Build static Storybook for Playwright visual regression

# Build (for integration check in W3)
npm run build               # Build the full library
```
