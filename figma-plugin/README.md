# GDS Component Docs - Figma Plugin

One-click access to Global Design System component documentation from Figma Desktop.

## Overview

This plugin provides a simple way for designers to open component documentation while working in Figma. Just select a component and click "Open Component Docs" to view its documentation in your browser.

**Features:**
- ✅ One-click docs access from selected components
- ✅ Automatically derives correct documentation URL from component name
- ✅ Works with both main components and instances
- ✅ Clear error messages for invalid selections
- ✅ Zero configuration (besides starting local server)

**Non-features (by design):**
- ❌ No search functionality
- ❌ No in-plugin documentation rendering
- ❌ No markdown parsing
- ❌ No build step required

## Prerequisites

1. **Figma Desktop** application (not available in browser)
2. **Local documentation server** running at `http://localhost:3000`

## Installation

### Step 1: Start Documentation Server

Before using the plugin, start the local documentation server:

```bash
# From project root directory
npm run docs:serve
```

You should see:
```
Starting up http-server, serving ./
Available on:
  http://localhost:3000
```

**Keep this server running** while using the plugin. Stop with `Ctrl+C` when done.

### Step 2: Load Plugin in Figma Desktop

1. Open **Figma Desktop** application
2. Open any Figma file (or create a new one)
3. Go to **Plugins** menu → **Development** → **Import plugin from manifest...**
4. Navigate to the `figma-plugin` directory in this project
5. Select `manifest.json`
6. Click **Open**

The plugin will appear in your Plugins menu as **"GDS Component Docs"**.

## Usage

### Basic Usage

1. **Select a component** in your Figma file
   - Can be a main component or an instance
   - Must be a single selection (not multiple)

2. **Open the plugin**
   - Plugins menu → Development → GDS Component Docs

3. **Click "Open Component Docs"**
   - Plugin derives the documentation slug from component name
   - Opens docs in your default browser

4. **View documentation**
   - Browser displays the markdown file from `GDSM/components/atoms/`

### Example Workflow

```
1. Designer selects "Primary Button" component in Figma
2. Runs plugin and clicks "Open Component Docs"
3. Plugin converts "Primary Button" → "primary-button"
4. Opens http://localhost:3000/GDSM/components/atoms/primary-button.md
5. Browser displays button documentation
```

### Slug Conversion Rules

Component names are converted to slugs using these rules:

| Original Name | Converted Slug | Rule Applied |
|---------------|----------------|--------------|
| `Primary Button` | `primary-button` | Lowercase + spaces to hyphens |
| `Date Picker (v2)` | `date-picker-v2` | Remove special chars |
| `Input Field` | `input-field` | Standard conversion |
| `BUTTON` | `button` | Lowercase |
| `Modal   Dialog` | `modal-dialog` | Collapse multiple spaces |

### Error Messages

**"No component selected"**
- You haven't selected anything in Figma
- **Solution**: Select a component or component instance

**"Select only one component"**
- You've selected multiple items
- **Solution**: Select just one component

**"Not a component or instance"**
- You've selected a frame, text, or other non-component node
- **Solution**: Select an actual GDS component

**Browser shows 404**
- Component name doesn't match any documentation file
- **Solution**: Check component naming or create missing docs

**Browser shows "Can't connect to server"**
- Local documentation server isn't running
- **Solution**: Start server with `npm run docs:serve`

## Configuration

### Changing the Docs URL

Edit `code.js` and update the `CONFIG` object:

```javascript
const CONFIG = {
  BASE_URL: 'http://localhost:3000',  // Change port if needed
  DOCS_PATH: '/GDSM/components/atoms',
  DEFAULT_CATEGORY: 'atoms'
};
```

### Using a Different Port

If port 3000 is in use, change the server port:

```bash
# Use port 8080 instead
npx http-server -p 8080 -c-1 --cors
```

Then update `CONFIG.BASE_URL` in `code.js` to `http://localhost:8080`.

## Troubleshooting

### Plugin doesn't load
- Check that `manifest.json` exists in `figma-plugin/` directory
- Verify Figma Desktop version supports Plugin API v1.0.0

### "NetworkAccess denied" error
- Check `manifest.json` includes `"allowedDomains": ["localhost"]`
- Restart Figma Desktop after changing manifest

### Browser doesn't open
- Check Figma Desktop console (Plugins → Development → Open Console)
- Look for error messages in console logs

### Wrong documentation opens
- Check component name matches expected filename
- Compare slug conversion with actual file in `GDSM/components/atoms/`
- Check console logs for derived slug: `console.log('[GDS Plugin] Slug:', slug)`

### Documentation shows raw markdown
- Browser may not have markdown preview extension
- **Solution**: Use a markdown-aware browser extension or viewer
- Alternatively: Deploy docs to GitHub Pages or similar (out of scope for MVP)

## Development

### File Structure

```
figma-plugin/
├── manifest.json    (12 lines)  - Plugin metadata
├── code.js          (80 lines)  - Plugin backend logic
├── ui.html          (60 lines)  - Plugin UI
├── README.md        (100 lines) - This file
└── .env.example     (5 lines)   - Config template
```

**Total: ~200 lines, <5KB, zero dependencies, no build step**

### Debugging

Enable Figma Desktop developer console:
1. Plugins → Development → Open Console
2. Look for `[GDS Plugin]` and `[GDS UI]` log messages

Console logs show:
- Selected component name
- Derived slug
- Constructed URL
- Error messages

### Making Changes

Since there's no build step, just:
1. Edit `code.js` or `ui.html`
2. Close and reopen the plugin in Figma
3. Changes take effect immediately

## Architecture

### How It Works

```
User selects component in Figma
  ↓
Plugin reads selection via Figma API
  ↓
Validates selection (component or instance)
  ↓
Extracts component name
  ↓
Converts name to slug (lowercase-hyphenated)
  ↓
Constructs URL: http://localhost:3000/GDSM/components/atoms/{slug}.md
  ↓
Opens URL via figma.openExternal()
  ↓
Browser displays documentation
```

### Technical Constraints

- **Figma API limitation**: `figma.openExternal()` only supports http:// and https:// URLs (not file://)
- **Solution**: Use local web server to serve GDSM docs
- **Category detection**: MVP defaults to `/atoms/` category (most common)
- **No fallback**: If docs don't exist, browser shows 404 (acceptable for MVP)

## Future Enhancements (Out of Scope for MVP)

These features are explicitly deferred:

- ✨ Category detection (atoms/molecules/organisms)
- ✨ Search functionality
- ✨ Full docs path search (if not in atoms, check molecules, then organisms)
- ✨ Keyboard shortcut (e.g., Cmd+Shift+D)
- ✨ Recently opened docs list
- ✨ Markdown rendering in plugin UI
- ✨ Batch open multiple components
- ✨ Copy docs URL to clipboard
- ✨ Analytics/telemetry

## Comparison to Previous Plugin

**Previous Plugin** (Archived to `figma-plugin-archive/`):
- 2000+ lines TypeScript
- Full search engine with relevance scoring
- Chat interface with message protocol
- Build pipeline (esbuild + TypeScript)
- 470KB total size
- ~100ms load time
- 4 npm dependencies

**Current Plugin** (Simple MVP):
- ~200 lines plain JavaScript
- Direct docs linking only
- Single button UI
- No build step
- <5KB total size
- <10ms load time
- Zero dependencies

**Why replaced**: PRD explicitly requires minimal implementation with no search, no parsing, no build step. Starting fresh is faster and cleaner than stripping down complex plugin.

## Support

**Issues**: Report in project issue tracker
**Questions**: Ask in #gds-support Slack channel
**Documentation**: See `/GDSM/` directory for component docs

## License

Internal tool - not licensed for external use.
