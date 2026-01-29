// =============================================================================
// GDS Component Docs - Plugin Backend
// =============================================================================
// Purpose: Detect selected Figma component and open its documentation in browser
// No dependencies, no build step, plain JavaScript
// =============================================================================

// Configuration
const CONFIG = {
  BASE_URL: 'http://localhost:3000',
  DOCS_PATH: '/GDSM/components/atoms',
  DEFAULT_CATEGORY: 'atoms'
};

// =============================================================================
// CORE FUNCTION 1: Get Selected Component Name
// =============================================================================

function getSelectedComponentName() {
  const selection = figma.currentPage.selection;

  // No selection
  if (selection.length === 0) {
    return { error: 'No component selected', message: 'Select a component or component instance' };
  }

  // Multiple selection
  if (selection.length > 1) {
    return { error: 'Multiple selection', message: 'Select only one component' };
  }

  const node = selection[0];

  // Helper function to get component set name or extract base name
  function getComponentBaseName(node) {
    // First, try to get the parent component set name (for variants)
    if (node.parent && node.parent.type === 'COMPONENT_SET') {
      return node.parent.name;
    }

    // If no component set, extract base name from the node name
    let baseName = node.name;

    // Remove variant properties like "Variant=Primary, State=Default"
    // If the name starts with variant properties (e.g., "Variant=Primary, State=Default")
    // we need to look at the parent or use a fallback
    if (baseName.includes('=')) {
      // Check if there's a name before the first equals sign
      const beforeEquals = baseName.split('=')[0].trim();

      // If there are multiple parts separated by comma, slash, or dash before the equals
      // take the first one
      if (beforeEquals && !beforeEquals.includes(',')) {
        baseName = beforeEquals;
      } else {
        // Name is purely variant properties, try to get from parent
        if (node.parent && node.parent.name) {
          baseName = node.parent.name;
        } else {
          // Fallback: just take everything before the first comma
          baseName = baseName.split(',')[0].trim();
        }
      }
    }

    // Remove any trailing separators
    baseName = baseName.replace(/[,\-\/=]$/, '').trim();

    return baseName;
  }

  // Check if node is a component or instance
  if (node.type === 'COMPONENT') {
    const baseName = getComponentBaseName(node);
    return { success: true, name: baseName, fullName: node.name, type: 'component' };
  }

  if (node.type === 'INSTANCE') {
    // Get main component
    const mainComponent = node.mainComponent;
    if (mainComponent) {
      const baseName = getComponentBaseName(mainComponent);
      return { success: true, name: baseName, fullName: mainComponent.name, type: 'instance' };
    } else {
      // Fallback to instance name
      const baseName = getComponentBaseName(node);
      return { success: true, name: baseName, fullName: node.name, type: 'instance' };
    }
  }

  // Not a component or instance
  return {
    error: 'Invalid selection',
    message: 'Selected node is not a component or instance. Please select a GDS component.'
  };
}

// =============================================================================
// TOKEN MAPPINGS - GDS Design Tokens
// =============================================================================

const GDS_TOKENS = {
  // Color tokens from GDS foundations/color.md
  colors: {
    // Primary
    'rgba(2, 77, 223, 1)': { token: '--color-neptune', name: 'Neptune' },
    // Secondary
    'rgba(18, 18, 18, 1)': { token: '--color-cosmos', name: 'Cosmos' },
    'rgba(100, 100, 100, 1)': { token: '--color-granite', name: 'Granite' },
    'rgba(255, 255, 255, 1)': { token: '--color-spotlight', name: 'Spotlight' },
    // Tertiary
    'rgba(4, 136, 81, 1)': { token: '--color-earth', name: 'Earth' },
    'rgba(235, 0, 0, 1)': { token: '--color-mars', name: 'Mars' },
    'rgba(255, 185, 50, 1)': { token: '--color-jupiter', name: 'Jupiter' },
    'rgba(167, 51, 255, 1)': { token: '--color-callisto', name: 'Callisto' },
    'rgba(33, 255, 242, 1)': { token: '--color-ganymede', name: 'Ganymede' },
    'rgba(251, 255, 44, 1)': { token: '--color-titan', name: 'Titan' },
    // Dark Mode
    'rgba(48, 116, 254, 1)': { token: '--color-neptune-bright', name: 'Neptune Bright' },
    'rgba(255, 56, 56, 1)': { token: '--color-mars-bright', name: 'Mars Bright' },
    'rgba(189, 102, 255, 1)': { token: '--color-callisto-bright', name: 'Callisto Bright' },
    // Structural
    'rgba(148, 148, 148, 1)': { token: '--color-slate', name: 'Slate' },
    'rgba(191, 191, 191, 1)': { token: '--color-moonrock', name: 'Moonrock' },
    'rgba(214, 214, 214, 1)': { token: '--color-ammonite', name: 'Ammonite' },
    'rgba(235, 235, 235, 1)': { token: '--color-diatomite', name: 'Diatomite' },
    'rgba(246, 246, 246, 1)': { token: '--color-lunar', name: 'Lunar' },
    // Overlay
    'rgba(18, 18, 18, 0.7)': { token: '--color-overlay', name: 'Cosmos 70%' },
  },
  // Spacing tokens from GDS foundations/spacing.md (8px baseline grid with venue names)
  spacing: {
    '4px': { token: '--space-lounge', name: 'Lounge' },
    '8px': { token: '--space-club', name: 'Club' },
    '12px': { token: '--space-hall', name: 'Hall' },
    '16px': { token: '--space-auditorium', name: 'Auditorium' },
    '20px': { token: '--space-theatre', name: 'Theatre' },
    '24px': { token: '--space-amphitheatre', name: 'Amphitheatre' },
    '32px': { token: '--space-arena', name: 'Arena' },
    '48px': { token: '--space-stadium', name: 'Stadium' },
    '64px': { token: '--space-dome', name: 'Dome' },
    '88px': { token: '--space-field', name: 'Field' },
  },
  // Border radius tokens (common values used in components)
  radius: {
    '2px': { token: 'border-radius', name: '2px' },
    '4px': { token: 'border-radius', name: '4px' },
    '6px': { token: 'border-radius', name: '6px' },
    '8px': { token: 'border-radius', name: '8px' },
  }
};

// Helper function to find token match
function findToken(value, tokenType) {
  if (!value || !tokenType) return null;

  const tokens = GDS_TOKENS[tokenType];
  if (!tokens) return null;

  // Normalize the value for comparison
  const normalizedValue = value.trim().toLowerCase();

  // Try exact match first
  if (tokens[normalizedValue]) {
    return tokens[normalizedValue];
  }

  // Try case-insensitive match
  for (const [key, token] of Object.entries(tokens)) {
    if (key.toLowerCase() === normalizedValue) {
      return token;
    }
  }

  return null;
}

// =============================================================================
// CORE FUNCTION 2: Extract Component Properties
// =============================================================================

function extractComponentProperties(node) {
  const properties = {
    dimensions: { width: Math.round(node.width), height: Math.round(node.height) },
    fills: [],
    strokes: [],
    cornerRadius: null,
    spacing: {},
    effects: []
  };

  // Helper function to extract spacing from a node
  function extractSpacing(n) {
    const spacing = {};
    if (n.paddingLeft !== undefined && n.paddingLeft > 0) {
      const value = `${Math.round(n.paddingLeft)}px`;
      const token = findToken(value, 'spacing');
      spacing.paddingLeft = {
        value: value,
        token: token ? token.token : null,
        name: token ? token.name : null
      };
    }
    if (n.paddingRight !== undefined && n.paddingRight > 0) {
      const value = `${Math.round(n.paddingRight)}px`;
      const token = findToken(value, 'spacing');
      spacing.paddingRight = {
        value: value,
        token: token ? token.token : null,
        name: token ? token.name : null
      };
    }
    if (n.paddingTop !== undefined && n.paddingTop > 0) {
      const value = `${Math.round(n.paddingTop)}px`;
      const token = findToken(value, 'spacing');
      spacing.paddingTop = {
        value: value,
        token: token ? token.token : null,
        name: token ? token.name : null
      };
    }
    if (n.paddingBottom !== undefined && n.paddingBottom > 0) {
      const value = `${Math.round(n.paddingBottom)}px`;
      const token = findToken(value, 'spacing');
      spacing.paddingBottom = {
        value: value,
        token: token ? token.token : null,
        name: token ? token.name : null
      };
    }
    if (n.itemSpacing !== undefined && n.itemSpacing > 0) {
      const value = `${Math.round(n.itemSpacing)}px`;
      const token = findToken(value, 'spacing');
      spacing.gap = {
        value: value,
        token: token ? token.token : null,
        name: token ? token.name : null
      };
    }
    return spacing;
  }

  // Helper function to recursively search for spacing in children
  function findSpacingInChildren(n, maxDepth = 3, currentDepth = 0) {
    if (currentDepth >= maxDepth) return {};

    const spacing = extractSpacing(n);
    if (Object.keys(spacing).length > 0) {
      return spacing;
    }

    // Check children
    if (n.children && n.children.length > 0) {
      for (const child of n.children) {
        const childSpacing = findSpacingInChildren(child, maxDepth, currentDepth + 1);
        if (Object.keys(childSpacing).length > 0) {
          return childSpacing;
        }
      }
    }

    return {};
  }

  // Extract fills (background colors)
  if (node.fills && node.fills.length > 0) {
    node.fills.forEach(fill => {
      if (fill.type === 'SOLID' && fill.visible !== false) {
        const r = Math.round(fill.color.r * 255);
        const g = Math.round(fill.color.g * 255);
        const b = Math.round(fill.color.b * 255);
        const a = fill.opacity !== undefined ? fill.opacity : 1;
        const colorValue = `rgba(${r}, ${g}, ${b}, ${a})`;
        const token = findToken(colorValue, 'colors');
        properties.fills.push({
          value: colorValue,
          token: token ? token.token : null,
          name: token ? token.name : null
        });
      }
    });
  }

  // Extract strokes (borders)
  if (node.strokes && node.strokes.length > 0) {
    node.strokes.forEach(stroke => {
      if (stroke.type === 'SOLID' && stroke.visible !== false) {
        const r = Math.round(stroke.color.r * 255);
        const g = Math.round(stroke.color.g * 255);
        const b = Math.round(stroke.color.b * 255);
        const a = stroke.opacity !== undefined ? stroke.opacity : 1;
        const colorValue = `rgba(${r}, ${g}, ${b}, ${a})`;
        const weight = node.strokeWeight || 0;
        const weightValue = `${weight}px`;
        const colorToken = findToken(colorValue, 'colors');
        properties.strokes.push({
          color: colorValue,
          colorToken: colorToken ? colorToken.token : null,
          colorName: colorToken ? colorToken.name : null,
          weight: weightValue
        });
      }
    });
  }

  // Extract corner radius
  if (node.cornerRadius !== undefined) {
    const radiusValue = `${Math.round(node.cornerRadius)}px`;
    const token = findToken(radiusValue, 'radius');
    properties.cornerRadius = {
      value: radiusValue,
      token: token ? token.token : null,
      name: token ? token.name : null
    };
  }

  // Extract spacing - check node and children (up to 3 levels deep)
  properties.spacing = findSpacingInChildren(node);

  // Extract effects (shadows, blurs)
  if (node.effects && node.effects.length > 0) {
    node.effects.forEach(effect => {
      if (effect.visible !== false) {
        if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
          properties.effects.push(`${effect.type.toLowerCase()}: ${effect.offset.x}px ${effect.offset.y}px ${effect.radius}px`);
        }
      }
    });
  }

  return properties;
}

// =============================================================================
// CORE FUNCTION 3: Convert Component Name to Documentation Slug
// =============================================================================

function nameToSlug(name) {
  return name
    .toLowerCase()                      // "Primary Button" → "primary button"
    .trim()                             // "  button  " → "button"
    .replace(/[^a-z0-9\s-]/g, '')      // Remove special chars: "(v2)" → "v2"
    .replace(/\s+/g, '-')               // Spaces → hyphens: "primary button" → "primary-button"
    .replace(/-+/g, '-')                // Collapse hyphens: "button--component" → "button-component"
    .replace(/^-|-$/g, '');             // Trim edge hyphens: "-button-" → "button"
}

// =============================================================================
// CORE FUNCTION 4: Build Documentation URL
// =============================================================================

function buildDocsUrl(slug, category = CONFIG.DEFAULT_CATEGORY) {
  return `${CONFIG.BASE_URL}${CONFIG.DOCS_PATH}/${slug}.md`;
}

// =============================================================================
// CORE FUNCTION 5: Fetch Documentation Content
// =============================================================================

async function fetchDocumentation(url) {
  try {
    // Construct the fetch URL (remove any anchor links)
    const fetchUrl = url.split('#')[0];

    const response = await fetch(fetchUrl);

    if (!response.ok) {
      return { error: true, message: `HTTP ${response.status}: ${response.statusText}` };
    }

    const content = await response.text();
    return { success: true, content: content };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

// =============================================================================
// UI INITIALIZATION
// =============================================================================

figma.showUI(__html__, {
  width: 800,
  height: 700,
  title: 'GDS Component Docs'
});

// =============================================================================
// MESSAGE HANDLER
// =============================================================================

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'open-docs') {
    console.log('[GDS Plugin] Open docs requested');

    // Step 1: Get selected component
    const result = getSelectedComponentName();

    if (result.error) {
      console.error('[GDS Plugin] Error:', result.error);
      figma.ui.postMessage({
        type: 'error',
        error: result.error,
        message: result.message
      });
      return;
    }

    // Step 2: Get the actual node for property extraction
    const node = figma.currentPage.selection[0];

    // Step 3: Extract component properties
    const properties = extractComponentProperties(node);
    console.log('[GDS Plugin] Properties:', properties);

    // Step 4: Convert to slug
    const slug = nameToSlug(result.name);
    console.log('[GDS Plugin] Component:', result.name, '→ Slug:', slug);

    // Step 5: Build URL
    const url = buildDocsUrl(slug);
    console.log('[GDS Plugin] Opening URL:', url);

    // Step 6: Open in browser
    figma.openExternal(url);

    // Step 7: Fetch documentation content
    const docResult = await fetchDocumentation(url);

    // Step 8: Send success message to UI with properties and documentation
    figma.ui.postMessage({
      type: 'success',
      componentName: result.name,
      componentType: result.type,
      slug: slug,
      url: url,
      properties: properties,
      documentation: docResult.success ? docResult.content : null,
      documentationError: docResult.error ? docResult.message : null
    });
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

// =============================================================================
// END OF PLUGIN BACKEND
// =============================================================================
