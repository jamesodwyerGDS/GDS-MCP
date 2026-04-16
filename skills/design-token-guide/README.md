# Design Token Guide

A Claude Code skill that helps designers find and apply the correct GDS (Global Design System) design tokens for their Figma and Token Studio work.

## What it does

This skill acts as a design token lookup assistant. It answers three types of questions:

1. **"What tokens do I use for [component]?"** - Returns the full token mapping for a component across all states and properties
2. **"What is [token path] used for?"** - Explains a token's purpose and which components reference it
3. **"I need a token for [property] + [state] on [element]"** - Finds the specific token for a described use case

When a token doesn't exist yet, the skill suggests alternatives and logs the gap as a Jira subtask under the token migration epic (GDS-400).

## When it activates

The skill triggers when someone asks about:

- Design tokens, token usage, or which token to apply
- Token names like `color.interactive`, `color.feedback`, `border-radius`, `typography`, or any dot-notation token path
- Colours, spacing, borders, typography, or states for a Figma component

## Component coverage

| Category | Components |
|----------|------------|
| **Buttons** | Button (primary, secondary, tertiary, ghost, transaction), CircleButton, SquareButton, PillButton, CloseButton, PaginationButton |
| **Form controls** | Input Field, Checkbox, CheckboxControl, Radio Button, Dropdown, Toggle, Date Picker, Double Range Input, Stepper |
| **Feedback and status** | Alert, Toast, Badge, Loading Spinner |
| **Overlays and containers** | Modal, Side Panel, Tooltip, Accordion, Divider, Image, Countdown Timer, Filterbar, Toggler BarBlock, Payment Icons |
| **Shared tokens** | Disabled, Focus, Text, Icon, Border, Elevation |

## Token tiers

| Tier | Example | Purpose |
|------|---------|---------|
| Core | `core.dimension.100` | Raw values (spacing scale, font sizes) |
| Brand | `color.brand.01` | Brand palette colours |
| Semantic | `color.interactive.primary.fill.default` | Contextual meaning - describes what it's for |
| Component | `button.spacing.large.horizontalPadding` | Component-specific overrides |

Designers should almost always use **semantic** or **component** tier tokens.

## Project structure

```
design-token-guide/
  SKILL.md                                   # Skill definition and instructions
  README.md                                  # This file
  references/
    semantic-categories.md                   # Token category index
    components/
      buttons.md                             # Button component token mappings
      form-controls.md                       # Form control token mappings
      feedback-status.md                     # Alert, Toast, Badge, Spinner tokens
      overlays-containers.md                 # Modal, Tooltip, Accordion, etc.
      shared-tokens.md                       # Disabled, focus, text, icon, border, elevation
```

## Installation

Install as a Claude Code skill:

```bash
claude skill add /path/to/design-token-guide
```

## Dependencies

- **Jira MCP server** - Used for logging token gap subtasks under epic GDS-400
