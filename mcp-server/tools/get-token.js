/**
 * Get Design Token Tool
 *
 * Retrieves GDS design token values from foundation documentation.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FOUNDATIONS_DIR = path.join(__dirname, '../../GDSM/foundations');

/**
 * Parse tokens from foundation files
 */
async function loadTokens() {
  try {
    const tokens = {
      colors: {},
      spacing: {},
      typography: {}
    };

    // Load color tokens from color.md
    const colorFile = path.join(FOUNDATIONS_DIR, 'color.md');
    const colorContent = await fs.readFile(colorFile, 'utf-8');
    const colorParsed = matter(colorContent);

    if (colorParsed.data.tokens?.colours) {
      const colours = colorParsed.data.tokens.colours;

      // Parse all color categories (primary, secondary, tertiary, etc.)
      for (const [category, colorList] of Object.entries(colours)) {
        if (Array.isArray(colorList)) {
          for (const colorObj of colorList) {
            if (typeof colorObj === 'object') {
              for (const [name, value] of Object.entries(colorObj)) {
                tokens.colors[name.toLowerCase()] = {
                  name,
                  value,
                  category,
                  type: 'color'
                };
              }
            }
          }
        }
      }
    }

    // Load spacing tokens from spacing.md
    try {
      const spacingFile = path.join(FOUNDATIONS_DIR, 'spacing.md');
      const spacingContent = await fs.readFile(spacingFile, 'utf-8');
      const spacingParsed = matter(spacingContent);

      if (spacingParsed.data.tokens?.spacing?.scale) {
        const scale = spacingParsed.data.tokens.spacing.scale;

        // Parse scale array
        if (Array.isArray(scale)) {
          for (const spacingObj of scale) {
            if (typeof spacingObj === 'object') {
              for (const [name, value] of Object.entries(spacingObj)) {
                tokens.spacing[name.toLowerCase()] = {
                  name,
                  value,
                  type: 'spacing'
                };
              }
            }
          }
        }
      }
    } catch {
      // Spacing file may not exist
    }

    // Load typography tokens from typography.md
    try {
      const typographyFile = path.join(FOUNDATIONS_DIR, 'typography.md');
      const typographyContent = await fs.readFile(typographyFile, 'utf-8');
      const typographyParsed = matter(typographyContent);

      if (typographyParsed.data.tokens?.typography) {
        for (const [name, value] of Object.entries(typographyParsed.data.tokens.typography)) {
          tokens.typography[name.toLowerCase()] = {
            name,
            value,
            type: 'typography'
          };
        }
      }
    } catch {
      // Typography file may not exist
    }

    return tokens;
  } catch (error) {
    console.error('Error loading tokens:', error);
    return { colors: {}, typography: {}, spacing: {} };
  }
}

/**
 * Get design token value
 * @param {string} tokenName - Token name (e.g., "Neptune", "auditorium")
 * @param {string} tokenType - "color", "spacing", "typography", or "all"
 * @returns {object} MCP tool response
 */
export async function getDesignToken(tokenName, tokenType = 'all') {
  const tokens = await loadTokens();
  const normalizedName = tokenName.toLowerCase().replace(/[\s-_]+/g, '-');

  const results = [];

  // Search colors
  if (tokenType === 'all' || tokenType === 'color') {
    for (const [key, value] of Object.entries(tokens.colors)) {
      if (key.includes(normalizedName) || normalizedName.includes(key) ||
          value.name.toLowerCase().includes(normalizedName)) {
        results.push({
          type: 'color',
          ...value
        });
      }
    }
  }

  // Search spacing
  if (tokenType === 'all' || tokenType === 'spacing') {
    for (const [key, value] of Object.entries(tokens.spacing)) {
      if (key.includes(normalizedName) || normalizedName.includes(key)) {
        results.push({
          type: 'spacing',
          ...value
        });
      }
    }
  }

  // Search typography
  if (tokenType === 'all' || tokenType === 'typography') {
    for (const [key, value] of Object.entries(tokens.typography)) {
      if (key.includes(normalizedName) || normalizedName.includes(key)) {
        results.push({
          type: 'typography',
          ...value
        });
      }
    }
  }

  if (results.length === 0) {
    const allTokens = await formatAllTokens(tokens, tokenType);
    return {
      content: [{
        type: 'text',
        text: `Token "${tokenName}" not found.\n\n${allTokens}`
      }]
    };
  }

  // Format results
  const formatted = results.map(r => {
    let output = `**${r.name}** (${r.type})\n`;
    if (r.category) output += `- Category: ${r.category}\n`;
    if (r.value) output += `- Value: ${r.value}\n`;
    return output;
  }).join('\n');

  return {
    content: [{
      type: 'text',
      text: formatted
    }]
  };
}

/**
 * Format all tokens of a type for reference
 */
async function formatAllTokens(tokens, type) {
  if (type === 'all') {
    return `Available token types: color, typography, spacing\n\nExample queries: "neptune", "cosmos", "mauna", "auditorium"`;
  }

  if (type === 'color') {
    let output = '## Color Tokens\n\n| Token | Value | Category |\n|-------|-------|----------|\n';
    const sortedColors = Object.values(tokens.colors).slice(0, 20);
    for (const data of sortedColors) {
      output += `| ${data.name} | ${data.value || '-'} | ${data.category || '-'} |\n`;
    }
    return output;
  }

  if (type === 'spacing') {
    let output = '## Spacing Tokens\n\n| Token | Value |\n|-------|-------|\n';
    for (const data of Object.values(tokens.spacing)) {
      output += `| ${data.name} | ${data.value || '-'} |\n`;
    }
    return output;
  }

  if (type === 'typography') {
    let output = '## Typography Tokens\n\n| Token | Value |\n|-------|-------|\n';
    const sortedTypography = Object.values(tokens.typography).slice(0, 20);
    for (const data of sortedTypography) {
      output += `| ${data.name} | ${JSON.stringify(data.value) || '-'} |\n`;
    }
    return output;
  }

  return `Unknown token type: ${type}`;
}
