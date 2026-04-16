# Form Control Tokens

Covers: Input Field, Checkbox, CheckboxControl, Radio Button, Dropdown, Toggle, Date Picker, Double Range Input, Stepper

---

## Input Field

### Colour

| Property | State | Token |
|----------|-------|-------|
| Background | Default | `color.input.fill.default` |
| Background | Disabled | `color.input.fill.disabled` |
| Border | Default | `color.input.border.default` |
| Border | Hover | `color.input.border.hover` |
| Border | Active/Focus | `color.input.border.active` |
| Border | Disabled | `color.input.border.disabled` |
| Border | Error | `color.feedback.border.error` |
| Border | Success | `color.feedback.border.success` |
| Text (input) | Default | `color.input.text.default` |
| Text (placeholder) | Default | `color.text.placeholder` |
| Text (label) | Default | `color.text.secondary` |
| Text | Disabled | `color.disabled.a` |
| Icon | Default | `color.input.icon.default` |
| Focus ring | — | `color.focus.border` |

### Spacing

| Property | Token |
|----------|-------|
| Left padding | `button.spacing.large.horizontalPadding` |
| Vertical padding | — (gap: token needed) |
| Label gap | — (gap: token needed) |
| Icon gap | — (gap: token needed) |
| Form stacking gap | `layout.spacing.formGap` |

### Border

| Property | Token |
|----------|-------|
| Border radius | `border-radius.input.small` |
| Border width (default) | `border.interactive.xsmall` |
| Border width (active) | `border.interactive.small` |

### Typography

| Property | Token |
|----------|-------|
| Label | `semantic.typography.body.regular.small` |
| Input text | `semantic.typography.body.regular.medium` |
| Validation text | `semantic.typography.caption` |

---

## Checkbox

| Property | State | Token |
|----------|-------|-------|
| Border (unchecked) | Default | `color.input.border.default` |
| Border (unchecked) | Hover | `color.input.border.hover` |
| Fill (checked) | Default | `color.interactive.primary.fill.default` |
| Fill (checked) | Hover | `color.interactive.primary.fill.hover` |
| Checkmark icon | Default | `color.interactive.primary.icon.default` |
| Fill | Disabled | `color.disabled.b` |
| Border | Disabled | `color.disabled.c` |
| Label text | Default | `color.text.primary` |
| Focus ring | — | `color.focus.border` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.input.small` |
| Border width | `border.interactive.small` |

---

## CheckboxControl

Same token mapping as Checkbox (visual wrapper variant).

---

## Radio Button

| Property | State | Token |
|----------|-------|-------|
| Border (unselected) | Default | `color.input.border.default` |
| Border (unselected) | Hover | `color.input.border.hover` |
| Fill (selected dot) | Default | `color.interactive.primary.fill.default` |
| Fill (selected dot) | Hover | `color.interactive.primary.fill.hover` |
| Outer ring (selected) | Default | `color.interactive.primary.fill.default` |
| Fill | Disabled | `color.disabled.b` |
| Label text | Default | `color.text.primary` |
| Focus ring | — | `color.focus.border` |

| Property | Token |
|----------|-------|
| Border width | `border.interactive.small` |

---

## Dropdown

### Trigger (same as Input Field)

| Property | State | Token |
|----------|-------|-------|
| Background | Default | `color.input.fill.default` |
| Border | Default | `color.input.border.default` |
| Border | Hover | `color.input.border.hover` |
| Border | Active | `color.input.border.active` |
| Text (value) | Default | `color.input.text.default` |
| Text (placeholder) | Default | `color.text.placeholder` |
| Caret icon | Default | `color.input.icon.default` |
| Label | Default | `color.text.secondary` |

### Dropdown Menu (popover)

| Property | Token |
|----------|-------|
| Background | `color.elevation.level-1` |
| Border | `color.border.elevation` |
| Border radius | `border-radius.popover.medium` |
| Item text | `color.text.primary` |
| Item hover fill | `color.interactive.secondary.fill.hover` |
| Item selected fill | `color.selected.primary.fill.default` |

---

## Toggle

| Property | State | Token |
|----------|-------|-------|
| Track (off) | Default | `color.input.border.default` |
| Track (on) | Default | `color.interactive.primary.fill.default` |
| Track | Disabled | `color.disabled.b` |
| Thumb | Default | `color.elevation.base` |
| Focus ring | — | `color.focus.border` |

---

## Date Picker

Uses Input Field tokens for the trigger. Calendar popover:

| Property | State | Token |
|----------|-------|-------|
| Popover background | — | `color.elevation.level-1` |
| Day text | Default | `color.text.primary` |
| Day text | Disabled | `color.disabled.a` |
| Selected day fill | — | `color.interactive.primary.fill.default` |
| Selected day text | — | `color.interactive.primary.text.default` |
| Today indicator | — | `color.interactive.primary.fill.default` |
| Hover fill | — | `color.interactive.secondary.fill.hover` |
| Border radius (popover) | — | `border-radius.popover.medium` |

---

## Double Range Input

| Property | State | Token |
|----------|-------|-------|
| Track (filled) | Default | `color.interactive.primary.fill.default` |
| Track (unfilled) | Default | `color.border.secondary` |
| Thumb | Default | `color.interactive.primary.fill.default` |
| Thumb | Hover | `color.interactive.primary.fill.hover` |
| Thumb border | Default | `color.elevation.base` |
| Min/max labels | Default | `color.text.secondary` |
| Focus ring | — | `color.focus.border` |

Input fields within the component use the same tokens as Input Field.

---

## Stepper

| Property | State | Token |
|----------|-------|-------|
| Button fill | Default | `color.interactive.secondary.fill.default` |
| Button fill | Hover | `color.interactive.secondary.fill.hover` |
| Button icon | Default | `color.interactive.secondary.icon.default` |
| Button | Disabled | `color.disabled.b` |
| Value text | Default | `color.text.primary` |
| Border | Default | `color.input.border.default` |
| Focus ring | — | `color.focus.border` |
