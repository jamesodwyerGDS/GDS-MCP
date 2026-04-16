# Button Tokens

Covers: Button, CircleButton, SquareButton, PillButton, CloseButton, PaginationButton

---

## Button

### Primary — Colour

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | `color.interactive.primary.fill.default` |
| Fill | Hover | `color.interactive.primary.fill.hover` |
| Fill | Pressed | `color.interactive.primary.fill.pressed` |
| Text | Default | `color.interactive.primary.text.default` |
| Icon | Default | `color.interactive.primary.icon.default` |

### Secondary — Colour

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | `color.interactive.secondary.fill.default` |
| Fill | Hover | `color.interactive.secondary.fill.hover` |
| Fill | Pressed | `color.interactive.secondary.fill.pressed` |
| Border | Default | `color.interactive.secondary.border.default` |
| Border | Hover | `color.interactive.secondary.border.hover` |
| Text | Default | `color.interactive.secondary.text.default` |
| Text | Hover | `color.interactive.secondary.text.hover` |

### Tertiary — Colour

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | `color.interactive.tertiary.fill.default` |
| Fill | Hover | `color.interactive.tertiary.fill.hover` |
| Border | Default | `color.interactive.tertiary.border.default` |
| Text | Default | `color.interactive.tertiary.text.default` |

### Ghost — Colour

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | Transparent (no token) |
| Fill | Hover | `color.interactive.ghost.fill.hover` |
| Text | Default | `color.interactive.ghost.text.default` |
| Icon | Default | `color.interactive.ghost.icon.default` |

### Transaction — Colour

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | `color.interactive.transaction.fill.default` |
| Fill | Hover | `color.interactive.transaction.fill.hover` |
| Fill | Pressed | `color.interactive.transaction.fill.pressed` |
| Text | Default | `color.interactive.transaction.text.default` |

### Disabled (all button variants)

| Property | Token |
|----------|-------|
| Fill | `color.disabled.b` |
| Text | `color.disabled.a` |
| Border | `color.disabled.c` |

### Focus (all button variants)

| Property | Token |
|----------|-------|
| Focus ring | `color.focus.border` |

### Button — Spacing

| Property | Token |
|----------|-------|
| Horizontal padding | `button.spacing.large.horizontalPadding` |
| Vertical padding | `button.spacing.large.verticalPadding` |
| Icon gap | `layout.spacing.interactiveGap` |

### Button — Border

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.small` |
| Border width (secondary/tertiary) | `border.interactive.xsmall` |
| Border width (active/focus) | `border.interactive.small` |

### Button — Typography

| Property | Token |
|----------|-------|
| Standard | `semantic.typography.label.medium` |
| Transaction | `semantic.typography.label.large` |

---

## CircleButton

Uses the same interactive colour tokens as Button, per variant (primary, secondary, tertiary, inverse).

| Property | State | Token |
|----------|-------|-------|
| Fill | Default | `color.interactive.{variant}.fill.default` |
| Fill | Hover | `color.interactive.{variant}.fill.hover` |
| Icon | Default | `color.interactive.{variant}.icon.default` |
| Border | Default | `color.interactive.{variant}.border.default` |
| Focus ring | — | `color.focus.border` |

| Property | Token |
|----------|-------|
| Icon size | `icon.size.large` |
| Border radius | `border-radius.interactive.full` |

---

## SquareButton

Same as CircleButton, except:

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.small` |

---

## PillButton

| Property | State | Token |
|----------|-------|-------|
| Fill (unselected) | Default | `color.interactive.secondary.fill.default` |
| Fill (selected) | Default | `color.selected.primary.fill.default` |
| Text (unselected) | Default | `color.interactive.secondary.text.default` |
| Text (selected) | Default | `color.selected.primary.text.default` |
| Border | Default | `color.interactive.secondary.border.default` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.full` |

---

## CloseButton

| Property | State | Token |
|----------|-------|-------|
| Icon | Default | `color.icon.primary` |
| Icon | Hover | `color.interactive.ghost.icon.hover` |
| Fill | Hover | `color.interactive.ghost.fill.hover` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.full` |

---

## PaginationButton

| Property | State | Token |
|----------|-------|-------|
| Fill (inactive) | Default | `color.elevation.base` |
| Fill (active) | Default | `color.interactive.primary.fill.default` |
| Fill | Hover | `color.interactive.primary.fill.hover` |
| Text (inactive) | Default | `color.text.primary` |
| Text (active) | Default | `color.interactive.primary.text.default` |
| Border | Default | `color.border.primary` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.small` |
