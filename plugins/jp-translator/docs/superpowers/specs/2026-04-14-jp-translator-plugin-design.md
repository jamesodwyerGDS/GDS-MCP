# JP Translator Figma Plugin — Design Spec

## Purpose

A Figma plugin that translates English text in GDS components into Japanese, using the Claude API for translation and Noto Sans JP as the target font. Designed for previewing how GDS components render in Japanese.

## Scope

MVP with two capabilities:
1. Translate all text in a **selected component/frame**
2. Translate all text on the **current page** (when nothing is selected)

## Architecture

Standard Figma plugin with two layers:

### Plugin Sandbox (`code.ts`)
- Runs in Figma's restricted sandbox environment
- Walks the node tree to collect `TextNode`s from selection or current page
- Sends extracted text strings to the UI layer via `postMessage`
- Receives translated strings back and applies them:
  - Updates `TextNode.characters` with Japanese text
  - Swaps font family to "Noto Sans JP" with matching weight

### UI Layer (`ui.html`)
- Rendered in an iframe by Figma
- Vanilla HTML/CSS/JS (no framework, no bundler for UI)
- Handles Claude API calls (browser `fetch` to Anthropic API)
- Manages API key storage via `figma.clientStorage`

## Translation Flow

```
User selects component/frame (or nothing for whole page)
  -> Clicks "Translate" button
  -> Sandbox collects all TextNodes from scope
  -> Sandbox sends text array to UI via postMessage
  -> UI calls Claude API with translation prompt
  -> Claude returns JSON mapping: original -> Japanese
  -> UI sends translations back to sandbox via postMessage
  -> Sandbox loads Noto Sans JP font (matching weight)
  -> Sandbox updates each TextNode with translated text + new font
```

## UI Panel Design

### Layout (top to bottom)
1. **Settings section**
   - API Key input (password-masked, with show/hide toggle)
   - "Save" button — persists to `figma.clientStorage`
   - Status: "Key saved" or "No API key set"

2. **Scope indicator**
   - Shows "Selection: [node name]" when something is selected
   - Shows "Scope: Entire page" when nothing is selected

3. **Translate button**
   - Disabled until API key is saved
   - Label: "Translate to Japanese"

4. **Status area**
   - Progress: "Translating 12 text layers..."
   - Success: "Done — 12 layers translated"
   - Error: descriptive message

## Claude API Integration

### Request
- Endpoint: `https://api.anthropic.com/v1/messages`
- Model: `claude-haiku-4-5-20251001` (fast, cheap, sufficient for translation)
- Prompt strategy: Send all strings in one request as a JSON array, ask for a JSON array of translations back in the same order
- System prompt: "You are a professional translator. Translate the following UI strings from English to Japanese. Return only a JSON array of translated strings in the same order. Keep translations concise and appropriate for UI labels and buttons."

### Response handling
- Parse the JSON array from Claude's response
- Match translations back to TextNodes by index order
- If parsing fails, show error — do not modify any nodes

### Batching
- For pages with many text nodes (>50), batch into groups of 50 per API call
- Process batches sequentially to avoid rate limits

## Font Handling

### Font: Noto Sans JP
- Must be installed on the user's machine or available in Figma
- Load via `figma.loadFontAsync()` before modifying any text

### Weight mapping
Source font weight -> Noto Sans JP style:
- Thin/Light -> "Light"
- Regular/Normal -> "Regular"
- Medium -> "Medium"
- SemiBold/Bold -> "Bold"
- ExtraBold/Black -> "Black"
- Default fallback: "Regular"

### Loading strategy
- Collect all unique font weights needed across target TextNodes
- Load all required Noto Sans JP weights upfront before applying any changes
- If a weight fails to load, fall back to "Regular"

## Error Handling

| Scenario | Behavior |
|---|---|
| No API key set | Translate button disabled, status shows "Enter API key" |
| Invalid API key | Show "Invalid API key" error from API response |
| No text nodes found | Show "No text layers found in selection/page" |
| API call fails (network) | Show error message, no nodes modified |
| JSON parse failure | Show "Translation response invalid", no nodes modified |
| Font load failure | Fall back to Regular weight, log warning |

## Tech Stack

- **TypeScript** for plugin sandbox code (`code.ts`)
- **Vanilla HTML/CSS/JS** for UI (`ui.html`)
- **esbuild** for bundling TypeScript to JavaScript
- No external runtime dependencies beyond the Anthropic API

## File Structure

```
jp-translator/
  manifest.json        — Figma plugin manifest
  package.json         — project config + build scripts
  tsconfig.json        — TypeScript config
  src/
    code.ts            — plugin sandbox logic
    ui.html            — plugin UI panel
  dist/
    code.js            — built sandbox code
    ui.html            — copied UI file
```

## Out of Scope (MVP)

- Translation to languages other than Japanese
- Undo/revert translation
- Preserving original text as metadata
- Style preservation beyond font weight (size, color, alignment are kept by Figma automatically)
- Batch translation of multiple pages
- Translation memory or caching
