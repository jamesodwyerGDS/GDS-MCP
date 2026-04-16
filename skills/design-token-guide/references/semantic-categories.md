# Semantic Token Categories

> Quick reference: which semantic category covers which elements and components.

| Category | Token Pattern | Properties | Used In |
|----------|--------------|------------|---------|
| **interactive** | `color.interactive.{variant}.*` | Fill, Text, Icon, Border | Button, CircleButton, SquareButton, PillButton, Filterbar, PaginationButton |
| **disabled** | `color.disabled.a/b/c` | Fill, Text/Icon, Border | All interactive components |
| **focus** | `color.focus.border` | Border | All interactive components |
| **text** | `color.text.*` | Text | All components with text |
| **icon** | `color.icon.*` | Icon | All components with icons |
| **border** | `color.border.*` | Border | Accordion, Divider, Modal, Side Panel |
| **input** | `color.input.*` | Fill, Border, Text, Icon | Input Field, Dropdown, Date Picker, Checkbox, Radio Button, Toggle |
| **feedback** | `color.feedback.*` | Fill, Text, Icon, Border | Alert, Toast, Input validation |
| **selected** | `color.selected.*` | Fill, Text, Border | PillButton, Dropdown items |
| **status** | `color.status.*` | Fill, Text, Icon | Badge |
| **elevation** | `color.elevation.*` | Background, Shadow | Modal, Side Panel, Dropdown menu, Tooltip, Toast |
| **surface** | `color.surface.*` | Background | Page sections, containers |

## Interactive Variants

| Variant | When to use | Components |
|---------|------------|------------|
| `primary` | Main call-to-action, solid fill | Primary buttons, checked checkboxes, active pagination |
| `secondary` | Outline / bordered alternative | Secondary buttons, dropdown items hover |
| `tertiary` | Low-emphasis with dark border | Tertiary buttons |
| `ghost` | Minimal / transparent | Ghost buttons, close buttons |
| `transaction` | Purchase actions, green | Buy/checkout buttons |
| `inverse` | On dark backgrounds | Buttons on dark sections |

## Feedback Variants

| Variant | Token pattern | When to use |
|---------|--------------|------------|
| `error` | `color.feedback.*.error` | Validation errors, destructive alerts |
| `success` | `color.feedback.*.success` | Confirmations, success states |
| `warning` | `color.feedback.*.warning` | Caution states, non-blocking issues |
| `info` | `color.feedback.*.info` | Informational messages, tips |
