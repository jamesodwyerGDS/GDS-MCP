figma.showUI(__html__, { width: 380, height: 500 });

interface TextNodeInfo {
  id: string;
  characters: string;
  fontName: FontName;
}

interface SnapshotEntry {
  nodeId: string;
  originalText: string;
  originalFontName: FontName;
}

let undoSnapshot: SnapshotEntry[] = [];
let pendingTextNodes: TextNodeInfo[] = [];
let pendingRoot: BaseNode | null = null;

function collectTextNodes(root: BaseNode): TextNodeInfo[] {
  const textNodes: TextNodeInfo[] = [];

  function walk(node: BaseNode): void {
    if (node.type === "TEXT") {
      const textNode = node as TextNode;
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

function sendScopeInfo(): void {
  const { scopeName } = getTranslationScope();
  figma.ui.postMessage({ type: "scope-info", scopeName });
}

figma.on("selectionchange", () => {
  sendScopeInfo();
});

sendScopeInfo();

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
  const weight = style.split(" ")[0];
  return WEIGHT_MAP[weight] ?? "Regular";
}

const CJK_FONT_MAP: Record<string, string> = {
  ja: "Noto Sans JP",
  ko: "Noto Sans KR",
  "zh-CN": "Noto Sans SC",
  "zh-TW": "Noto Sans TC",
};

function getCjkFontFamily(targetLang: string): string | null {
  return CJK_FONT_MAP[targetLang] ?? null;
}

const RTL_LANGUAGES = new Set(["ar", "he"]);

function isRtlLanguage(targetLang: string): boolean {
  return RTL_LANGUAGES.has(targetLang);
}

interface RtlSnapshot {
  rootId: string;
  paddingLeft: number;
  paddingRight: number;
  primaryAxisAlignItems: string;
  childOrder: string[];
  textAlignments: Array<{ nodeId: string; alignment: string }>;
}

let rtlSnapshot: RtlSnapshot | null = null;

function collectAllTextNodes(node: BaseNode): TextNode[] {
  const results: TextNode[] = [];
  if (node.type === "TEXT") {
    results.push(node as TextNode);
  }
  if ("children" in node) {
    for (const child of (node as ChildrenMixin).children) {
      results.push(...collectAllTextNodes(child));
    }
  }
  return results;
}

function applyRtlToRoot(root: BaseNode, targetLang: string): void {
  if (!isRtlLanguage(targetLang)) return;
  if (!("children" in root)) return;

  const isFrame = "layoutMode" in root;
  const frame = isFrame ? root as FrameNode : null;

  // Collect text alignments from ALL text nodes in scope for snapshot
  const allTextNodes = collectAllTextNodes(root);
  const textAlignments: Array<{ nodeId: string; alignment: string }> = [];
  for (const textNode of allTextNodes) {
    textAlignments.push({ nodeId: textNode.id, alignment: textNode.textAlignHorizontal });
  }

  rtlSnapshot = {
    rootId: root.id,
    paddingLeft: frame ? frame.paddingLeft : 0,
    paddingRight: frame ? frame.paddingRight : 0,
    primaryAxisAlignItems: (frame && frame.layoutMode !== "NONE") ? frame.primaryAxisAlignItems : "MIN",
    childOrder: frame ? frame.children.map((c) => c.id) : [],
    textAlignments,
  };

  if (frame) {
    // Swap padding left/right
    if (frame.layoutMode !== "NONE") {
      const tempPadding = frame.paddingLeft;
      frame.paddingLeft = frame.paddingRight;
      frame.paddingRight = tempPadding;
    }

    // Flip primary axis alignment on horizontal auto-layout
    if (frame.layoutMode === "HORIZONTAL") {
      if (frame.primaryAxisAlignItems === "MIN") {
        frame.primaryAxisAlignItems = "MAX";
      } else if (frame.primaryAxisAlignItems === "MAX") {
        frame.primaryAxisAlignItems = "MIN";
      }

      // Reverse child order
      const children = [...frame.children];
      for (let i = children.length - 1; i >= 0; i--) {
        frame.appendChild(children[i]);
      }
    }
  }

  // Flip text alignment on ALL text nodes in scope
  for (const textNode of allTextNodes) {
    if (textNode.textAlignHorizontal === "LEFT") {
      textNode.textAlignHorizontal = "RIGHT";
    } else if (textNode.textAlignHorizontal === "RIGHT") {
      textNode.textAlignHorizontal = "LEFT";
    }
  }
}

function revertRtl(): void {
  if (!rtlSnapshot) return;

  const frame = figma.getNodeById(rtlSnapshot.rootId) as FrameNode;
  if (!frame) {
    rtlSnapshot = null;
    return;
  }

  // Restore padding
  if (frame.layoutMode !== "NONE") {
    frame.paddingLeft = rtlSnapshot.paddingLeft;
    frame.paddingRight = rtlSnapshot.paddingRight;
  }

  // Restore primary axis alignment
  if (frame.layoutMode === "HORIZONTAL") {
    frame.primaryAxisAlignItems = rtlSnapshot.primaryAxisAlignItems as "MIN" | "MAX" | "CENTER" | "SPACE_BETWEEN";

    // Restore child order
    const childMap = new Map<string, SceneNode>();
    for (const child of frame.children) {
      childMap.set(child.id, child);
    }
    for (const childId of rtlSnapshot.childOrder) {
      const child = childMap.get(childId);
      if (child) frame.appendChild(child);
    }
  }

  // Restore text alignments
  for (const entry of rtlSnapshot.textAlignments) {
    const textNode = figma.getNodeById(entry.nodeId) as TextNode;
    if (textNode) {
      textNode.textAlignHorizontal = entry.alignment as "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
    }
  }

  rtlSnapshot = null;
}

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

figma.ui.onmessage = async (msg: { type: string; [key: string]: unknown }) => {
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

    pendingTextNodes = textNodes;
    pendingRoot = root;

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

  if (msg.type === "translate-result") {
    const translations = msg.translations as string[];
    const targetLang = (msg.targetLang as string) ?? "ja";
    const textNodes = pendingTextNodes;
    pendingTextNodes = [];

    undoSnapshot = textNodes.map((nodeInfo) => ({
      nodeId: nodeInfo.id,
      originalText: nodeInfo.characters,
      originalFontName: nodeInfo.fontName,
    }));

    await applyTranslations(textNodes, translations, targetLang);

    const root = pendingRoot;
    pendingRoot = null;
    if (root) {
      applyRtlToRoot(root, targetLang);
    }

    figma.ui.postMessage({ type: "snapshot-ready" });
    figma.ui.postMessage({
      type: "done",
      count: translations.length,
    });
  }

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

    revertRtl();

    undoSnapshot = [];
    figma.ui.postMessage({ type: "reverted" });
  }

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

};
