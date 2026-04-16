# Feedback & Status Tokens

Covers: Alert, Toast, Badge, Loading Spinner

---

## Alert

| Property | Error | Success | Warning | Info |
|----------|-------|---------|---------|------|
| Fill | `color.feedback.fill.error` | `color.feedback.fill.success` | `color.feedback.fill.warning` | `color.feedback.fill.info` |
| Icon | `color.feedback.icon.error` | `color.feedback.icon.success` | `color.feedback.icon.warning` | `color.feedback.icon.info` |
| Text | `color.feedback.text.error` | `color.feedback.text.success` | `color.feedback.text.warning` | `color.feedback.text.info` |
| Border | `color.feedback.border.error` | `color.feedback.border.success` | `color.feedback.border.warning` | `color.feedback.border.info` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.container.medium` |

---

## Toast

Same feedback tokens as Alert (typically `info` or `success` variants only).

| Property | Token |
|----------|-------|
| Border radius | `border-radius.container.medium` |
| Elevation | `color.elevation.level-3` |

---

## Badge

| Property | Variant | Token |
|----------|---------|-------|
| Fill | Active | `color.feedback.fill.success` |
| Fill | Inactive | `color.elevation.inverse` |
| Text | — | `color.text.inverse` |

| Property | Token |
|----------|-------|
| Border radius | `border-radius.interactive.full` |

---

## Loading Spinner

| Property | Variant | Token |
|----------|---------|-------|
| Arc | Primary | `color.interactive.primary.fill.default` |
| Arc | Secondary | `color.icon.secondary` |
| Arc | Inverse | `color.text.inverse` |

| Size | Token |
|------|-------|
| Small (24px) | `icon.size.large` |
| Medium (32px) | `icon.size.xlarge` |
| Large (72px) | — (gap: token needed) |
