/**
 * GDS Query Result Formatter
 *
 * Formats query results for clear, scannable output in markdown.
 */

import { formatTokens } from './query-engine.js';

/**
 * Format single result (full detail)
 * @param {Object} result - Search result object
 * @returns {string} Formatted markdown output
 */
export function formatSingleResult(result) {
  const fm = result.frontmatter;
  const statusEmoji = getStatusEmoji(fm.status);

  let output = `## Query Results for "${result.name}"\n\n`;
  output += `Found 1 result:\n\n`;
  output += `---\n\n`;
  output += `### ${result.name} (${formatCategory(fm.category)})\n\n`;
  output += `**Status:** ${statusEmoji} ${capitalize(fm.status)} | `;
  output += `**Version:** ${fm.version || 'N/A'} | `;
  output += `**Updated:** ${fm.updated || 'N/A'}\n\n`;

  if (fm.description) {
    output += `**Description:**\n${fm.description}\n\n`;
  }

  if (result.whenToUse) {
    output += `**When to Use:**\n${formatBulletList(result.whenToUse)}\n\n`;
  }

  if (result.whenNotToUse) {
    output += `**When Not to Use:**\n${formatBulletList(result.whenNotToUse)}\n\n`;
  }

  if (fm.tokens) {
    output += `**Design Tokens:**\n- ${formatTokens(fm.tokens)}\n\n`;
  }

  if (fm.relatedComponents?.length > 0) {
    output += `**Related Components:**\n`;
    for (const rel of fm.relatedComponents) {
      output += `- ${rel.name} (${rel.relationship})\n`;
    }
    output += `\n`;
  }

  if (fm.accessibility) {
    output += `**Accessibility:**\n`;
    output += `- WCAG Level: ${fm.accessibility.wcagLevel || 'Not specified'}\n`;
    output += `- Keyboard Navigable: ${fm.accessibility.keyboardNavigable ? 'Yes' : 'No'}\n`;
    if (fm.accessibility.ariaRoles?.length > 0) {
      output += `- ARIA Roles: ${fm.accessibility.ariaRoles.join(', ')}\n`;
    }
    output += `\n`;
  }

  output += `**File Location:** \`${result.relativePath}\`\n`;

  if (fm.figmaFileKey && fm.figmaNodeId) {
    const figmaUrl = `https://figma.com/design/${fm.figmaFileKey}?node-id=${fm.figmaNodeId}`;
    output += `**Figma:** [View in Figma](${figmaUrl})\n`;
  }

  output += `\n---\n`;

  return output;
}

/**
 * Format multiple results (condensed)
 * @param {Array} results - Array of search results
 * @param {string} query - Original query
 * @returns {string} Formatted markdown output
 */
export function formatMultipleResults(results, query) {
  let output = `## Query Results for "${query}"\n\n`;
  output += `Found ${results.length} result(s):\n\n`;
  output += `---\n\n`;

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const fm = result.frontmatter;
    const statusEmoji = getStatusEmoji(fm.status);

    output += `### ${i + 1}. ${result.name} (${formatCategory(fm.category)})\n\n`;
    output += `**Status:** ${statusEmoji} ${capitalize(fm.status)} | `;
    output += `**Version:** ${fm.version || 'N/A'}\n\n`;

    if (fm.description) {
      const shortDesc = fm.description.length > 150
        ? fm.description.slice(0, 150) + '...'
        : fm.description;
      output += `${shortDesc}\n\n`;
    }

    // Show key colour tokens only
    if (fm.tokens?.colours) {
      let colors;
      if (Array.isArray(fm.tokens.colours)) {
        colors = fm.tokens.colours.slice(0, 5).join(', ');
        if (fm.tokens.colours.length > 5) colors += '...';
      } else if (typeof fm.tokens.colours === 'object') {
        const colorNames = [];
        for (const items of Object.values(fm.tokens.colours)) {
          if (Array.isArray(items)) {
            for (const item of items) {
              if (typeof item === 'object') {
                colorNames.push(...Object.keys(item));
              }
            }
          }
        }
        colors = colorNames.slice(0, 5).join(', ');
        if (colorNames.length > 5) colors += '...';
      }
      if (colors) {
        output += `**Colors:** ${colors}\n\n`;
      }
    }

    output += `**File:** \`${result.relativePath}\`\n\n`;
    output += `---\n\n`;
  }

  return output;
}

/**
 * Format list of all components/foundations
 * @param {Object} listData - Object with components and foundations arrays
 * @param {string} type - Type filter ('component', 'foundation', or 'all')
 * @returns {string} Formatted markdown output
 */
export function formatList(listData, type) {
  let output = '';

  if (type === 'component' || type === 'all') {
    const totalComponents =
      listData.components.atoms.length +
      listData.components.molecules.length +
      listData.components.organisms.length;

    output += `## Available Components (${totalComponents} total)\n\n`;

    if (listData.components.atoms.length > 0) {
      output += `### Atoms (${listData.components.atoms.length})\n`;
      output += formatItemList(listData.components.atoms);
      output += `\n\n`;
    }

    if (listData.components.molecules.length > 0) {
      output += `### Molecules (${listData.components.molecules.length})\n`;
      output += formatItemList(listData.components.molecules);
      output += `\n\n`;
    }

    if (listData.components.organisms.length > 0) {
      output += `### Organisms (${listData.components.organisms.length})\n`;
      output += formatItemList(listData.components.organisms);
      output += `\n\n`;
    }
  }

  if (type === 'foundation' || type === 'all') {
    output += `## Available Foundations (${listData.foundations.length} total)\n`;
    output += formatItemList(listData.foundations);
    output += `\n`;
  }

  return output;
}

/**
 * Format no results message
 * @param {string} query - Original query
 * @returns {string} Formatted markdown output
 */
export function formatNoResults(query) {
  return `## No Results Found for "${query}"\n\n` +
    `**Suggestions:**\n` +
    `- Try common component names: button, modal, input-field, accordion\n` +
    `- Try foundation names: color, spacing, typography, elevation\n` +
    `- Use \`--type=component\` or \`--type=foundation\` to narrow search\n` +
    `- List all available: \`/gds-query --list\`\n`;
}

/**
 * Format usage help
 * @returns {string} Formatted help text
 */
export function formatUsageHelp() {
  return `## GDS Query Tool

**Usage:**
  \`/gds-query <name> [options]\`

**Examples:**
  \`/gds-query button\`
  \`/gds-query spacing --type=foundation\`
  \`/gds-query --list\`
  \`/gds-query --list=components\`
  \`/gds-query modal --category=atoms\`

**Options:**
  \`--type=<type>\`         Filter by type (component, foundation)
  \`--category=<cat>\`      Filter components by category (atoms, molecules, organisms)
  \`--limit=<n>\`           Max results to return (default: 5)
  \`--list\`                List all available components and foundations
  \`--list=<type>\`         List specific type (components, foundations)
`;
}

// Helper functions

/**
 * Get status emoji
 * @param {string} status - Component status
 * @returns {string} Status emoji
 */
function getStatusEmoji(status) {
  const emojis = {
    stable: '✓',
    beta: '⚠',
    draft: '○',
    deprecated: '✗'
  };
  return emojis[status] || '?';
}

/**
 * Format category name
 * @param {string} category - Category slug
 * @returns {string} Formatted category name
 */
function formatCategory(category) {
  if (!category) return 'Unknown';

  const categoryMap = {
    atoms: 'Component - Atoms',
    molecules: 'Component - Molecules',
    organisms: 'Component - Organisms',
    foundations: 'Foundation',
    patterns: 'Pattern'
  };

  return categoryMap[category] || capitalize(category);
}

/**
 * Capitalize first letter
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

/**
 * Format text as bullet list
 * @param {string} text - Text to format
 * @returns {string} Bullet list formatted text
 */
function formatBulletList(text) {
  if (!text) return '';

  const lines = text.split('\n').filter(l => l.trim());
  return lines
    .map(line => line.trim().startsWith('-') ? line : `- ${line}`)
    .join('\n');
}

/**
 * Format array as comma-separated list (5 items per line)
 * @param {Array} items - Items to format
 * @returns {string} Formatted list
 */
function formatItemList(items) {
  const maxPerLine = 5;
  const lines = [];

  for (let i = 0; i < items.length; i += maxPerLine) {
    const chunk = items.slice(i, i + maxPerLine);
    lines.push(chunk.join(', '));
  }

  return lines.map(line => `- ${line}`).join('\n');
}
