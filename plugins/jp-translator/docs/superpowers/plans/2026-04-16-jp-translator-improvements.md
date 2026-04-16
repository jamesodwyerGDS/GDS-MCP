# JP Translator Improvements — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enhance the JP Translator Figma plugin with undo support, multi-language selection, multiple translation providers, parallel request handling with retry, and a refreshed UI.

**Architecture:** Incremental enhancement of the existing two-file architecture (`src/code.ts` sandbox + `src/ui.html` UI). No new source files. Features are added via expanded message protocol between sandbox and UI, with `figma.clientStorage` for persistence.

**Tech Stack:** TypeScript (Figma plugin sandbox), vanilla HTML/CSS/JS (UI panel), esbuild (bundler)

---

## File Map

| File | Role | Changes |
|------|------|---------|
| `src/code.ts` | Figma sandbox — node traversal, font loading, text mutation, undo snapshots, duplication, settings persistence | Add snapshot store, revert handler, duplicate logic, settings get/set messages, CJK font map, expanded translate message protocol |
| `src/ui.html` | Plugin UI panel — user controls, translation API calls, progress display | Add language dropdowns, provider selector, API key input, revert button, duplicate checkbox, settings section, parallel fetch logic, cancel support |

---

### Task 1: Settings Persistence Layer

**Files:**
- Modify: `src/code.ts:125-164` (message handler)

This task adds `figma.clientStorage` get/set message handling in the sandbox so the UI can persist and retrieve user preferences (language pair, provider, API keys).

- [ ] **Step 1: Add settings message handlers to code.ts**

Add these cases inside the `figma.ui.onmessage` handler in `src/code.ts`, before the closing `};`:

```typescript
  if (msg.type === "get-settings") {
    const sourceLang = await figma.clientStorage.getAsync("sourceLang") ?? "en";
    const targetLang = await figma.clientStorage.getAsync("targetLang") ?? "ja";
    const provider = await figma.clientStorage.getAsync("provider") ?? "mymemory";
    const apiKeys = await figma.clientStorage.getAsync("apiKeys") ?? {};
    figma.ui.postMessage({
      type: "settings",
      sourceLang,
      targetLang,
      provider,
      apiKeys,
    });
  }

  if (msg.type === "save-settings") {
    const { key, value } = msg as { type: string; key: string; value: unknown };
    await figma.clientStorage.setAsync(key, value);
  }
```

- [ ] **Step 2: Build and verify**

Run: `npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 3: Commit**

```bash
git add src/code.ts
git commit -m "feat: add clientStorage settings persistence in sandbox"
```

---

### Task 2: UI Layout Overhaul

**Files:**
- Modify: `src/ui.html` (full rewrite of HTML structure and styles)

Replace the entire `ui.html` with the new layout. This task establishes all the HTML elements that subsequent tasks will wire up. Translation logic is kept minimal here — just enough to not break.

- [ ] **Step 1: Replace ui.html with new layout**

Replace the entire contents of `src/ui.html` with:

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
      gap: 12px;
    }
    h3 {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .lang-row {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .lang-row select {
      flex: 1;
      padding: 6px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 12px;
      font-family: inherit;
      background: white;
    }
    .lang-row .arrow {
      font-size: 14px;
      color: #999;
      flex-shrink: 0;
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
    .btn-primary.cancel {
      background: #e74c3c;
    }
    .btn-primary.cancel:hover:not(:disabled) {
      background: #c0392b;
    }
    .btn-secondary {
      background: transparent;
      border: 1px solid #18A0FB;
      color: #18A0FB;
      width: 100%;
      padding: 8px;
      font-size: 12px;
    }
    .btn-secondary:hover:not(:disabled) {
      background: #f0f8ff;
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
    .status.error { background: #FEE; color: #C00; }
    .status.success { background: #EFE; color: #060; }
    .status.progress { background: #EEF; color: #006; }
    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #555;
    }
    .checkbox-row input[type="checkbox"] {
      margin: 0;
    }
    .settings-toggle {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      font-size: 12px;
      color: #666;
      background: none;
      border: none;
      padding: 4px 0;
      font-weight: 500;
    }
    .settings-toggle:hover {
      color: #333;
    }
    .settings-toggle .chevron {
      transition: transform 0.2s;
      font-size: 10px;
    }
    .settings-toggle .chevron.open {
      transform: rotate(90deg);
    }
    .settings-content {
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 8px;
      background: #f9f9f9;
      border-radius: 4px;
    }
    .settings-content.open {
      display: flex;
    }
    .settings-content label {
      font-size: 11px;
      color: #666;
      font-weight: 500;
    }
    .settings-content select,
    .settings-content input {
      padding: 6px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 12px;
      font-family: inherit;
      width: 100%;
    }
    .api-key-row {
      display: none;
      flex-direction: column;
      gap: 4px;
    }
    .api-key-row.visible {
      display: flex;
    }
    .api-key-hint {
      font-size: 10px;
      color: #999;
    }
    .info {
      font-size: 11px;
      color: #999;
      text-align: center;
    }
  </style>
</head>
<body>
  <!-- Scope -->
  <div class="section">
    <h3>Scope</h3>
    <div class="scope" id="scope">Scope: Entire page</div>
  </div>

  <!-- Language Selection -->
  <div class="section">
    <h3>Language</h3>
    <div class="lang-row">
      <select id="sourceLang"></select>
      <span class="arrow">&rarr;</span>
      <select id="targetLang"></select>
    </div>
  </div>

  <!-- Translate / Cancel Button -->
  <div class="section">
    <button class="btn-primary" id="translateBtn">Translate to Japanese</button>
  </div>

  <!-- Status -->
  <div class="status" id="status"></div>

  <!-- Duplicate Checkbox -->
  <label class="checkbox-row">
    <input type="checkbox" id="duplicateCheck" checked />
    Duplicate before translating
  </label>

  <!-- Revert Button -->
  <div class="section">
    <button class="btn-secondary" id="revertBtn" disabled>Revert to Original</button>
  </div>

  <!-- Settings (Collapsible) -->
  <div class="section">
    <button class="settings-toggle" id="settingsToggle">
      <span class="chevron" id="settingsChevron">&#9654;</span>
      Settings
    </button>
    <div class="settings-content" id="settingsContent">
      <div>
        <label for="providerSelect">Translation Provider</label>
        <select id="providerSelect">
          <option value="mymemory">MyMemory (Free)</option>
          <option value="deepl">DeepL</option>
          <option value="google">Google Cloud Translation</option>
          <option value="claude">Claude</option>
        </select>
      </div>
      <div class="api-key-row" id="apiKeyRow">
        <label for="apiKeyInput">API Key</label>
        <input type="password" id="apiKeyInput" placeholder="Enter API key..." />
        <span class="api-key-hint" id="apiKeyHint">Required for this provider</span>
      </div>
    </div>
  </div>

  <!-- Footer -->
  <div class="info" id="footer">Powered by MyMemory Translation API</div>

  <script>
    // --- Element References ---
    const scopeEl = document.getElementById("scope");
    const sourceLangEl = document.getElementById("sourceLang");
    const targetLangEl = document.getElementById("targetLang");
    const translateBtn = document.getElementById("translateBtn");
    const statusEl = document.getElementById("status");
    const duplicateCheck = document.getElementById("duplicateCheck");
    const revertBtn = document.getElementById("revertBtn");
    const settingsToggle = document.getElementById("settingsToggle");
    const settingsChevron = document.getElementById("settingsChevron");
    const settingsContent = document.getElementById("settingsContent");
    const providerSelect = document.getElementById("providerSelect");
    const apiKeyRow = document.getElementById("apiKeyRow");
    const apiKeyInput = document.getElementById("apiKeyInput");
    const apiKeyHint = document.getElementById("apiKeyHint");
    const footerEl = document.getElementById("footer");

    // --- State ---
    let isTranslating = false;
    let cancelRequested = false;
    let currentProvider = "mymemory";
    let apiKeys = {};

    // --- Settings Toggle ---
    settingsToggle.onclick = () => {
      const isOpen = settingsContent.classList.toggle("open");
      settingsChevron.classList.toggle("open", isOpen);
    };

    // --- Helpers ---
    function setStatus(type, message) {
      statusEl.className = "status " + type;
      statusEl.textContent = message;
    }

    function updateTranslateButton() {
      if (isTranslating) {
        translateBtn.textContent = "Cancel";
        translateBtn.classList.add("cancel");
      } else {
        const targetOption = targetLangEl.options[targetLangEl.selectedIndex];
        const targetName = targetOption ? targetOption.textContent : "Japanese";
        translateBtn.textContent = "Translate to " + targetName;
        translateBtn.classList.remove("cancel");
      }
    }

    // --- Translate Button ---
    translateBtn.onclick = () => {
      if (isTranslating) {
        cancelRequested = true;
        setStatus("progress", "Cancelling...");
        return;
      }
      setStatus("progress", "Collecting text layers...");
      isTranslating = true;
      cancelRequested = false;
      updateTranslateButton();
      parent.postMessage({
        pluginMessage: {
          type: "translate",
          sourceLang: sourceLangEl.value,
          targetLang: targetLangEl.value,
          provider: currentProvider,
          duplicate: duplicateCheck.checked,
        }
      }, "*");
    };

    // --- Revert Button ---
    revertBtn.onclick = () => {
      parent.postMessage({ pluginMessage: { type: "revert" } }, "*");
      setStatus("progress", "Reverting...");
      revertBtn.disabled = true;
    };

    // --- Translation (placeholder — wired in later tasks) ---
    async function translateString(text, sourceLang, targetLang) {
      const langPair = (sourceLang || "en") + "|" + targetLang;
      const encodedText = encodeURIComponent(text);
      const response = await fetch(
        "https://api.mymemory.translated.net/get?q=" + encodedText + "&langpair=" + langPair
      );
      if (!response.ok) {
        throw new Error("Translation API error (" + response.status + ")");
      }
      const data = await response.json();
      if (data.responseStatus !== 200) {
        throw new Error("Translation failed: " + (data.responseDetails || "Unknown error"));
      }
      return data.responseData.translatedText;
    }

    async function translateStrings(strings, sourceLang, targetLang) {
      var translations = [];
      for (var i = 0; i < strings.length; i++) {
        setStatus("progress", "Translating " + (i + 1) + "/" + strings.length + "...");
        var translation = await translateString(strings[i], sourceLang, targetLang);
        translations.push(translation);
      }
      return translations;
    }

    // --- Message Handling ---
    window.onmessage = async (event) => {
      const msg = event.data.pluginMessage;
      if (!msg) return;

      if (msg.type === "scope-info") {
        scopeEl.textContent = msg.scopeName === "Entire page"
          ? "Scope: Entire page"
          : "Selection: " + msg.scopeName;
      }

      if (msg.type === "translate-request") {
        setStatus("progress", "Translating " + msg.nodeCount + " text layers...");
        try {
          const translations = await translateStrings(
            msg.strings,
            sourceLangEl.value,
            targetLangEl.value
          );
          setStatus("progress", "Applying translations...");
          parent.postMessage(
            { pluginMessage: { type: "translate-result", translations, targetLang: targetLangEl.value } },
            "*"
          );
        } catch (err) {
          setStatus("error", err.message);
          isTranslating = false;
          updateTranslateButton();
        }
      }

      if (msg.type === "done") {
        setStatus("success", "Done — " + msg.count + " layers translated");
        isTranslating = false;
        updateTranslateButton();
      }

      if (msg.type === "snapshot-ready") {
        revertBtn.disabled = false;
      }

      if (msg.type === "reverted") {
        setStatus("success", "Reverted to original text");
        revertBtn.disabled = true;
      }

      if (msg.type === "error") {
        setStatus("error", msg.message);
        isTranslating = false;
        updateTranslateButton();
      }

      if (msg.type === "settings") {
        if (msg.sourceLang) sourceLangEl.value = msg.sourceLang;
        if (msg.targetLang) targetLangEl.value = msg.targetLang;
        providerSelect.value = msg.provider;
        currentProvider = msg.provider;
        apiKeys = msg.apiKeys || {};
        updateProviderUI();
        updateTranslateButton();
      }
    };

    // --- Provider UI (placeholder — wired in later tasks) ---
    function updateProviderUI() {
      const needsKey = currentProvider !== "mymemory";
      apiKeyRow.classList.toggle("visible", needsKey);
      if (needsKey && apiKeys[currentProvider]) {
        apiKeyInput.value = apiKeys[currentProvider];
      } else {
        apiKeyInput.value = "";
      }
      const providerNames = {
        mymemory: "MyMemory Translation API",
        deepl: "DeepL",
        google: "Google Cloud Translation",
        claude: "Claude",
      };
      footerEl.textContent = "Powered by " + (providerNames[currentProvider] || currentProvider);
    }

    // --- Init ---
    parent.postMessage({ pluginMessage: { type: "get-settings" } }, "*");
    updateTranslateButton();
  </script>
</body>
</html>
```

- [ ] **Step 2: Build and verify**

Run: `npm run build`
Expected: Build succeeds. Load plugin in Figma — new UI layout visible with language dropdowns (empty for now), translate button, duplicate checkbox, revert button (disabled), collapsible settings section.

- [ ] **Step 3: Commit**

```bash
git add src/ui.html
git commit -m "feat: overhaul UI layout with language, undo, and settings sections"
```

---

### Task 3: Undo — In-Memory Snapshot

**Files:**
- Modify: `src/code.ts` (add snapshot store, revert handler, snapshot-ready message)

- [ ] **Step 1: Add snapshot type and module-level variable**

At the top of `src/code.ts`, after the `TextNodeInfo` interface, add:

```typescript
interface SnapshotEntry {
  nodeId: string;
  originalText: string;
  originalFontName: FontName;
}

let undoSnapshot: SnapshotEntry[] = [];
```

- [ ] **Step 2: Capture snapshot before applying translations**

In the `if (msg.type === "translate-result")` block, before calling `applyTranslations`, capture the snapshot. Replace the entire block with:

```typescript
  if (msg.type === "translate-result") {
    const translations = msg.translations as string[];
    const { root } = getTranslationScope();
    const textNodes = collectTextNodes(root);

    undoSnapshot = textNodes.map((nodeInfo) => ({
      nodeId: nodeInfo.id,
      originalText: nodeInfo.characters,
      originalFontName: nodeInfo.fontName,
    }));

    await applyTranslations(textNodes, translations);

    figma.ui.postMessage({ type: "snapshot-ready" });
    figma.ui.postMessage({
      type: "done",
      count: translations.length,
    });
  }
```

- [ ] **Step 3: Add revert handler**

Add this handler inside `figma.ui.onmessage`, before the settings handlers:

```typescript
  if (msg.type === "revert") {
    if (undoSnapshot.length === 0) {
      figma.ui.postMessage({ type: "error", message: "No snapshot to revert" });
      return;
    }

    for (const entry of undoSnapshot) {
      const node = figma.getNodeById(entry.nodeId) as TextNode;
      if (!node) continue;

      try {
        const currentFont = node.fontName === figma.mixed
          ? node.getRangeFontName(0, 1) as FontName
          : node.fontName;
        await figma.loadFontAsync(currentFont);
        await figma.loadFontAsync(entry.originalFontName);
      } catch {
        continue;
      }

      node.characters = entry.originalText;
      node.fontName = entry.originalFontName;
    }

    undoSnapshot = [];
    figma.ui.postMessage({ type: "reverted" });
  }
```

- [ ] **Step 4: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: translate some text, "Revert to Original" button enables, clicking it restores original text and fonts.

- [ ] **Step 5: Commit**

```bash
git add src/code.ts
git commit -m "feat: add in-memory undo snapshot with revert support"
```

---

### Task 4: Undo — Frame/Page Duplicate

**Files:**
- Modify: `src/code.ts` (add duplicate logic before translation)

- [ ] **Step 1: Add duplicate logic to translate handler**

In the `if (msg.type === "translate")` block, add duplicate logic after the text node collection check and before sending `translate-request`. Replace the entire block with:

```typescript
  if (msg.type === "translate") {
    const duplicate = (msg.duplicate as boolean) ?? true;
    const { root, scopeName } = getTranslationScope();
    const textNodes = collectTextNodes(root);

    if (textNodes.length === 0) {
      figma.ui.postMessage({
        type: "error",
        message: "No text layers found in " + scopeName,
      });
      return;
    }

    if (duplicate) {
      if (root.type === "PAGE") {
        const clonedPage = root.clone();
        clonedPage.name = root.name + " (Original)";
      } else if ("clone" in root) {
        const clonedNode = (root as SceneNode).clone();
        clonedNode.name = (root as SceneNode).name + " (Original)";
        if ("x" in clonedNode && "x" in root) {
          const sceneRoot = root as SceneNode & { x: number; width: number };
          (clonedNode as SceneNode & { x: number }).x = sceneRoot.x + sceneRoot.width + 100;
        }
      }
    }

    figma.ui.postMessage({ type: "scope-info", scopeName });

    const strings = textNodes.map((n) => n.characters);
    figma.ui.postMessage({
      type: "translate-request",
      strings,
      nodeCount: textNodes.length,
    });
  }
```

- [ ] **Step 2: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: with checkbox checked, translating a selected frame creates a duplicate with " (Original)" suffix positioned to the right.

- [ ] **Step 3: Commit**

```bash
git add src/code.ts
git commit -m "feat: add frame/page duplicate before translating"
```

---

### Task 5: Language Selector

**Files:**
- Modify: `src/ui.html` (populate language dropdowns, persist selection)

- [ ] **Step 1: Add language data and population logic**

In `src/ui.html`, add this block inside `<script>` right after the `// --- State ---` section (after the `let apiKeys = {};` line):

```javascript
    // --- Language Data ---
    const FALLBACK_LANGUAGES = [
      { code: "en", name: "English" },
      { code: "ja", name: "Japanese" },
      { code: "ko", name: "Korean" },
      { code: "zh-CN", name: "Chinese (Simplified)" },
      { code: "zh-TW", name: "Chinese (Traditional)" },
      { code: "es", name: "Spanish" },
      { code: "fr", name: "French" },
      { code: "de", name: "German" },
      { code: "pt", name: "Portuguese" },
      { code: "it", name: "Italian" },
      { code: "nl", name: "Dutch" },
      { code: "ru", name: "Russian" },
      { code: "ar", name: "Arabic" },
      { code: "hi", name: "Hindi" },
      { code: "th", name: "Thai" },
      { code: "vi", name: "Vietnamese" },
      { code: "pl", name: "Polish" },
      { code: "tr", name: "Turkish" },
      { code: "sv", name: "Swedish" },
      { code: "da", name: "Danish" },
    ];

    function populateLanguageDropdowns(languages) {
      while (sourceLangEl.firstChild) sourceLangEl.removeChild(sourceLangEl.firstChild);
      while (targetLangEl.firstChild) targetLangEl.removeChild(targetLangEl.firstChild);

      const autoOption = document.createElement("option");
      autoOption.value = "";
      autoOption.textContent = "Auto-detect";
      sourceLangEl.appendChild(autoOption);

      for (const lang of languages) {
        const srcOpt = document.createElement("option");
        srcOpt.value = lang.code;
        srcOpt.textContent = lang.name;
        sourceLangEl.appendChild(srcOpt);

        const tgtOpt = document.createElement("option");
        tgtOpt.value = lang.code;
        tgtOpt.textContent = lang.name;
        targetLangEl.appendChild(tgtOpt);
      }

      sourceLangEl.value = "en";
      targetLangEl.value = "ja";
    }

    async function fetchLanguages() {
      try {
        const response = await fetch("https://api.mymemory.translated.net/get?q=test&langpair=en|ja");
        if (!response.ok) throw new Error("fetch failed");
        populateLanguageDropdowns(FALLBACK_LANGUAGES);
      } catch {
        populateLanguageDropdowns(FALLBACK_LANGUAGES);
      }
    }

    fetchLanguages();
```

- [ ] **Step 2: Add change listeners for persistence**

Add after the language data block:

```javascript
    sourceLangEl.onchange = () => {
      parent.postMessage({
        pluginMessage: { type: "save-settings", key: "sourceLang", value: sourceLangEl.value }
      }, "*");
    };

    targetLangEl.onchange = () => {
      parent.postMessage({
        pluginMessage: { type: "save-settings", key: "targetLang", value: targetLangEl.value }
      }, "*");
      updateTranslateButton();
    };
```

- [ ] **Step 3: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: language dropdowns populated with 20 languages + auto-detect. Changing language updates button label. Reloading plugin restores last-used languages.

- [ ] **Step 4: Commit**

```bash
git add src/ui.html
git commit -m "feat: add language selector with persistence"
```

---

### Task 6: CJK Font Mapping

**Files:**
- Modify: `src/code.ts` (generalise font mapping to support CJK languages)

- [ ] **Step 1: Add CJK font family map**

In `src/code.ts`, after the existing `WEIGHT_MAP`, add:

```typescript
const CJK_FONT_MAP: Record<string, string> = {
  ja: "Noto Sans JP",
  ko: "Noto Sans KR",
  "zh-CN": "Noto Sans SC",
  "zh-TW": "Noto Sans TC",
};

function getCjkFontFamily(targetLang: string): string | null {
  return CJK_FONT_MAP[targetLang] ?? null;
}
```

- [ ] **Step 2: Update applyTranslations to accept targetLang**

Replace the `applyTranslations` function with:

```typescript
async function applyTranslations(
  textNodes: TextNodeInfo[],
  translations: string[],
  targetLang: string
): Promise<void> {
  const cjkFont = getCjkFontFamily(targetLang);

  if (cjkFont) {
    const stylesNeeded = new Set<string>();
    for (const nodeInfo of textNodes) {
      const notoStyle = mapWeightToNotoStyle(nodeInfo.fontName.style);
      stylesNeeded.add(notoStyle);
    }

    const loadedStyles = new Set<string>();
    for (const style of stylesNeeded) {
      try {
        await figma.loadFontAsync({ family: cjkFont, style });
        loadedStyles.add(style);
      } catch {
        console.warn(`Failed to load ${cjkFont} ${style}, will fall back to Regular`);
      }
    }

    if (!loadedStyles.has("Regular")) {
      await figma.loadFontAsync({ family: cjkFont, style: "Regular" });
      loadedStyles.add("Regular");
    }

    for (let i = 0; i < textNodes.length; i++) {
      const nodeInfo = textNodes[i];
      const translation = translations[i];
      if (!translation) continue;

      const node = figma.getNodeById(nodeInfo.id) as TextNode;
      if (!node) continue;

      try {
        await figma.loadFontAsync(nodeInfo.fontName);
      } catch {
        continue;
      }

      let targetStyle = mapWeightToNotoStyle(nodeInfo.fontName.style);
      if (!loadedStyles.has(targetStyle)) {
        targetStyle = "Regular";
      }

      node.characters = translation;
      node.fontName = { family: cjkFont, style: targetStyle };
    }
  } else {
    for (let i = 0; i < textNodes.length; i++) {
      const nodeInfo = textNodes[i];
      const translation = translations[i];
      if (!translation) continue;

      const node = figma.getNodeById(nodeInfo.id) as TextNode;
      if (!node) continue;

      try {
        await figma.loadFontAsync(nodeInfo.fontName);
      } catch {
        continue;
      }

      node.characters = translation;
    }
  }
}
```

- [ ] **Step 3: Update translate-result handler to pass targetLang**

Replace the `if (msg.type === "translate-result")` block with:

```typescript
  if (msg.type === "translate-result") {
    const translations = msg.translations as string[];
    const targetLang = (msg.targetLang as string) ?? "ja";
    const { root } = getTranslationScope();
    const textNodes = collectTextNodes(root);

    undoSnapshot = textNodes.map((nodeInfo) => ({
      nodeId: nodeInfo.id,
      originalText: nodeInfo.characters,
      originalFontName: nodeInfo.fontName,
    }));

    await applyTranslations(textNodes, translations, targetLang);

    figma.ui.postMessage({ type: "snapshot-ready" });
    figma.ui.postMessage({
      type: "done",
      count: translations.length,
    });
  }
```

- [ ] **Step 4: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: translating to Japanese uses Noto Sans JP, translating to Korean uses Noto Sans KR, translating to Spanish preserves original fonts.

- [ ] **Step 5: Commit**

```bash
git add src/code.ts
git commit -m "feat: generalise font mapping for CJK languages"
```

---

### Task 7: Translation Provider System

**Files:**
- Modify: `src/ui.html` (add provider-specific translation functions, settings wiring)

- [ ] **Step 1: Replace translateString with provider-aware version**

In `src/ui.html`, replace the existing `translateString` function and add provider functions. Place these right after the `// --- Translation (placeholder — wired in later tasks) ---` comment, replacing the existing `translateString`:

```javascript
    // --- Translation Providers ---

    async function translateMyMemory(text, sourceLang, targetLang) {
      const langPair = (sourceLang || "en") + "|" + targetLang;
      const encodedText = encodeURIComponent(text);
      const response = await fetch(
        "https://api.mymemory.translated.net/get?q=" + encodedText + "&langpair=" + langPair
      );
      if (!response.ok) {
        throw new Error("MyMemory API error (" + response.status + ")");
      }
      const data = await response.json();
      if (data.responseStatus !== 200) {
        throw new Error("Translation failed: " + (data.responseDetails || "Unknown error"));
      }
      return data.responseData.translatedText;
    }

    async function translateDeepL(text, sourceLang, targetLang, apiKey) {
      const body = new URLSearchParams();
      body.append("text", text);
      body.append("target_lang", targetLang.toUpperCase().replace("-", ""));
      if (sourceLang) body.append("source_lang", sourceLang.toUpperCase());

      const response = await fetch("https://api-free.deepl.com/v2/translate", {
        method: "POST",
        headers: {
          "Authorization": "DeepL-Auth-Key " + apiKey,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });
      if (!response.ok) {
        throw new Error("DeepL API error (" + response.status + ")");
      }
      const data = await response.json();
      return data.translations[0].text;
    }

    async function translateGoogle(text, sourceLang, targetLang, apiKey) {
      const params = new URLSearchParams();
      params.append("q", text);
      params.append("target", targetLang);
      if (sourceLang) params.append("source", sourceLang);
      params.append("key", apiKey);

      const response = await fetch(
        "https://translation.googleapis.com/language/translate/v2?" + params.toString(),
        { method: "POST" }
      );
      if (!response.ok) {
        throw new Error("Google Translate API error (" + response.status + ")");
      }
      const data = await response.json();
      return data.data.translations[0].translatedText;
    }

    async function translateClaude(text, sourceLang, targetLang, apiKey) {
      const sourceName = sourceLang
        ? (sourceLangEl.options[sourceLangEl.selectedIndex]?.textContent || sourceLang)
        : "the source language";
      const targetName = targetLangEl.options[targetLangEl.selectedIndex]?.textContent || targetLang;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 1024,
          system: "You are a translator. Translate the given text from " + sourceName + " to " + targetName + ". Return ONLY the translated text, nothing else.",
          messages: [{ role: "user", content: text }],
        }),
      });
      if (!response.ok) {
        throw new Error("Claude API error (" + response.status + ")");
      }
      const data = await response.json();
      return data.content[0].text;
    }

    async function translateString(text, sourceLang, targetLang) {
      const key = apiKeys[currentProvider] || "";
      switch (currentProvider) {
        case "deepl":
          if (!key) throw new Error("DeepL requires an API key \u2014 add it in Settings");
          return translateDeepL(text, sourceLang, targetLang, key);
        case "google":
          if (!key) throw new Error("Google Cloud requires an API key \u2014 add it in Settings");
          return translateGoogle(text, sourceLang, targetLang, key);
        case "claude":
          if (!key) throw new Error("Claude requires an API key \u2014 add it in Settings");
          return translateClaude(text, sourceLang, targetLang, key);
        default:
          return translateMyMemory(text, sourceLang, targetLang);
      }
    }
```

- [ ] **Step 2: Wire provider select and API key persistence**

Add after the `updateProviderUI` function:

```javascript
    providerSelect.onchange = () => {
      currentProvider = providerSelect.value;
      updateProviderUI();
      parent.postMessage({
        pluginMessage: { type: "save-settings", key: "provider", value: currentProvider }
      }, "*");
    };

    apiKeyInput.onchange = () => {
      apiKeys[currentProvider] = apiKeyInput.value;
      parent.postMessage({
        pluginMessage: { type: "save-settings", key: "apiKeys", value: apiKeys }
      }, "*");
    };
```

- [ ] **Step 3: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: MyMemory works without a key. Switching to DeepL/Google/Claude shows API key input. Entering a key and translating uses the selected provider. Keys persist across plugin reloads.

- [ ] **Step 4: Commit**

```bash
git add src/ui.html
git commit -m "feat: add multi-provider translation with API key management"
```

---

### Task 8: Parallel Requests with Throttling, Retry, and Cancel

**Files:**
- Modify: `src/ui.html` (replace `translateStrings` with parallel implementation)

- [ ] **Step 1: Replace translateStrings with parallel throttled implementation**

Replace the existing `translateStrings` function in `src/ui.html`:

```javascript
    // --- Parallel Translation Engine ---

    function delay(ms) {
      return new Promise(function(resolve) { setTimeout(resolve, ms); });
    }

    async function withRetry(fn, maxRetries, retryDelayMs) {
      var lastError;
      for (var attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          return await fn();
        } catch (err) {
          lastError = err;
          if (err.message && err.message.includes("429")) {
            setStatus("progress", "Rate limited \u2014 pausing 5s...");
            await delay(5000);
          } else if (attempt < maxRetries) {
            var backoff = retryDelayMs * Math.pow(2, attempt);
            await delay(backoff);
          }
        }
      }
      throw lastError;
    }

    async function translateStrings(strings, sourceLang, targetLang) {
      var CONCURRENCY = 3;
      var MIN_DELAY_MS = 200;
      var MAX_RETRIES = 3;
      var RETRY_DELAY_MS = 1000;

      var translations = new Array(strings.length).fill(null);
      var completedCount = 0;
      var failedCount = 0;
      var activeCount = 0;
      var nextIndex = 0;

      return new Promise(function(resolve) {
        function updateProgress() {
          var total = strings.length;
          var done = completedCount + failedCount;
          if (failedCount > 0) {
            setStatus("progress", "Translating " + done + "/" + total + " (" + failedCount + " failed)...");
          } else {
            setStatus("progress", "Translating " + done + "/" + total + "...");
          }
        }

        async function runNext() {
          if (cancelRequested) {
            if (activeCount === 0) resolve(translations);
            return;
          }

          if (nextIndex >= strings.length) {
            if (activeCount === 0) resolve(translations);
            return;
          }

          var index = nextIndex++;
          activeCount++;

          try {
            var result = await withRetry(
              function() { return translateString(strings[index], sourceLang, targetLang); },
              MAX_RETRIES,
              RETRY_DELAY_MS
            );
            translations[index] = result;
            completedCount++;
          } catch (err) {
            failedCount++;
            translations[index] = null;
          }

          activeCount--;
          updateProgress();

          await delay(MIN_DELAY_MS);
          runNext();
        }

        updateProgress();
        var initialBatch = Math.min(CONCURRENCY, strings.length);
        for (var i = 0; i < initialBatch; i++) {
          runNext();
        }
      });
    }
```

- [ ] **Step 2: Update translate-request handler to handle partial results**

Replace the `if (msg.type === "translate-request")` block:

```javascript
      if (msg.type === "translate-request") {
        setStatus("progress", "Translating " + msg.nodeCount + " text layers...");
        try {
          var translations = await translateStrings(
            msg.strings,
            sourceLangEl.value,
            targetLangEl.value
          );

          var successCount = translations.filter(function(t) { return t !== null; }).length;
          var failedCount = translations.length - successCount;

          setStatus("progress", "Applying translations...");
          parent.postMessage(
            { pluginMessage: { type: "translate-result", translations: translations, targetLang: targetLangEl.value } },
            "*"
          );

          if (cancelRequested) {
            setStatus("success", "Cancelled \u2014 " + successCount + "/" + translations.length + " applied");
          } else if (failedCount > 0) {
            setStatus("success", "Done \u2014 " + successCount + "/" + translations.length + " translated (" + failedCount + " failed)");
          }
        } catch (err) {
          setStatus("error", err.message);
        }
        isTranslating = false;
        cancelRequested = false;
        updateTranslateButton();
      }
```

- [ ] **Step 3: Update done handler to not overwrite partial result status**

Replace the `if (msg.type === "done")` block:

```javascript
      if (msg.type === "done") {
        if (!statusEl.textContent.startsWith("Cancelled") && !statusEl.textContent.includes("failed")) {
          setStatus("success", "Done \u2014 " + msg.count + " layers translated");
        }
        isTranslating = false;
        cancelRequested = false;
        updateTranslateButton();
      }
```

- [ ] **Step 4: Build and verify**

Run: `npm run build`
Expected: Build succeeds. In Figma: translating many text layers shows parallel progress. Cancel button stops translation mid-way. Failed translations preserve original text. Rate limit pauses are handled gracefully.

- [ ] **Step 5: Commit**

```bash
git add src/ui.html
git commit -m "feat: add parallel translation with throttling, retry, and cancel"
```

---

### Task 9: Final Integration and Cleanup

**Files:**
- Modify: `src/code.ts` (update window size)
- Modify: `manifest.json` (update plugin name)
- Modify: `package.json` (update description)

- [ ] **Step 1: Update manifest and package description**

In `manifest.json`, update the name:

```json
{
  "name": "Translator",
  "id": "jp-translator-dev",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/ui.html",
  "editorType": ["figma"]
}
```

In `package.json`, update the description:

```json
"description": "Figma plugin to translate text layers with multi-language and multi-provider support"
```

- [ ] **Step 2: Update plugin window size in code.ts**

Update the first line of `src/code.ts`:

```typescript
figma.showUI(__html__, { width: 320, height: 480 });
```

- [ ] **Step 3: Final build and full verification**

Run: `npm run build`
Expected: Build succeeds with no errors.

Manual verification checklist in Figma:
1. Plugin opens with correct layout (scope, language, translate button, status, duplicate checkbox, revert button, settings)
2. Language dropdowns populated, defaults to English -> Japanese
3. Changing target language updates button label
4. Translating with MyMemory works (no key needed)
5. Duplicate checkbox creates a copy before translating
6. Revert button restores original text after translation
7. Settings section toggles open/closed
8. Switching provider shows API key input
9. API keys persist across plugin reloads
10. Cancel button stops translation mid-way
11. Progress shows parallel translation count

- [ ] **Step 4: Commit**

```bash
git add src/code.ts src/ui.html manifest.json package.json
git commit -m "feat: final integration — update window size, manifest, and descriptions"
```
