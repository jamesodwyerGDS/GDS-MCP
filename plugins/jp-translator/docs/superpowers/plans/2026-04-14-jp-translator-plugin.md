# JP Translator Figma Plugin — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Figma plugin that translates GDS component text into Japanese using the Claude API and Noto Sans JP font.

**Architecture:** Standard Figma plugin with a TypeScript sandbox (`code.ts`) that walks the node tree and a vanilla HTML UI (`ui.html`) that handles Claude API calls and API key storage. Communication between layers via `postMessage`.

**Tech Stack:** TypeScript, esbuild, Figma Plugin API, Anthropic Messages API, vanilla HTML/CSS/JS

---

## File Structure

```
jp-translator/
  manifest.json        — Figma plugin manifest (plugin ID, name, entry points)
  package.json         — dependencies (esbuild, @figma/plugin-typings) + build script
  tsconfig.json        — TypeScript config targeting ES2017
  src/
    code.ts            — sandbox: tree walking, font loading, text replacement
    ui.html            — UI: API key management, translate button, Claude API calls
  dist/                — build output (gitignored except ui.html copy)
    code.js
    ui.html
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `manifest.json`
- Create: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "jp-translator",
  "version": "0.1.0",
  "description": "Figma plugin to translate GDS component text to Japanese",
  "scripts": {
    "build": "node build.js",
    "watch": "node build.js --watch"
  },
  "devDependencies": {
    "@figma/plugin-typings": "^1.100.0",
    "esbuild": "^0.24.0",
    "typescript": "^5.6.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "typeRoots": ["node_modules/@figma"]
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Create `manifest.json`**

```json
{
  "name": "JP Translator",
  "id": "jp-translator-dev",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/ui.html",
  "editorType": ["figma"]
}
```

- [ ] **Step 4: Create `.gitignore`**

```
node_modules/
dist/
```

- [ ] **Step 5: Create `build.js`**

```javascript
const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const isWatch = process.argv.includes("--watch");

async function build() {
  // Ensure dist directory exists
  if (!fs.existsSync("dist")) {
    fs.mkdirSync("dist");
  }

  // Build TypeScript sandbox code
  const ctx = await esbuild.context({
    entryPoints: ["src/code.ts"],
    bundle: true,
    outfile: "dist/code.js",
    target: "es2017",
    format: "iife",
  });

  // Copy ui.html to dist
  fs.copyFileSync(
    path.join("src", "ui.html"),
    path.join("dist", "ui.html")
  );

  if (isWatch) {
    await ctx.watch();
    console.log("Watching for changes...");
  } else {
    await ctx.rebuild();
    await ctx.dispose();
    console.log("Build complete.");
  }
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 6: Install dependencies and verify build setup**

```bash
cd /Users/james.odwyer/plugins/jp-translator
npm install
```

Expected: `node_modules/` created with esbuild, typescript, and @figma/plugin-typings.

- [ ] **Step 7: Commit scaffolding**

```bash
git add package.json package-lock.json tsconfig.json manifest.json .gitignore build.js
git commit -m "feat: scaffold Figma plugin project with build tooling"
```

---

### Task 2: Plugin Sandbox — Text Node Collection

**Files:**
- Create: `src/code.ts`

- [ ] **Step 1: Create `src/code.ts` with UI init and message handler skeleton**

```typescript
figma.showUI(__html__, { width: 320, height: 400 });

interface TextNodeInfo {
  id: string;
  characters: string;
  fontName: FontName;
}

function collectTextNodes(root: BaseNode): TextNodeInfo[] {
  const textNodes: TextNodeInfo[] = [];

  function walk(node: BaseNode): void {
    if (node.type === "TEXT") {
      const textNode = node as TextNode;
      // Skip nodes with mixed fonts — use the font of the first character
      const fontName =
        textNode.fontName === figma.mixed
          ? textNode.getRangeFontName(0, 1) as FontName
          : textNode.fontName;

      textNodes.push({
        id: textNode.id,
        characters: textNode.characters,
        fontName,
      });
    }
    if ("children" in node) {
      for (const child of (node as ChildrenMixin).children) {
        walk(child);
      }
    }
  }

  walk(root);
  return textNodes;
}

function getTranslationScope(): { root: BaseNode; scopeName: string } {
  const selection = figma.currentPage.selection;
  if (selection.length > 0) {
    return { root: selection[0], scopeName: selection[0].name };
  }
  return { root: figma.currentPage, scopeName: "Entire page" };
}

figma.ui.onmessage = async (msg: { type: string; [key: string]: unknown }) => {
  if (msg.type === "translate") {
    const { root, scopeName } = getTranslationScope();
    const textNodes = collectTextNodes(root);

    if (textNodes.length === 0) {
      figma.ui.postMessage({
        type: "error",
        message: "No text layers found in " + scopeName,
      });
      return;
    }

    figma.ui.postMessage({
      type: "scope-info",
      scopeName,
    });

    const strings = textNodes.map((n) => n.characters);
    figma.ui.postMessage({
      type: "translate-request",
      strings,
      nodeCount: textNodes.length,
    });
  }

  if (msg.type === "translate-result") {
    const translations = msg.translations as string[];
    const { root } = getTranslationScope();
    const textNodes = collectTextNodes(root);

    await applyTranslations(textNodes, translations);

    figma.ui.postMessage({
      type: "done",
      count: translations.length,
    });
  }
};
```

- [ ] **Step 2: Add font loading and text replacement function**

Append to `src/code.ts` before the closing of the file (above the `figma.ui.onmessage` block — or just add it as a function before it):

```typescript
const WEIGHT_MAP: Record<string, string> = {
  Thin: "Light",
  ExtraLight: "Light",
  Light: "Light",
  Regular: "Regular",
  Normal: "Regular",
  Medium: "Medium",
  SemiBold: "Bold",
  DemiBold: "Bold",
  Bold: "Bold",
  ExtraBold: "Black",
  Black: "Black",
  Heavy: "Black",
};

function mapWeightToNotoStyle(style: string): string {
  // Style might be "Bold Italic", "Regular", etc.
  const weight = style.split(" ")[0];
  return WEIGHT_MAP[weight] ?? "Regular";
}

async function applyTranslations(
  textNodes: TextNodeInfo[],
  translations: string[]
): Promise<void> {
  // Collect unique font styles needed
  const stylesNeeded = new Set<string>();
  for (const nodeInfo of textNodes) {
    const notoStyle = mapWeightToNotoStyle(nodeInfo.fontName.style);
    stylesNeeded.add(notoStyle);
  }

  // Load all required Noto Sans JP weights
  const loadedStyles = new Set<string>();
  for (const style of stylesNeeded) {
    try {
      await figma.loadFontAsync({ family: "Noto Sans JP", style });
      loadedStyles.add(style);
    } catch {
      console.warn(`Failed to load Noto Sans JP ${style}, will fall back to Regular`);
    }
  }

  // Ensure Regular is always loaded as fallback
  if (!loadedStyles.has("Regular")) {
    await figma.loadFontAsync({ family: "Noto Sans JP", style: "Regular" });
    loadedStyles.add("Regular");
  }

  // Apply translations
  for (let i = 0; i < textNodes.length; i++) {
    const nodeInfo = textNodes[i];
    const translation = translations[i];
    if (!translation) continue;

    const node = figma.getNodeById(nodeInfo.id) as TextNode;
    if (!node) continue;

    // Load the original font so we can modify the node
    try {
      await figma.loadFontAsync(nodeInfo.fontName);
    } catch {
      // If original font can't load, skip this node
      continue;
    }

    // Determine target style
    let targetStyle = mapWeightToNotoStyle(nodeInfo.fontName.style);
    if (!loadedStyles.has(targetStyle)) {
      targetStyle = "Regular";
    }

    // Set the text and font
    node.characters = translation;
    node.fontName = { family: "Noto Sans JP", style: targetStyle };
  }
}
```

- [ ] **Step 3: Add selection change listener**

Append to `src/code.ts` after the `figma.showUI` call:

```typescript
// Send initial scope info
function sendScopeInfo(): void {
  const { scopeName } = getTranslationScope();
  figma.ui.postMessage({ type: "scope-info", scopeName });
}

figma.on("selectionchange", () => {
  sendScopeInfo();
});

// Send scope info on launch
sendScopeInfo();
```

- [ ] **Step 4: Build and verify no TypeScript errors**

```bash
cd /Users/james.odwyer/plugins/jp-translator
npm run build
```

Expected: `dist/code.js` created with no errors.

- [ ] **Step 5: Commit sandbox code**

```bash
git add src/code.ts
git commit -m "feat: add plugin sandbox with text collection, font mapping, and translation application"
```

---

### Task 3: UI Layer — HTML Panel

**Files:**
- Create: `src/ui.html`

- [ ] **Step 1: Create `src/ui.html` with full UI and API integration**

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      font-size: 12px;
      color: #333;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    h3 {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .api-key-row {
      display: flex;
      gap: 8px;
    }
    .api-key-row input {
      flex: 1;
      padding: 6px 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 12px;
    }
    .api-key-row input:focus {
      outline: none;
      border-color: #18A0FB;
    }
    button {
      padding: 6px 12px;
      border: none;
      border-radius: 4px;
      font-size: 12px;
      cursor: pointer;
      font-weight: 500;
    }
    button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .btn-secondary {
      background: #e8e8e8;
      color: #333;
    }
    .btn-secondary:hover:not(:disabled) {
      background: #ddd;
    }
    .btn-primary {
      background: #18A0FB;
      color: white;
      width: 100%;
      padding: 10px;
      font-size: 13px;
    }
    .btn-primary:hover:not(:disabled) {
      background: #0d8ce0;
    }
    .scope {
      padding: 8px;
      background: #f5f5f5;
      border-radius: 4px;
      font-size: 12px;
      color: #666;
    }
    .status {
      padding: 8px;
      border-radius: 4px;
      font-size: 12px;
      min-height: 20px;
    }
    .status.error {
      background: #FEE;
      color: #C00;
    }
    .status.success {
      background: #EFE;
      color: #060;
    }
    .status.progress {
      background: #EEF;
      color: #006;
    }
    .key-status {
      font-size: 11px;
      color: #999;
    }
    .key-status.saved {
      color: #060;
    }
    .divider {
      border-top: 1px solid #eee;
    }
  </style>
</head>
<body>
  <div class="section">
    <h3>API Key</h3>
    <div class="api-key-row">
      <input type="password" id="apiKey" placeholder="Enter Anthropic API key" />
      <button class="btn-secondary" id="toggleKey" title="Show/hide key">Show</button>
      <button class="btn-secondary" id="saveKey">Save</button>
    </div>
    <div class="key-status" id="keyStatus">Checking...</div>
  </div>

  <div class="divider"></div>

  <div class="section">
    <h3>Scope</h3>
    <div class="scope" id="scope">Scope: Entire page</div>
  </div>

  <div class="section">
    <button class="btn-primary" id="translateBtn" disabled>Translate to Japanese</button>
  </div>

  <div class="status" id="status"></div>

  <script>
    const apiKeyInput = document.getElementById("apiKey");
    const toggleKeyBtn = document.getElementById("toggleKey");
    const saveKeyBtn = document.getElementById("saveKey");
    const keyStatus = document.getElementById("keyStatus");
    const scopeEl = document.getElementById("scope");
    const translateBtn = document.getElementById("translateBtn");
    const statusEl = document.getElementById("status");

    let apiKey = "";

    // --- API Key Management ---

    // Load saved key on startup
    parent.postMessage({ pluginMessage: { type: "load-key" } }, "*");

    saveKeyBtn.onclick = () => {
      const key = apiKeyInput.value.trim();
      if (!key) return;
      apiKey = key;
      parent.postMessage(
        { pluginMessage: { type: "save-key", key } },
        "*"
      );
      keyStatus.textContent = "Key saved";
      keyStatus.className = "key-status saved";
      translateBtn.disabled = false;
    };

    toggleKeyBtn.onclick = () => {
      if (apiKeyInput.type === "password") {
        apiKeyInput.type = "text";
        toggleKeyBtn.textContent = "Hide";
      } else {
        apiKeyInput.type = "password";
        toggleKeyBtn.textContent = "Show";
      }
    };

    // --- Translation ---

    translateBtn.onclick = () => {
      if (!apiKey) {
        setStatus("error", "Enter and save your API key first");
        return;
      }
      setStatus("progress", "Collecting text layers...");
      translateBtn.disabled = true;
      parent.postMessage({ pluginMessage: { type: "translate" } }, "*");
    };

    // --- Claude API ---

    const BATCH_SIZE = 50;

    async function callClaudeAPI(strings) {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 4096,
          system:
            "You are a professional translator. Translate the following UI strings from English to Japanese. Return ONLY a JSON array of translated strings in the same order. Keep translations concise and appropriate for UI labels and buttons. Do not include any other text, explanation, or markdown formatting — just the raw JSON array.",
          messages: [
            {
              role: "user",
              content: JSON.stringify(strings),
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        if (response.status === 401) {
          throw new Error("Invalid API key");
        }
        throw new Error(
          "API error (" + response.status + "): " + errorBody
        );
      }

      const data = await response.json();
      const text = data.content[0].text;

      // Parse JSON array from response — handle potential markdown code fences
      let cleaned = text.trim();
      if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      }

      const translations = JSON.parse(cleaned);
      if (!Array.isArray(translations)) {
        throw new Error("Translation response was not a JSON array");
      }
      return translations;
    }

    async function translateStrings(strings) {
      if (strings.length <= BATCH_SIZE) {
        return await callClaudeAPI(strings);
      }

      // Batch processing
      const allTranslations = [];
      for (let i = 0; i < strings.length; i += BATCH_SIZE) {
        const batch = strings.slice(i, i + BATCH_SIZE);
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;
        const totalBatches = Math.ceil(strings.length / BATCH_SIZE);
        setStatus(
          "progress",
          "Translating batch " + batchNum + "/" + totalBatches + "..."
        );
        const translations = await callClaudeAPI(batch);
        allTranslations.push(...translations);
      }
      return allTranslations;
    }

    // --- Message Handling ---

    window.onmessage = async (event) => {
      const msg = event.data.pluginMessage;
      if (!msg) return;

      if (msg.type === "key-loaded") {
        if (msg.key) {
          apiKey = msg.key;
          apiKeyInput.value = msg.key;
          keyStatus.textContent = "Key saved";
          keyStatus.className = "key-status saved";
          translateBtn.disabled = false;
        } else {
          keyStatus.textContent = "No API key set";
          keyStatus.className = "key-status";
        }
      }

      if (msg.type === "scope-info") {
        if (msg.scopeName === "Entire page") {
          scopeEl.textContent = "Scope: Entire page";
        } else {
          scopeEl.textContent = "Selection: " + msg.scopeName;
        }
      }

      if (msg.type === "translate-request") {
        setStatus(
          "progress",
          "Translating " + msg.nodeCount + " text layers..."
        );
        try {
          const translations = await translateStrings(msg.strings);

          if (translations.length !== msg.strings.length) {
            setStatus(
              "error",
              "Translation count mismatch: expected " +
                msg.strings.length +
                ", got " +
                translations.length
            );
            translateBtn.disabled = false;
            return;
          }

          setStatus("progress", "Applying translations...");
          parent.postMessage(
            { pluginMessage: { type: "translate-result", translations } },
            "*"
          );
        } catch (err) {
          setStatus("error", err.message);
          translateBtn.disabled = false;
        }
      }

      if (msg.type === "done") {
        setStatus("success", "Done — " + msg.count + " layers translated");
        translateBtn.disabled = false;
      }

      if (msg.type === "error") {
        setStatus("error", msg.message);
        translateBtn.disabled = false;
      }
    };

    function setStatus(type, message) {
      statusEl.className = "status " + type;
      statusEl.textContent = message;
    }
  </script>
</body>
</html>
```

- [ ] **Step 2: Build and verify output**

```bash
cd /Users/james.odwyer/plugins/jp-translator
npm run build
```

Expected: `dist/code.js` and `dist/ui.html` both exist.

- [ ] **Step 3: Commit UI**

```bash
git add src/ui.html
git commit -m "feat: add UI panel with API key management, translation trigger, and Claude API integration"
```

---

### Task 4: Wire Up Client Storage for API Key

**Files:**
- Modify: `src/code.ts` — add `save-key` and `load-key` message handlers

- [ ] **Step 1: Add key storage handlers to `src/code.ts`**

Add these cases inside the `figma.ui.onmessage` handler:

```typescript
  if (msg.type === "save-key") {
    const key = msg.key as string;
    await figma.clientStorage.setAsync("anthropic-api-key", key);
  }

  if (msg.type === "load-key") {
    const key = await figma.clientStorage.getAsync("anthropic-api-key");
    figma.ui.postMessage({ type: "key-loaded", key: key ?? null });
  }
```

- [ ] **Step 2: Build and verify**

```bash
cd /Users/james.odwyer/plugins/jp-translator
npm run build
```

Expected: Build succeeds with no errors.

- [ ] **Step 3: Commit**

```bash
git add src/code.ts
git commit -m "feat: wire up clientStorage for persisting API key"
```

---

### Task 5: Build Verification and Manual Test Instructions

**Files:**
- No new files

- [ ] **Step 1: Run final build**

```bash
cd /Users/james.odwyer/plugins/jp-translator
npm run build
```

Expected: `dist/code.js` and `dist/ui.html` both exist, no errors.

- [ ] **Step 2: Verify file structure**

```bash
ls -R /Users/james.odwyer/plugins/jp-translator/dist/
ls -R /Users/james.odwyer/plugins/jp-translator/src/
```

Expected:
```
dist/:
code.js  ui.html

src/:
code.ts  ui.html
```

- [ ] **Step 3: Commit any final build adjustments**

Only if changes were needed. Otherwise skip.

- [ ] **Step 4: Document manual test steps**

Test in Figma:
1. Open Figma Desktop → Plugins → Development → Import plugin from manifest
2. Select `jp-translator/manifest.json`
3. Run the plugin — panel should appear with API key field and disabled translate button
4. Enter Anthropic API key and click Save — button should enable, status shows "Key saved"
5. Select a text frame → scope indicator should update to show selection name
6. Click "Translate to Japanese" → text should be translated and font changed to Noto Sans JP
7. Deselect all → scope should show "Entire page"
8. Click translate again → all text on page should be translated
