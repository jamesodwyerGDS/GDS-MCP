# GDS - Global Design System

The Global Design System provides consistent UI components for the Marketplace digital experience. Use these tokens and components to build accessible, on-brand interfaces.

---

## Tailwind Configuration

Copy this complete configuration to ensure Figma Make generates matching Tailwind CSS:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      // ─────────────────────────────────────────────────────────────────
      // COLORS
      // ─────────────────────────────────────────────────────────────────
      colors: {
        // Primary
        neptune: '#024DDF',

        // Secondary
        cosmos: '#121212',
        granite: '#646464',
        spotlight: '#FFFFFF',

        // Tertiary
        earth: '#048851',
        mars: '#EB0000',
        jupiter: '#FFB932',
        callisto: '#A733FF',
        ganymede: '#21FFF2',
        titan: '#FBFF2C',

        // Dark Mode (for dark backgrounds)
        'neptune-bright': '#3074FE',
        'mars-bright': '#FF3838',
        'callisto-bright': '#BD66FF',

        // Structural
        slate: '#949494',
        moonrock: '#BFBFBF',
        ammonite: '#D6D6D6',
        diatomite: '#EBEBEB',
        lunar: '#F6F6F6',

        // Semantic Button Colors
        button: {
          primary: '#024DDF',
          'primary-hover': '#0141B8',
          'primary-pressed': '#033399',
          inverse: '#121212',
          'inverse-hover': '#2A2A2A',
          'inverse-pressed': '#3A3A3A',
          transactional: '#048851',
          'transactional-hover': '#018A57',
          'transactional-pressed': '#016B45',
          disabled: '#D6D6D6',
          'disabled-text': '#949494',
        }
      },

      // ─────────────────────────────────────────────────────────────────
      // SPACING (8px baseline grid)
      // ─────────────────────────────────────────────────────────────────
      spacing: {
        'lounge': '4px',      // Tight inline spacing, icon gaps
        'club': '8px',        // Small padding, tight component gaps
        'hall': '12px',       // Compact padding, form elements
        'auditorium': '16px', // Standard component padding
        'theatre': '20px',    // Medium padding, card content
        'amphitheatre': '24px', // Default spacing between elements
        'arena': '32px',      // Section gaps, card padding
        'stadium': '48px',    // Large section spacing
        'dome': '64px',       // Major section separation
        'field': '88px',      // Page section margins, hero spacing
      },

      // ─────────────────────────────────────────────────────────────────
      // TYPOGRAPHY
      // ─────────────────────────────────────────────────────────────────
      fontFamily: {
        primary: ['Averta', 'sans-serif'],
      },

      fontWeight: {
        regular: '400',
        semibold: '600',
        bold: '700',
        black: '900',      // Headings
      },

      fontSize: {
        // Display (Desktop) - Always uppercase, black weight
        'mauna': ['54px', { lineHeight: '54px', letterSpacing: '2.7px', fontWeight: '900' }],
        'everest': ['44px', { lineHeight: '44px', letterSpacing: '2.2px', fontWeight: '900' }],
        'kilimanjaro': ['32px', { lineHeight: '34px', letterSpacing: '1.6px', fontWeight: '900' }],
        'vinson': ['24px', { lineHeight: '28px', letterSpacing: '0.48px', fontWeight: '900' }],
        'blanc': ['20px', { lineHeight: '24px', letterSpacing: '0.4px', fontWeight: '900' }],

        // Display (Mobile) - Always uppercase, black weight
        'mauna-mobile': ['44px', { lineHeight: '44px', letterSpacing: '2.2px', fontWeight: '900' }],
        'everest-mobile': ['32px', { lineHeight: '32px', letterSpacing: '1.6px', fontWeight: '900' }],
        'kilimanjaro-mobile': ['24px', { lineHeight: '26px', letterSpacing: '1.2px', fontWeight: '900' }],
        'vinson-mobile': ['22px', { lineHeight: '24px', letterSpacing: '0.44px', fontWeight: '900' }],
        'blanc-mobile': ['18px', { lineHeight: '22px', letterSpacing: '0.36px', fontWeight: '900' }],

        // Body
        'etna': ['14px', { lineHeight: '20px', letterSpacing: '0.32px', fontWeight: '400' }],
        'rainier': ['16px', { lineHeight: '24px', letterSpacing: '0.32px', fontWeight: '400' }],
        'boise': ['16px', { lineHeight: '24px', letterSpacing: '0.32px', fontWeight: '600' }],
        'fiji': ['18px', { lineHeight: '26px', letterSpacing: '0.36px', fontWeight: '600' }],

        // Section
        'matterhorn': ['28px', { lineHeight: '34px', letterSpacing: '0.56px', fontWeight: '900' }],
      },

      // ─────────────────────────────────────────────────────────────────
      // BORDER RADIUS
      // ─────────────────────────────────────────────────────────────────
      borderRadius: {
        'none': '0',      // Cards
        'xs': '2px',      // Inputs
        'sm': '4px',      // Badges, toasts, tooltips, buttons
        'DEFAULT': '4px', // Standard radius
        'pill': '24px',   // Pill buttons, filter chips
        'full': '9999px', // Circle buttons
      },

      // ─────────────────────────────────────────────────────────────────
      // BORDER WIDTH
      // ─────────────────────────────────────────────────────────────────
      borderWidth: {
        DEFAULT: '1px',
        '0': '0',
        '1': '1px',
        '2': '2px',
      },

      // ─────────────────────────────────────────────────────────────────
      // GAP (Grid gutters)
      // ─────────────────────────────────────────────────────────────────
      gap: {
        'gutter': '24px',
        'gutter-mobile': '16px',
      },

      // ─────────────────────────────────────────────────────────────────
      // COMPONENT HEIGHTS (Pixel-perfect sizing)
      // ─────────────────────────────────────────────────────────────────
      height: {
        'btn': '44px',           // Standard button height
        'btn-sm': '36px',        // Small button height
        'btn-lg': '52px',        // Large button height
        'input': '48px',         // Input field height
        'badge-sm': '20px',      // Small badge height
        'badge': '24px',         // Default badge height
        'badge-lg': '28px',      // Large badge height
        'checkbox': '20px',      // Checkbox/radio box height
        'toggle': '24px',        // Toggle switch height
      },

      // ─────────────────────────────────────────────────────────────────
      // COMPONENT WIDTHS (Minimum widths for consistency)
      // ─────────────────────────────────────────────────────────────────
      minWidth: {
        'btn': '100px',          // Standard button min-width
        'btn-transactional': '120px', // Transactional button min-width
        'input': '200px',        // Input field min-width
        'toast': '300px',        // Toast min-width
      },

      // ─────────────────────────────────────────────────────────────────
      // MAX WIDTH (Layout and components)
      // ─────────────────────────────────────────────────────────────────
      maxWidth: {
        'content': '1280px',
        'toast': '400px',        // Toast max-width
      },

      // ─────────────────────────────────────────────────────────────────
      // WIDTH (Fixed component widths)
      // ─────────────────────────────────────────────────────────────────
      width: {
        'btn-icon': '44px',      // Icon-only button width
        'checkbox': '20px',      // Checkbox/radio box width
        'toggle': '44px',        // Toggle switch width
      },
    }
  }
}
```

---

## Design Tokens Reference

### Colors

Use only these defined colors. Do not create tints, gradients, or new colors.

| Token            | Hex       | Tailwind Class                                 | Usage                                     |
| ---------------- | --------- | ---------------------------------------------- | ----------------------------------------- |
| **Primary**      |           |                                                |                                           |
| `neptune`        | `#024DDF` | `bg-neptune`, `text-neptune`, `border-neptune` | Primary CTAs, interactive elements, links |
| **Secondary**    |           |                                                |                                           |
| `cosmos`         | `#121212` | `bg-cosmos`, `text-cosmos`, `border-cosmos`    | Headlines, body text, dark backgrounds    |
| `granite`        | `#646464` | `text-granite`                                 | Secondary text, icons                     |
| `spotlight`      | `#FFFFFF` | `bg-spotlight`, `text-spotlight`               | Light backgrounds, text on dark           |
| **Tertiary**     |           |                                                |                                           |
| `earth`          | `#048851` | `bg-earth`                                     | Transactional/purchase buttons, success   |
| `mars`           | `#EB0000` | `text-mars`, `border-mars`                     | Error states only                         |
| `jupiter`        | `#FFB932` | `bg-jupiter`                                   | Warning states                            |
| `callisto`       | `#A733FF` | `bg-callisto`                                  | Accents                                   |
| `ganymede`       | `#21FFF2` | `bg-ganymede`                                  | Filtering                                 |
| **Structural**   |           |                                                |                                           |
| `slate`          | `#949494` | `text-slate`, `border-slate`                   | Disabled states, subtle borders           |
| `moonrock`       | `#BFBFBF` | `border-moonrock`                              | Dividers, inactive elements               |
| `ammonite`       | `#D6D6D6` | `bg-ammonite`, `border-ammonite`               | Light borders, disabled backgrounds       |
| `diatomite`      | `#EBEBEB` | `bg-diatomite`                                 | Subtle backgrounds                        |
| `lunar`          | `#F6F6F6` | `bg-lunar`                                     | Page backgrounds, cards                   |
| **Dark Mode**    |           |                                                |                                           |
| `neptune-bright` | `#3074FE` | `text-neptune-bright`                          | CTAs on dark backgrounds                  |
| `mars-bright`    | `#FF3838` | `text-mars-bright`                             | Errors on dark backgrounds                |

### Typography

Font family: **Averta** (`font-primary`)

| Token                             | Size | Weight | Line Height | Letter Spacing | Tailwind Class               | Usage                        |
| --------------------------------- | ---- | ------ | ----------- | -------------- | ---------------------------- | ---------------------------- |
| **Display (Desktop)** - uppercase |      |        |             |                |                              |                              |
| `mauna`                           | 54px | 700    | 54px        | 2.7px          | `text-mauna uppercase`       | Hero headlines               |
| `everest`                         | 44px | 700    | 44px        | 2.2px          | `text-everest uppercase`     | Page titles                  |
| `kilimanjaro`                     | 32px | 700    | 34px        | 1.6px          | `text-kilimanjaro uppercase` | Section titles               |
| `vinson`                          | 24px | 700    | 28px        | 0.48px         | `text-vinson uppercase`      | Subsection titles            |
| `blanc`                           | 20px | 700    | 24px        | 0.4px          | `text-blanc uppercase`       | Card titles                  |
| **Body**                          |      |        |             |                |                              |                              |
| `rainier`                         | 16px | 400    | 24px        | 0.32px         | `text-rainier`               | Body text, paragraphs        |
| `boise`                           | 16px | 600    | 24px        | 0.32px         | `text-boise`                 | Labels, emphasized text      |
| `fiji`                            | 18px | 600    | 26px        | 0.36px         | `text-fiji`                  | Subtopics                    |
| **Section**                       |      |        |             |                |                              |                              |
| `matterhorn`                      | 28px | 700    | 34px        | 0.56px         | `text-matterhorn capitalize` | Section headers (title case) |

### Spacing (8px Baseline Grid)

| Token          | Value | Tailwind Classes                                       | Usage                               |
| -------------- | ----- | ------------------------------------------------------ | ----------------------------------- |
| `lounge`       | 4px   | `p-lounge`, `m-lounge`, `gap-lounge`                   | Tight inline spacing, icon gaps     |
| `club`         | 8px   | `p-club`, `m-club`, `gap-club`                         | Small padding, tight component gaps |
| `hall`         | 12px  | `p-hall`, `m-hall`, `gap-hall`                         | Compact padding, form elements      |
| `auditorium`   | 16px  | `p-auditorium`, `m-auditorium`, `gap-auditorium`       | Standard component padding          |
| `theatre`      | 20px  | `p-theatre`, `m-theatre`, `gap-theatre`                | Medium padding, card content        |
| `amphitheatre` | 24px  | `p-amphitheatre`, `m-amphitheatre`, `gap-amphitheatre` | Default spacing between elements    |
| `arena`        | 32px  | `p-arena`, `m-arena`, `gap-arena`                      | Section gaps, card padding          |
| `stadium`      | 48px  | `p-stadium`, `m-stadium`, `gap-stadium`                | Large section spacing               |
| `dome`         | 64px  | `p-dome`, `m-dome`, `gap-dome`                         | Major section separation            |
| `field`        | 88px  | `p-field`, `m-field`, `gap-field`                      | Page section margins, hero spacing  |

### Border Radius

| Context                  | Value    | Tailwind Class                  |
| ------------------------ | -------- | ------------------------------- |
| Inputs                   | `2px`    | `rounded-xs` or `rounded-[2px]` |
| Buttons                  | `4px`    | `rounded` or `rounded-sm`       |
| Badges, Toasts, Tooltips | `4px`    | `rounded-sm`                    |
| Cards                    | `2px`    | `rounded-md`                    |
| Pill shapes (filterbar)  | `24px`   | `rounded-pill`                  |
| Circle buttons           | `9999px` | `rounded-full`                  |

### Border Colors

| Context             | Color              | Tailwind Class    |
| ------------------- | ------------------ | ----------------- |
| Primary interactive | Neptune `#024DDF`  | `border-neptune`  |
| Default container   | Cosmos `#121212`   | `border-cosmos`   |
| Subtle/divider      | Ammonite `#D6D6D6` | `border-ammonite` |
| Inactive            | Moonrock `#BFBFBF` | `border-moonrock` |
| Disabled            | Slate `#949494`    | `border-slate`    |
| Error               | Mars `#EB0000`     | `border-mars`     |

---

## Component Specifications

**CRITICAL: These specs ensure pixel-perfect component rendering. Always include all dimensions.**

### Button Specifications

| Property           | Standard                | Transactional | Icon-Only  |
| ------------------ | ----------------------- | ------------- | ---------- |
| **Height**         | 44px                    | 44px          | 44px       |
| **Min-Width**      | 100px                   | 120px         | 44px       |
| **Padding X**      | 16px                    | 16px          | 10px       |
| **Padding Y**      | 10px                    | 9px           | 10px       |
| **Border Radius**  | 4px                     | 4px           | 4px / full |
| **Border Width**   | 1px (outlined variants) | 1px           | 1px        |
| **Icon Size**      | 24px                    | 24px          | 24px       |
| **Icon Gap**       | 8px                     | 8px           | 0          |
| **Font Size**      | 16px                    | 18px          | —          |
| **Font Weight**    | 600                     | 600           | —          |
| **Line Height**    | 24px                    | 26px          | —          |
| **Letter Spacing** | 0.32px                  | 0.36px        | —          |

#### Button Tailwind Classes (Copy-Paste Ready)

```css
/* Standard Button */
.btn-standard {
  @apply h-[44px] min-w-[100px] px-auditorium py-[10px] rounded-sm gap-club
         inline-flex items-center justify-center
         font-primary font-semibold text-[16px] leading-[24px] tracking-[0.32px];
}

/* Transactional Button */
.btn-transactional {
  @apply h-[44px] min-w-[120px] px-auditorium py-[9px] rounded-sm gap-club
         inline-flex items-center justify-center
         font-primary font-semibold text-[18px] leading-[26px] tracking-[0.36px] capitalize;
}

/* Icon-Only Button */
.btn-icon {
  @apply h-[44px] w-[44px] p-[10px] rounded-sm
         inline-flex items-center justify-center;
}

/* Icon-Only Circle Button */
.btn-icon-circle {
  @apply h-[44px] w-[44px] p-[10px] rounded-full
         inline-flex items-center justify-center;
}
```

#### Button Usage Rules

| Rule                        | Requirement                                                                 |
| --------------------------- | --------------------------------------------------------------------------- |
| **Default Button Type**     | Always use Primary buttons unless in checkout area or explicitly asked otherwise |
| **Button Pairing**          | When using 2 buttons together, Primary must always be paired with Secondary |
| **Checkout Exception**      | Transactional buttons are used in checkout/payment flows                    |
| **Never Pair**              | Never use two Primary buttons side by side                                  |
| **Button Order**            | Secondary button first (left), Primary button second (right)                |

### Input Field Specifications

| Property            | Default | With Label        |
| ------------------- | ------- | ----------------- |
| **Height**          | 48px    | 48px (input only) |
| **Min-Width**       | 200px   | 200px             |
| **Padding X**       | 12px    | 12px              |
| **Padding Y**       | 12px    | 12px              |
| **Border Width**    | 1px     | 1px               |
| **Border Radius**   | 2px     | 2px               |
| **Font Size**       | 16px    | 16px              |
| **Line Height**     | 24px    | 24px              |
| **Label Gap**       | —       | 8px               |
| **Label Font Size** | —       | 14px              |

#### Input Tailwind Classes (Copy-Paste Ready)

```css
/* Input Field */
.input-field {
  @apply h-[48px] min-w-[200px] px-hall py-hall
         border border-ammonite rounded-[2px]
         font-primary text-[16px] leading-[24px] text-cosmos
         placeholder:text-granite
         focus:border-neptune focus:outline-none focus:ring-2 focus:ring-neptune/20
         disabled:bg-lunar disabled:border-slate disabled:text-slate;
}

/* Input with Error */
.input-field-error {
  @apply border-mars focus:border-mars focus:ring-mars/20;
}

/* Input Label */
.input-label {
  @apply block mb-club font-primary text-etna text-cosmos;
}
```

### Badge Specifications

| Property          | Small | Default | Large |
| ----------------- | ----- | ------- | ----- |
| **Height**        | 20px  | 24px    | 28px  |
| **Min-Width**     | —     | —       | —     |
| **Padding X**     | 8px   | 8px     | 12px  |
| **Padding Y**     | 2px   | 4px     | 4px   |
| **Border Radius** | 4px   | 4px     | 4px   |
| **Font Size**     | 12px  | 14px    | 14px  |
| **Font Weight**   | 600   | 600     | 600   |
| **Line Height**   | 16px  | 16px    | 20px  |

#### Badge Tailwind Classes (Copy-Paste Ready)

```css
/* Badge Small */
.badge-sm {
  @apply h-[20px] px-club py-[2px] rounded-sm
         inline-flex items-center justify-center
         font-primary font-semibold text-[12px] leading-[16px];
}

/* Badge Default */
.badge {
  @apply h-[24px] px-club py-[4px] rounded-sm
         inline-flex items-center justify-center
         font-primary font-semibold text-[14px] leading-[16px];
}

/* Badge Large */
.badge-lg {
  @apply h-[28px] px-hall py-[4px] rounded-sm
         inline-flex items-center justify-center
         font-primary font-semibold text-[14px] leading-[20px];
}
```

### Toast Specifications

| Property              | Value |
| --------------------- | ----- |
| **Min-Width**         | 300px |
| **Max-Width**         | 400px |
| **Padding X**         | 16px  |
| **Padding Y**         | 12px  |
| **Border Radius**     | 4px   |
| **Icon Size**         | 24px  |
| **Icon Gap**          | 12px  |
| **Title Font Size**   | 16px  |
| **Title Font Weight** | 600   |
| **Body Font Size**    | 14px  |

#### Toast Tailwind Classes (Copy-Paste Ready)

```css
/* Toast Container */
.toast {
  @apply min-w-[300px] max-w-[400px] px-auditorium py-hall rounded-sm
         flex items-start gap-hall
         bg-spotlight shadow-lg;
}

/* Toast Icon */
.toast-icon {
  @apply w-[24px] h-[24px] flex-shrink-0;
}

/* Toast Title */
.toast-title {
  @apply font-primary font-semibold text-[16px] leading-[24px] text-cosmos;
}

/* Toast Body */
.toast-body {
  @apply font-primary text-[14px] leading-[20px] text-granite;
}
```

### Card Specifications

| Property          | Default        | Compact | Featured |
| ----------------- | -------------- | ------- | -------- |
| **Padding**       | 24px           | 16px    | 32px     |
| **Border Radius** | 8px            | 8px     | 8px      |
| **Border Width**  | 1px (optional) | 1px     | 0        |
| **Shadow**        | none / sm      | none    | md       |
| **Min-Width**     | —              | —       | —        |

#### Card Tailwind Classes (Copy-Paste Ready)

```css
/* Card Default */
.card {
  @apply p-amphitheatre rounded-md bg-spotlight;
}

/* Card with Border */
.card-bordered {
  @apply p-amphitheatre rounded-md bg-spotlight border border-ammonite;
}

/* Card Compact */
.card-compact {
  @apply p-auditorium rounded-md bg-spotlight;
}

/* Card Featured */
.card-featured {
  @apply p-arena rounded-md bg-spotlight shadow-md;
}
```

### Checkbox & Radio Specifications

| Property            | Checkbox    | Radio         |
| ------------------- | ----------- | ------------- |
| **Box Size**        | 20px × 20px | 20px × 20px   |
| **Border Width**    | 2px         | 2px           |
| **Border Radius**   | 4px         | full (circle) |
| **Check/Dot Size**  | 14px        | 10px          |
| **Label Gap**       | 8px         | 8px           |
| **Label Font Size** | 16px        | 16px          |

#### Checkbox/Radio Tailwind Classes (Copy-Paste Ready)

```css
/* Checkbox Box */
.checkbox-box {
  @apply h-[20px] w-[20px] border-2 border-cosmos rounded-sm
         flex items-center justify-center
         checked:bg-neptune checked:border-neptune
         focus:ring-2 focus:ring-neptune/20;
}

/* Radio Box */
.radio-box {
  @apply h-[20px] w-[20px] border-2 border-cosmos rounded-full
         flex items-center justify-center
         checked:border-neptune
         focus:ring-2 focus:ring-neptune/20;
}

/* Radio Inner Dot (when checked) */
.radio-dot {
  @apply w-[10px] h-[10px] rounded-full bg-neptune;
}

/* Checkbox/Radio Label */
.checkbox-label,
.radio-label {
  @apply ml-club font-primary text-[16px] leading-[24px] text-cosmos;
}
```

### Heading Specifications

**CRITICAL: All headings use font-weight 900 (black), text-cosmos color, text-align left, and include a decorative bar above.**

#### Heading Bar (Decorative Element)

All display headings include a short decorative bar above the text. The bar height scales with heading size:

| Property          | Value            | Tailwind     |
| ----------------- | ---------------- | ------------ |
| **Width**         | 32px             | `w-[32px]`   |
| **Height (H1)**   | 8px              | `h-[8px]`    |
| **Height (H2)**   | 8px              | `h-[8px]`    |
| **Height (H3)**   | 6px              | `h-[6px]`    |
| **Height (H4)**   | 4px              | `h-[4px]`    |
| **Height (H5)**   | 4px              | `h-[4px]`    |
| **Color**         | Cosmos (#121212) | `bg-cosmos`  |
| **Border Radius** | 0 (square)       | `rounded-none` |
| **Gap Below Bar** | 8px              | `mb-club`    |
| **Alignment**     | Left             | (default)    |

**Heading Bar Rules:**
- **Always align left** - The bar must be left-aligned, never centered or right-aligned
- **Always match font color** - The bar color must match the heading text color (Cosmos #121212)
- **Scale with heading** - Bar height varies by heading level (8px for H1-H2, 6px for H3, 4px for H4-H5)

#### Display Headings (Desktop)

| Level | Token         | Size | Weight | Line Height | Letter Spacing | Transform | Usage                         |
| ----- | ------------- | ---- | ------ | ----------- | -------------- | --------- | ----------------------------- |
| H1    | `mauna`       | 54px | 900    | 54px        | 2.7px          | uppercase | Hero headlines, landing pages |
| H2    | `everest`     | 44px | 900    | 44px        | 2.2px          | uppercase | Page titles, major sections   |
| H3    | `kilimanjaro` | 32px | 900    | 34px        | 1.6px          | uppercase | Section titles                |
| H4    | `vinson`      | 24px | 900    | 28px        | 0.48px         | uppercase | Subsection titles             |
| H5    | `blanc`       | 20px | 900    | 24px        | 0.4px          | uppercase | Card titles, minor headings   |

#### Display Headings (Mobile)

| Level | Token                | Size | Weight | Line Height | Letter Spacing | Transform |
| ----- | -------------------- | ---- | ------ | ----------- | -------------- | --------- |
| H1    | `mauna-mobile`       | 44px | 900    | 44px        | 2.2px          | uppercase |
| H2    | `everest-mobile`     | 32px | 900    | 32px        | 1.6px          | uppercase |
| H3    | `kilimanjaro-mobile` | 24px | 900    | 26px        | 1.2px          | uppercase |
| H4    | `vinson-mobile`      | 22px | 900    | 24px        | 0.44px         | uppercase |
| H5    | `blanc-mobile`       | 18px | 900    | 22px        | 0.36px         | uppercase |

#### Section & Content Headings

| Type           | Token        | Size | Weight | Line Height | Letter Spacing | Transform  | Usage                        |
| -------------- | ------------ | ---- | ------ | ----------- | -------------- | ---------- | ---------------------------- |
| Section Header | `matterhorn` | 28px | 900    | 34px        | 0.56px         | capitalize | Section headers (title case) |
| Subtopic       | `fiji`       | 18px | 600    | 26px        | 0.36px         | none       | Subtopic headings            |

#### Heading Tailwind Classes (Copy-Paste Ready)

```css
/* Heading Bar - decorative element above display headings (height varies by level) */
/* IMPORTANT: Heading bars are SQUARE (no border radius) */
.heading-bar-h1 {
  @apply w-[32px] h-[8px] bg-cosmos mb-club;
}
.heading-bar-h2 {
  @apply w-[32px] h-[8px] bg-cosmos mb-club;
}
.heading-bar-h3 {
  @apply w-[32px] h-[6px] bg-cosmos mb-club;
}
.heading-bar-h4 {
  @apply w-[32px] h-[4px] bg-cosmos mb-club;
}
.heading-bar-h5 {
  @apply w-[32px] h-[4px] bg-cosmos mb-club;
}

/* Base heading styles - ALL headings use these */
.heading-base {
  @apply font-primary font-black text-cosmos text-left;
}

/* Display H1 - Hero (with bar) */
.heading-h1 {
  @apply font-primary font-black text-cosmos text-left
         text-mauna leading-[54px] tracking-[2.7px] uppercase;
}

/* Display H2 - Page Title (with bar) */
.heading-h2 {
  @apply font-primary font-black text-cosmos text-left
         text-everest leading-[44px] tracking-[2.2px] uppercase;
}

/* Display H3 - Section Title (with bar) */
.heading-h3 {
  @apply font-primary font-black text-cosmos text-left
         text-kilimanjaro leading-[34px] tracking-[1.6px] uppercase;
}

/* Display H4 - Subsection Title (with bar) */
.heading-h4 {
  @apply font-primary font-black text-cosmos text-left
         text-vinson leading-[28px] tracking-[0.48px] uppercase;
}

/* Display H5 - Card Title (with bar) */
.heading-h5 {
  @apply font-primary font-black text-cosmos text-left
         text-blanc leading-[24px] tracking-[0.4px] uppercase;
}

/* Section Header (with bar) */
.heading-section {
  @apply font-primary font-black text-cosmos text-left
         text-matterhorn leading-[34px] tracking-[0.56px] capitalize;
}

/* Mobile Responsive Headings */
@screen md {
  .heading-h1-responsive {
    @apply text-mauna leading-[54px] tracking-[2.7px];
  }
  .heading-h2-responsive {
    @apply text-everest leading-[44px] tracking-[2.2px];
  }
  .heading-h3-responsive {
    @apply text-kilimanjaro leading-[34px] tracking-[1.6px];
  }
}
@screen sm {
  .heading-h1-responsive {
    @apply text-mauna-mobile leading-[44px] tracking-[2.2px];
  }
  .heading-h2-responsive {
    @apply text-everest-mobile leading-[32px] tracking-[1.6px];
  }
  .heading-h3-responsive {
    @apply text-kilimanjaro-mobile leading-[26px] tracking-[1.2px];
  }
}
```

#### Heading HTML Structure

Display headings require the decorative bar element:

```html
<!-- Standard heading with bar (use matching bar class for heading level) -->
<div class="heading-wrapper">
  <div class="heading-bar-h1"></div>
  <h1 class="heading-h1">TITLE HEADER</h1>
</div>

<div class="heading-wrapper">
  <div class="heading-bar-h3"></div>
  <h3 class="heading-h3">SECTION TITLE</h3>
</div>

<!-- Or using before pseudo-element -->
<h1 class="heading-h1-with-bar">TITLE HEADER</h1>
```

```css
/* Alternative: Using pseudo-element for the bar (heights vary by level) */
/* IMPORTANT: Heading bars are SQUARE (no border radius) */
.heading-h1-with-bar::before {
  content: "";
  @apply block w-[32px] h-[8px] bg-cosmos mb-club;
}
.heading-h2-with-bar::before {
  content: "";
  @apply block w-[32px] h-[8px] bg-cosmos mb-club;
}
.heading-h3-with-bar::before {
  content: "";
  @apply block w-[32px] h-[6px] bg-cosmos mb-club;
}
.heading-h4-with-bar::before,
.heading-h5-with-bar::before {
  content: "";
  @apply block w-[32px] h-[4px] bg-cosmos mb-club;
}
```

#### Heading Rules

| Rule               | Requirement                                                                           |
| ------------------ | ------------------------------------------------------------------------------------- |
| **Decorative Bar** | All display headings MUST include a 32px wide cosmos bar above (SQUARE, no radius)   |
| **Bar Gap**        | 8px (`mb-club`) between bar and heading text                                          |
| **Font Weight**    | Always 900 (black) - never use lighter weights for headings                           |
| **Text Color**     | Always `text-cosmos` (#121212) on light backgrounds                                   |
| **Text Alignment** | Always `text-left` - never center or right align headings                             |
| **Transform**      | Display headings: `uppercase`, Section headers: `capitalize`                          |
| **Font Family**    | Always Averta (`font-primary`)                                                        |
| **Spacing Below**  | Use `mb-amphitheatre` (24px) after major headings, `mb-auditorium` (16px) after minor |

### Icon Specifications

| Context         | Size | Tailwind Class |
| --------------- | ---- | -------------- |
| Button icon     | 24px | `w-6 h-6`      |
| Input icon      | 20px | `w-5 h-5`      |
| Toast icon      | 24px | `w-6 h-6`      |
| Navigation icon | 24px | `w-6 h-6`      |
| Small icon      | 16px | `w-4 h-4`      |
| Large icon      | 32px | `w-8 h-8`      |

### Alert Specifications

The Alert component displays important messages to users with contextual feedback for errors, warnings, information, and success states.

#### Alert Types

| Type        | Description                                      | Features                                           |
| ----------- | ------------------------------------------------ | -------------------------------------------------- |
| **On-page** | Full-featured alert at top of main content       | Status border, icon, title, body text, buttons     |
| **Nested**  | Simplified inline alert inside other UI elements | Icon and single line of text only (no border/buttons) |

#### Alert Dimensions

| Property              | On-page (Desktop) | On-page (Mobile) | Nested  |
| --------------------- | ----------------- | ---------------- | ------- |
| **Container Padding** | 16px              | 16px             | —       |
| **Status Border**     | 8px top (inside)  | 8px top (inside) | none    |
| **Icon Size**         | 24px              | 24px             | 24px    |
| **Icon to Text Gap**  | 16px              | 16px             | 16px    |
| **Title to Body Gap** | 8px               | 8px              | —       |
| **Button Gap**        | 16px              | 4px (stacked)    | —       |
| **Border Radius**     | 4px               | 4px              | —       |

#### Alert Status Colors

| Status        | Token     | Hex       | Icon              | Use Case                              |
| ------------- | --------- | --------- | ----------------- | ------------------------------------- |
| Error         | `mars`    | `#EB0000` | ErrorFilled       | Critical issues requiring action      |
| Warning       | `jupiter` | `#FFB932` | WarningFilled     | Potential problems or risks           |
| Information   | `neptune` | `#024DDF` | InfoFilled        | Non-critical informative messages     |
| Success       | `earth`   | `#048851` | SuccessFilled     | Successful completion of actions      |

#### Alert Typography

| Element | Token     | Size | Weight | Line Height | Letter Spacing |
| ------- | --------- | ---- | ------ | ----------- | -------------- |
| Title   | `boise`   | 16px | 600    | 24px (D) / 22px (M) | 0.32px |
| Body    | `rainier` | 16px | 400    | 24px (D) / 22px (M) | 0.32px |

#### Alert Elevation

On-page alerts use Level 1 elevation:
```css
box-shadow: 0px 1px 4px 0px rgba(18, 18, 18, 0.15);
```

#### Alert Tailwind Classes (Copy-Paste Ready)

```css
/* On-page Alert Container */
.alert {
  @apply bg-spotlight rounded-sm p-auditorium
         flex flex-col gap-auditorium
         shadow-[0px_1px_4px_0px_rgba(18,18,18,0.15)];
}

/* Status Border (top only, inside alignment) */
.alert-error {
  @apply border-t-[8px] border-t-mars;
}
.alert-warning {
  @apply border-t-[8px] border-t-jupiter;
}
.alert-information {
  @apply border-t-[8px] border-t-neptune;
}
.alert-success {
  @apply border-t-[8px] border-t-earth;
}

/* Alert Content Row */
.alert-content {
  @apply flex items-start gap-auditorium;
}

/* Alert Icon */
.alert-icon {
  @apply w-6 h-6 flex-shrink-0;
}

/* Alert Text Container */
.alert-text {
  @apply flex flex-col gap-club flex-1;
}

/* Alert Title */
.alert-title {
  @apply font-primary font-semibold text-[16px] leading-[24px] tracking-[0.32px] text-cosmos;
}

/* Alert Body */
.alert-body {
  @apply font-primary text-[16px] leading-[24px] tracking-[0.32px] text-cosmos;
}

/* Alert Buttons - Desktop (inline, right-aligned) */
.alert-buttons-desktop {
  @apply flex items-center justify-end gap-auditorium;
}

/* Alert Buttons - Mobile (stacked, full-width) */
.alert-buttons-mobile {
  @apply flex flex-col gap-lounge w-full;
}

/* Nested Alert (inline variant) */
.alert-nested {
  @apply flex items-center gap-auditorium;
}
```

#### Alert HTML Structure

```html
<!-- On-page Alert -->
<div role="alert" aria-live="assertive" class="alert alert-error">
  <div class="alert-content">
    <svg class="alert-icon text-mars"><!-- ErrorFilled icon --></svg>
    <div class="alert-text">
      <p class="alert-title">Payment could not be processed</p>
      <p class="alert-body">Please check your card details and try again.</p>
    </div>
  </div>
  <div class="alert-buttons-desktop">
    <button class="btn-tertiary">Cancel</button>
    <button class="btn-primary">Try Again</button>
  </div>
</div>

<!-- Nested Alert (inline) -->
<div role="status" aria-live="polite" class="alert-nested">
  <svg class="alert-icon text-neptune"><!-- InfoFilled icon --></svg>
  <p class="text-rainier text-cosmos">Tickets are selling fast for this event.</p>
</div>
```

#### Alert Rules

| Rule                   | Requirement                                                              |
| ---------------------- | ------------------------------------------------------------------------ |
| **Status Border**      | 8px top border (inside alignment) - color matches status                 |
| **Background**         | Always `spotlight` (#FFFFFF) - never change                              |
| **Text Color**         | Always `cosmos` (#121212) - never use colored text                       |
| **Icon Color**         | Matches status color (mars, jupiter, neptune, earth)                     |
| **On-page Placement**  | Top of main content area only - never inside other UI elements           |
| **Nested Placement**   | Inside cards, forms, or other containers - never directly on page        |
| **Button Order (D)**   | Tertiary button before Primary button (inline, right-aligned)            |
| **Button Order (M)**   | Primary button on top, Tertiary below (stacked, full-width)              |
| **ARIA**               | Use `role="alert"` + `aria-live="assertive"` for urgent; `role="status"` + `aria-live="polite"` for informational |

### Accordion Specifications

Expandable content sections for organizing information in a compact, scannable format.

#### Accordion Dimensions

| Property              | Value   |
| --------------------- | ------- |
| **Header Padding X**  | 24px    |
| **Header Padding Y**  | 16px    |
| **Body Padding**      | 16px    |
| **Icon Size**         | 20px    |
| **Icon Gap**          | 8px     |
| **Focus Ring**        | 2px Neptune |

#### Accordion Colors

| Element           | State   | Token       | Hex       |
| ----------------- | ------- | ----------- | --------- |
| Background        | Default | Spotlight   | #FFFFFF   |
| Background        | Hover   | Lunar       | #F6F6F6   |
| Title Text        | Default | Cosmos      | #121212   |
| Body Text         | Default | Granite     | #646464   |
| Icon              | Default | Cosmos      | #121212   |
| Divider           | Default | Ammonite    | #D6D6D6   |

#### Accordion Tailwind Classes

```css
/* Accordion Header */
.accordion-header {
  @apply w-full flex items-center justify-between
         py-auditorium px-amphitheatre
         bg-spotlight hover:bg-lunar
         focus:outline-none focus:ring-2 focus:ring-neptune focus:ring-inset
         transition-colors duration-200;
}

/* Accordion Title */
.accordion-title {
  @apply text-boise text-cosmos;
}

/* Accordion Body */
.accordion-body {
  @apply p-auditorium text-rainier text-granite;
}

/* Accordion Chevron (rotates on expand) */
.accordion-chevron {
  @apply w-5 h-5 text-cosmos transition-transform duration-200;
}
.accordion-chevron--open {
  @apply rotate-180;
}
```

### Divider Specifications

| Property    | Value              |
| ----------- | ------------------ |
| **Color**   | Diatomite #EBEBEB  |
| **Height**  | 1px (horizontal)   |
| **Width**   | 1px (vertical)     |

```css
/* Horizontal Divider */
.divider-horizontal {
  @apply w-full h-px bg-diatomite;
}

/* Vertical Divider */
.divider-vertical {
  @apply h-full w-px bg-diatomite;
}
```

### Dropdown Specifications

#### Dropdown Dimensions

| Property              | Value   |
| --------------------- | ------- |
| **Height**            | 44px    |
| **Padding Left**      | 16px    |
| **Padding Y**         | 11px    |
| **Border Radius**     | 2px     |
| **Option Height**     | 44px    |
| **Option Padding X**  | 16px    |
| **List Padding**      | 8px     |
| **Caret Size**        | 24px    |

#### Dropdown States

| State      | Border           | Background       | Caret Color |
| ---------- | ---------------- | ---------------- | ----------- |
| Default    | 1px Slate        | Spotlight        | Cosmos      |
| Hover      | 1px Neptune      | Spotlight        | Neptune     |
| Open       | 2px Neptune      | Spotlight        | Neptune     |
| Disabled   | 1px Moonrock     | Diatomite        | Slate       |
| Error      | 2px Mars         | Spotlight        | Cosmos      |

#### Dropdown Option States

| State      | Background    | Text Color  |
| ---------- | ------------- | ----------- |
| Default    | Transparent   | Cosmos      |
| Hover      | Lunar         | Cosmos      |
| Selected   | Neptune       | Spotlight   |

#### Dropdown Tailwind Classes

```css
/* Dropdown Container */
.dropdown {
  @apply h-[44px] min-w-[200px] pl-auditorium pr-hall py-[11px]
         bg-spotlight border border-slate rounded-[2px]
         flex items-center justify-between
         text-rainier text-cosmos
         hover:border-neptune
         focus:border-2 focus:border-neptune;
}

/* Dropdown List */
.dropdown-list {
  @apply p-club bg-spotlight rounded-[2px]
         shadow-[0_3px_12px_rgba(18,18,18,0.18)];
}

/* Dropdown Option */
.dropdown-option {
  @apply h-[44px] px-auditorium flex items-center
         text-rainier text-cosmos rounded-[2px]
         hover:bg-lunar;
}
.dropdown-option--selected {
  @apply bg-neptune text-spotlight;
}
```

### Loading Spinner Specifications

#### Spinner Sizes

| Size    | Dimensions | Use Case                           |
| ------- | ---------- | ---------------------------------- |
| Large   | 72px       | Pages, side panels, cards          |
| Medium  | 32px       | Modals, space-constrained areas    |
| Small   | 24px       | Buttons, input fields              |

#### Spinner Colors

| Variant    | Token     | Hex       | Use Case                    |
| ---------- | --------- | --------- | --------------------------- |
| Primary    | Neptune   | #024DDF   | Light backgrounds (default) |
| Secondary  | Granite   | #646464   | Tertiary buttons, forms     |
| Inverse    | Spotlight | #FFFFFF   | Dark backgrounds            |

#### Spinner Tailwind Classes

```css
/* Spinner Sizes */
.spinner-lg { @apply w-[72px] h-[72px]; }
.spinner-md { @apply w-8 h-8; }
.spinner-sm { @apply w-6 h-6; }

/* Spinner Colors */
.spinner-primary { @apply text-neptune; }
.spinner-secondary { @apply text-granite; }
.spinner-inverse { @apply text-spotlight; }

/* Spinner Animation */
.spinner {
  @apply animate-spin;
}

/* Spinner with Label */
.spinner-container {
  @apply flex flex-col items-center gap-auditorium;
}
.spinner-label {
  @apply text-boise text-cosmos;
}
```

### Modal Specifications

#### Modal Sizes

| Size   | Width  | Use Case                              |
| ------ | ------ | ------------------------------------- |
| Small  | 400px  | Alerts, confirmations, brief messages |
| Medium | 600px  | Images, simple forms, moderate content |
| Large  | 740px  | Complex forms, detailed content       |
| Mobile | 320px  | Mobile viewport modals                |

#### Modal Dimensions

| Property              | Desktop | Mobile |
| --------------------- | ------- | ------ |
| **Padding**           | 32px    | 24px   |
| **Title to Content**  | 16px    | 16px   |
| **Content to Footer** | 16px    | 16px   |
| **Button Gap**        | 12px    | 12px   |
| **Border Radius**     | 0px     | 0px    |

#### Modal Typography

| Element | Desktop              | Mobile               |
| ------- | -------------------- | -------------------- |
| Title   | Bold 28px/34px       | Bold 24px/30px       |
| Body    | Regular 16px/24px    | Regular 16px/24px    |

#### Modal Colors

| Element            | Token     | Hex                    |
| ------------------ | --------- | ---------------------- |
| Container          | Spotlight | #FFFFFF                |
| Overlay            | —         | rgba(18, 18, 18, 0.6)  |
| Title/Body Text    | Cosmos    | #121212                |
| Primary Button     | Neptune   | #024DDF                |
| Warning Accent     | Jupiter   | #FFB932                |
| Error Accent       | Mars      | #EB0000                |

#### Modal Tailwind Classes

```css
/* Modal Overlay */
.modal-overlay {
  @apply fixed inset-0 bg-[rgba(18,18,18,0.6)]
         flex items-center justify-center z-50;
}

/* Modal Container */
.modal {
  @apply bg-spotlight shadow-[0px_2px_8px_rgba(18,18,18,0.15)] relative;
}
.modal-sm { @apply w-[400px]; }
.modal-md { @apply w-[600px]; }
.modal-lg { @apply w-[740px]; }

/* Modal Header */
.modal-header {
  @apply pt-arena pb-auditorium px-arena;
}
.modal-title {
  @apply font-primary font-bold text-[28px] leading-[34px]
         tracking-[0.56px] text-cosmos capitalize;
}

/* Modal Content */
.modal-content {
  @apply px-arena pb-auditorium text-rainier text-cosmos;
}

/* Modal Footer */
.modal-footer {
  @apply px-arena pb-arena pt-auditorium flex justify-end gap-hall;
}

/* Modal Close Button */
.modal-close {
  @apply absolute top-[26px] right-[26px] w-11 h-11
         flex items-center justify-center;
}
```

### Pagination Button Specifications

| Property              | Value   |
| --------------------- | ------- |
| **Container Width**   | 343px   |
| **Container Padding** | 24px × 12px |
| **Container Radius**  | 24px    |
| **Progress Height**   | 4px     |
| **Progress Radius**   | 8px     |
| **Button Padding**    | 16px × 10px |
| **Button Radius**     | 24px    |
| **Element Gap**       | 12px    |

#### Pagination Colors

| Element           | State    | Color              |
| ----------------- | -------- | ------------------ |
| Container BG      | Default  | Lunar #F6F6F6      |
| Progress Track    | Default  | Ammonite #D6D6D6   |
| Progress Fill     | Default  | Cosmos #121212     |
| Button Border     | Inactive | Cosmos #121212     |
| Button BG         | Hover    | Cosmos #121212     |
| Button Text       | Hover    | Spotlight #FFFFFF  |

### Pill Button Specifications

Rounded pill-shaped buttons for search and filter functions.

#### Pill Button Dimensions

| Size   | Height | Use Case                    |
| ------ | ------ | --------------------------- |
| Medium | 44px   | Default, most common        |
| Small  | 32px   | Condensed/dense interfaces  |

| Property          | Value  |
| ----------------- | ------ |
| **Padding X**     | 16px   |
| **Padding Y**     | 10px   |
| **Border Radius** | 24px   |
| **Icon Size**     | 24px   |
| **Icon Gap**      | 8px    |

#### Pill Button States (Light Theme)

| State    | Border           | Background  | Text/Icon       |
| -------- | ---------------- | ----------- | --------------- |
| Default  | Neptune #024DDF  | Transparent | Cosmos #121212  |
| Hover    | —                | Neptune     | Spotlight       |
| Selected | —                | Neptune     | Spotlight       |
| Disabled | Ammonite         | Transparent | Slate #949494   |

#### Pill Button States (Inverse Theme)

| State    | Border           | Background  | Text/Icon       |
| -------- | ---------------- | ----------- | --------------- |
| Default  | Spotlight        | Transparent | Spotlight       |
| Hover    | —                | Spotlight   | Cosmos          |
| Selected | —                | Spotlight   | Cosmos          |
| Disabled | Slate            | Transparent | Slate           |

#### Pill Button Tailwind Classes

```css
/* Pill Button - Light Default */
.pill-btn-light {
  @apply inline-flex items-center justify-center gap-club
         px-auditorium py-[10px] rounded-pill
         border border-neptune bg-transparent
         text-boise text-cosmos
         hover:bg-neptune hover:text-spotlight hover:border-transparent;
}

/* Pill Button - Inverse Default */
.pill-btn-inverse {
  @apply inline-flex items-center justify-center gap-club
         px-auditorium py-[10px] rounded-pill
         border border-spotlight bg-transparent
         text-boise text-spotlight
         hover:bg-spotlight hover:text-cosmos hover:border-transparent;
}

/* Pill Button - Disabled */
.pill-btn-disabled {
  @apply border-ammonite text-slate cursor-not-allowed;
}
```

### Side Panel Specifications

#### Side Panel Dimensions

| Property        | Desktop | Mobile |
| --------------- | ------- | ------ |
| **Width**       | 420px   | 375px (full) |
| **Padding**     | 20px    | 20px   |
| **Header Gap**  | 12px    | 12px   |

#### Side Panel Colors

| Element           | Token/Value                |
| ----------------- | -------------------------- |
| Background        | Spotlight #FFFFFF          |
| Overlay           | rgba(18, 18, 18, 0.6)      |
| Border            | Ammonite #D6D6D6           |
| Title Text        | Cosmos #121212             |
| Subtitle Text     | Granite #646464            |

#### Side Panel Elevation

| Device  | Shadow                                    |
| ------- | ----------------------------------------- |
| Desktop | 0px 8px 20px 0px rgba(0,0,0,0.35)         |
| Mobile  | 0px 3px 12px 0px rgba(18,18,18,0.18)      |

#### Side Panel Tailwind Classes

```css
/* Side Panel Overlay */
.sidepanel-overlay {
  @apply fixed inset-0 bg-[rgba(18,18,18,0.6)] z-50;
}

/* Side Panel Container */
.sidepanel {
  @apply fixed top-0 right-0 h-full w-[420px]
         bg-spotlight shadow-[0px_8px_20px_rgba(0,0,0,0.35)]
         flex flex-col;
}

/* Side Panel Header */
.sidepanel-header {
  @apply p-theatre border-b border-ammonite;
}
.sidepanel-title {
  @apply text-fiji text-cosmos;
}
.sidepanel-subtitle {
  @apply text-[14px] leading-5 text-granite mt-lounge;
}

/* Side Panel Content */
.sidepanel-content {
  @apply flex-1 overflow-y-auto p-theatre;
}

/* Side Panel Footer */
.sidepanel-footer {
  @apply p-theatre border-t border-ammonite;
}
```

### Stepper Specifications

Quantity stepper for increment/decrement numeric values.

#### Stepper Dimensions

| Property          | Value |
| ----------------- | ----- |
| **Button Size**   | 36px  |
| **Icon Size**     | 20px  |
| **Number Radius** | 4px   |
| **Button Radius** | 40px (Primary) / 32px (Secondary) |

#### Stepper Colors

| Element              | Variant   | Token      | Hex       |
| -------------------- | --------- | ---------- | --------- |
| Plus Button BG       | Primary   | Neptune    | #024DDF   |
| Plus Button BG       | Disabled  | Diatomite  | #EBEBEB   |
| Plus Icon            | Primary   | Spotlight  | #FFFFFF   |
| Plus/Minus Icon      | Secondary | Neptune    | #024DDF   |
| Icons                | Disabled  | Slate      | #949494   |
| Number BG            | All       | Lunar      | #F6F6F6   |
| Number Text          | Default   | Cosmos     | #121212   |
| Number Text          | Disabled  | Moonrock   | #BFBFBF   |

#### Stepper Tailwind Classes

```css
/* Stepper Container */
.stepper {
  @apply flex items-center;
}

/* Stepper Number Display */
.stepper-number {
  @apply w-9 h-9 bg-lunar rounded flex items-center justify-center
         text-boise text-cosmos;
}

/* Stepper Button - Primary Plus */
.stepper-btn-primary {
  @apply w-9 h-9 rounded-full bg-neptune
         flex items-center justify-center;
}
.stepper-btn-primary-icon {
  @apply w-5 h-5 text-spotlight;
}

/* Stepper Button - Secondary */
.stepper-btn-secondary {
  @apply w-9 h-9 rounded-full flex items-center justify-center;
}
.stepper-btn-secondary-icon {
  @apply w-5 h-5 text-neptune;
}

/* Stepper Button - Disabled */
.stepper-btn-disabled {
  @apply bg-diatomite;
}
.stepper-btn-disabled-icon {
  @apply text-slate;
}
```

### Toggle Specifications

Switch control for binary on/off states.

#### Toggle Dimensions

| Property        | Value |
| --------------- | ----- |
| **Track Width** | 40px  |
| **Track Height**| 24px  |
| **Knob Size**   | 16px  |
| **Track Radius**| 50px  |

#### Toggle States (Off)

| State    | Track BG   | Track Border        | Knob Color |
| -------- | ---------- | ------------------- | ---------- |
| Default  | Spotlight  | 1px Slate #949494   | Slate      |
| Hover    | Spotlight  | 2px Neptune #024DDF | Slate      |
| Disabled | Diatomite  | 1px Moonrock        | Moonrock   |

#### Toggle States (On - Standard)

| State    | Track BG | Track Border | Knob Color |
| -------- | -------- | ------------ | ---------- |
| Default  | Neptune  | None         | Spotlight  |
| Hover    | Neptune + 25% dark | None | Spotlight  |
| Disabled | Diatomite | 1px Moonrock | Spotlight  |

#### Toggle Tailwind Classes

```css
/* Toggle Track - Off */
.toggle-off {
  @apply relative w-[40px] h-[24px] bg-spotlight
         border border-slate rounded-[50px]
         hover:border-2 hover:border-neptune;
}

/* Toggle Track - On */
.toggle-on {
  @apply relative w-[40px] h-[24px] bg-neptune rounded-[50px];
}

/* Toggle Knob - Off */
.toggle-knob-off {
  @apply absolute left-[10%] top-[16.67%]
         w-4 h-4 bg-slate rounded-full;
}

/* Toggle Knob - On */
.toggle-knob-on {
  @apply absolute right-[10%] top-[16.67%]
         w-4 h-4 bg-spotlight rounded-full;
}

/* Toggle Disabled */
.toggle-disabled {
  @apply bg-diatomite border border-moonrock;
}
.toggle-knob-disabled {
  @apply bg-moonrock;
}
```

### Tooltip Specifications

#### Tooltip Dimensions

| Property        | Desktop | Mobile |
| --------------- | ------- | ------ |
| **Max Width**   | 320px   | 240px  |
| **Padding X**   | 16px    | 16px   |
| **Padding Y**   | 12px    | 12px   |
| **Border Radius** | 4px   | 4px    |
| **Arrow Width** | 16px    | 16px   |
| **Arrow Height**| 9px     | 9px    |
| **Gap from Trigger** | 4px | 4px   |

#### Tooltip Colors

| Element    | Token     | Hex       |
| ---------- | --------- | --------- |
| Background | Spotlight | #FFFFFF   |
| Text       | Granite   | #646464   |
| Border     | Slate     | #949494   |

#### Tooltip Tailwind Classes

```css
/* Tooltip Container */
.tooltip {
  @apply bg-spotlight text-granite
         border border-slate rounded
         px-auditorium py-hall
         max-w-[320px]
         shadow-[0px_2px_8px_rgba(18,18,18,0.15)];
}

/* Tooltip Text */
.tooltip-text {
  @apply text-[14px] leading-5 tracking-[0.28px];
}

/* Tooltip Arrow (pointing down) */
.tooltip-arrow {
  @apply w-4 h-[9px] bg-spotlight border-l border-r border-b border-slate;
}
```

### Radio Button Specifications

#### Radio Button Dimensions

| Property          | Value |
| ----------------- | ----- |
| **Size**          | 24px  |
| **Inner Dot (Active)** | 12px |
| **Inner Dot (Hover)** | 6px |
| **Label Gap**     | 12px  |
| **Border Width**  | 1px (2px on hover) |

#### Radio Button States

| State            | Border   | Background | Inner Dot |
| ---------------- | -------- | ---------- | --------- |
| Default          | Slate    | Spotlight  | —         |
| Hover            | 2px Neptune | Spotlight | 6px hint |
| Active           | —        | Cosmos     | 12px Spotlight |
| Disabled         | Moonrock | Diatomite  | —         |
| Disabled Selected | Moonrock | Diatomite | 12px Moonrock |
| Error            | 2px Mars | Spotlight  | —         |

#### Radio Button Tailwind Classes

```css
/* Radio Button - Default */
.radio {
  @apply relative size-6;
}
.radio-circle {
  @apply absolute inset-0 rounded-full bg-spotlight border border-slate;
}

/* Radio Button - Active */
.radio-active .radio-circle {
  @apply bg-cosmos border-none;
}
.radio-dot {
  @apply absolute left-[6px] top-[6px] size-3 rounded-full bg-spotlight;
}

/* Radio Button - Hover */
.radio:hover .radio-circle {
  @apply border-2 border-neptune;
}

/* Radio Button with Label */
.radio-label-group {
  @apply flex items-start gap-hall;
}
.radio-label {
  @apply text-rainier text-cosmos;
}
```

---

## Component Patterns

### Button Styling

All buttons share these base styles:

```
Base: rounded-sm px-auditorium gap-club font-primary font-semibold
Standard padding: py-[10px]
Transactional padding: py-[9px]
```

| Variant       | Background       | Text             | Border                  | Hover                                   |
| ------------- | ---------------- | ---------------- | ----------------------- | --------------------------------------- |
| Primary       | `bg-neptune`     | `text-spotlight` | none                    | `hover:bg-[#0141B8]`                    |
| Secondary     | `bg-spotlight`   | `text-neptune`   | `border border-neptune` | `hover:bg-neptune hover:text-spotlight` |
| Tertiary      | `bg-spotlight`   | `text-cosmos`    | `border border-cosmos`  | `hover:bg-neptune hover:text-spotlight` |
| Ghost         | `bg-transparent` | `text-cosmos`    | none                    | `hover:bg-neptune hover:text-spotlight` |
| Inverse       | `bg-cosmos`      | `text-spotlight` | none                    | `hover:bg-[#2A2A2A]`                    |
| Transactional | `bg-earth`       | `text-spotlight` | none                    | `hover:bg-[#018A57]`                    |
| Disabled      | `bg-ammonite`    | `text-slate`     | —                       | —                                       |

### Input Field Styling

# Rules

- always use our error messages and dont use the browsers default

```
Container: bg-spotlight border border-ammonite rounded-[2px] p-hall h-[48px]
Focus: border-neptune outline-none ring-2 ring-neptune/20
Error: border-mars
Disabled: bg-lunar border-slate text-slate
Label: text-rainier text-cosmos mb-club
Placeholder: text-granite


```

### Card Styling

```
Container: bg-spotlight rounded-md p-amphitheatre
With shadow: shadow-sm
With border: border border-ammonite
```

---

## Critical Rules

### GDS Compliance Check (ALWAYS VERIFY)

Before finalizing any component, verify ALL styling uses GDS tokens:

| Check              | Requirement                                                                 |
| ------------------ | --------------------------------------------------------------------------- |
| **Colors**         | Only use defined GDS colors (neptune, cosmos, earth, etc.) - no hex values  |
| **Spacing**        | Only use spacing tokens (lounge, club, hall, etc.) - no arbitrary px values |
| **Typography**     | Only use typography tokens (mauna, rainier, boise, etc.) - no custom fonts  |
| **Border Radius**  | Only use defined radii (none, xs, sm, pill, full) - no arbitrary values     |
| **Heights/Widths** | Use component dimension tokens where defined (h-btn, h-input, etc.)         |
| **Shadows**        | Use defined elevation levels only - no custom box-shadows                   |
| **Font Weights**   | Only 400, 600, 700, 900 - no other weights                                  |

**Validation Checklist:**
- [ ] No hardcoded hex colors (use `bg-neptune` not `bg-[#024DDF]`)
- [ ] No arbitrary spacing (use `gap-auditorium` not `gap-[16px]`)
- [ ] No custom font sizes (use `text-rainier` not `text-[16px]`)
- [ ] No inline styles overriding GDS tokens
- [ ] Component heights match specifications (buttons 44px, inputs 48px, etc.)
- [ ] Interactive states use correct GDS hover/focus colors
- [ ] Heading bars are square with correct heights per level

### Components

- Transactions buttons are only use in the purchase flow when actually paying for tickets
- Buttons pairs a Primary button is alays paired with a Secondary and align right
- Card holding page content have a padding of 32px 

### Colors

- Use `neptune` for primary CTAs only - do not overuse
- Use `earth` exclusively for transactional/purchase buttons
- Use `mars` only for error states - never for decoration
- Do not create color tints or gradients
- Do not introduce new colors
- Header, Hero and Footers are black with light text
- Page background is Lunar
- Content cards are always white with dark text no coloured text.

### Typography

- Display titles (mauna, everest, kilimanjaro, vinson, blanc) must be uppercase
- Body text uses Rainier (16px regular) by default
- Section headers use Matterhorn in title case
- Headers and display text always align left - never center or right-align

### Layout (CRITICAL)

- **Form Element Spacing**: 24px (`gap-amphitheatre`) vertical spacing between form elements
- **Button Gap**: 16px (`gap-auditorium`) between buttons both vertically and horizontally
- **Form Element Gap**: 16px (`gap-auditorium`) gap between form elements when in rows/groups
- **Heading Bar Shape**: Heading bars are SQUARE (no border radius) - never rounded

### Headings (CRITICAL)

- **Hero Sections**: Always use display headings (mauna, everest) in hero sections - never body text styles
- **Decorative Bar**: All display headings MUST include a 32px wide cosmos bar above (SQUARE, height varies: 8px for H1-H2, 6px for H3, 4px for H4-H5)
- **Bar Gap**: 8px (`mb-club`) between bar and heading text
- **Font Weight**: Always 900 (black) - never use lighter weights for headings
- **Text Color**: Always `text-cosmos` (#121212) on light backgrounds
- **Text Alignment**: Always `text-left` - never center or right-align headings
- **Text Transform**: Display headings use `uppercase`, section headers use `capitalize`
- **Spacing**: Use `mb-amphitheatre` (24px) after H1-H3, `mb-auditorium` (16px) after H4-H5

### Spacing

- Always use spacing tokens, not arbitrary values
- Button horizontal padding: `auditorium` (16px)
- Button vertical padding: `10px` (standard) or `9px` (transactional)
- Icon gaps: `club` (8px)
- Card padding: `amphitheatre` (24px)

### Borders

- Button border-radius: `4px` (`rounded-sm`)
- Card border-radius: `8px` (`rounded-md`)
- Pill border-radius: `24px` (`rounded-pill`)
- Default border width: `1px`
- Standard border color: `ammonite` for containers, `neptune` for interactive

### Dimensions (CRITICAL for pixel-perfect rendering)

- **Always include height** on interactive components (buttons, inputs, badges)
- **Always include min-width** on buttons to prevent text-wrapping issues
- **Buttons**: Use `h-[44px]` (or `h-btn`) - never omit height
- **Inputs**: Use `h-[48px]` (or `h-input`) - never omit height
- **Badges**: Use appropriate height token (`h-badge-sm`, `h-badge`, `h-badge-lg`)
- **Icon-only buttons**: Use both `h-[44px]` and `w-[44px]` for square buttons
- **Never use `h-auto`** on components with defined heights in the design system
- Refer to Component Specifications section for exact values per component

### Accessibility

- Maintain AA contrast: 4.5:1 for small text, 3:1 for large text
- All interactive elements must be keyboard navigable
- Focus ring: 2px Neptune outline, 2px offset

### Grid

- Desktop uses 12 column grid 96px margins
- Tablet uses 8 column grid 32px margins
- Mobile uses 4 column grid 16px margins
- Header, Footer, Hero, Tabs are 100% width on desktop and tablet
- Content in the page sits on the grid
- Content in the page should span all columns if full with
- Grid templates Check out pages 8col / 4col
- Grid templates Haomepages pages 12col 

---

## CSS Custom Properties

```css
:root {
  /* Colors */
  --color-neptune: #024ddf;
  --color-cosmos: #121212;
  --color-granite: #646464;
  --color-spotlight: #ffffff;
  --color-earth: #048851;
  --color-mars: #eb0000;
  --color-jupiter: #ffb932;
  --color-callisto: #a733ff;
  --color-ganymede: #21fff2;
  --color-titan: #fbff2c;
  --color-neptune-bright: #3074fe;
  --color-mars-bright: #ff3838;
  --color-slate: #949494;
  --color-moonrock: #bfbfbf;
  --color-ammonite: #d6d6d6;
  --color-diatomite: #ebebeb;
  --color-lunar: #f6f6f6;

  /* Typography */
  --font-family: "Averta", sans-serif;
  --font-weight-regular: 400;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --font-weight-black: 900;

  /* Spacing */
  --space-lounge: 4px;
  --space-club: 8px;
  --space-hall: 12px;
  --space-auditorium: 16px;
  --space-theatre: 20px;
  --space-amphitheatre: 24px;
  --space-arena: 32px;
  --space-stadium: 48px;
  --space-dome: 64px;
  --space-field: 88px;

  /* Border Radius */
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-pill: 24px;

  /* Component Dimensions */
  --height-btn: 44px;
  --height-btn-sm: 36px;
  --height-btn-lg: 52px;
  --height-input: 48px;
  --height-badge-sm: 20px;
  --height-badge: 24px;
  --height-badge-lg: 28px;
  --height-checkbox: 20px;
  --width-checkbox: 20px;
  --width-btn-icon: 44px;

  /* Component Min/Max Widths */
  --min-width-btn: 100px;
  --min-width-btn-transactional: 120px;
  --min-width-input: 200px;
  --min-width-toast: 300px;
  --max-width-toast: 400px;
  --max-width-content: 1280px;
}
```

#### Averta font

/* Regular - Weight 400 */
@font-face {
  font-family: "Averta";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: local("Averta Regular"), local("Averta-Regular"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-regular.woff2) format("woff2"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-regular.woff) format("woff");
}

/* Semibold - Weight 600 */
@font-face {
  font-family: "Averta";
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: local("Averta Semibold"), local("Averta-Semibold"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-semibold.woff2) format("woff2"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-semibold.woff) format("woff");
}

/* Bold - Weight 700 */
@font-face {
  font-family: "Averta";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: local("Averta Bold"), local("Averta-Bold"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-bold.woff2) format("woff2"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-bold.woff) format("woff");
}

/* Extrabold - Weight 800 */
@font-face {
  font-family: "Averta";
  font-style: normal;
  font-weight: 800;
  font-display: swap;
  src: local("Averta Extrabold"), local("Averta-Extrabold"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-extrabold.woff2) format("woff2"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-extrabold.woff) format("woff");
}

/* Black - Weight 900 */
@font-face {
  font-family: "Averta";
  font-style: normal;
  font-weight: 900;
  font-display: swap;
  src: local("Averta Black"), local("Averta-Black"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-black.woff2) format("woff2"),
    url(https://www.ticketmaster.com/static/fonts/averta/averta-black.woff) format("woff");
}