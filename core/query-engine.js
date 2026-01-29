/**
 * GDS Query Engine
 *
 * Provides fast, intelligent querying of GDS documentation.
 * Searches GDSM directory for components and foundations,
 * parses YAML frontmatter, and ranks results by relevance.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GDSM_DIR = path.join(__dirname, '../GDSM');

/**
 * Query GDS documentation
 * @param {string} query - Search term
 * @param {Object} options - Query options
 * @param {string} options.type - 'component', 'foundation', or 'all'
 * @param {string} options.category - 'atoms', 'molecules', 'organisms' (for components)
 * @param {number} options.limit - Maximum results to return
 * @returns {Promise<Array>} Matching results with metadata
 */
export async function queryGds(query, options = {}) {
  const {
    type = 'all',
    category = null,
    limit = 5
  } = options;

  if (!query || query.trim() === '') {
    return [];
  }

  // Build search paths
  const searchPaths = buildSearchPaths(type, category);

  // Execute parallel search
  const results = await Promise.all(
    searchPaths.map(p => searchDirectory(p, query))
  );

  // Flatten, rank, and limit
  const allResults = results.flat();
  const ranked = rankResults(allResults, query);

  return ranked.slice(0, limit);
}

/**
 * Build search paths based on type and category
 * @param {string} type - 'component', 'foundation', or 'all'
 * @param {string} category - Component category filter
 * @returns {Array<string>} Array of directory paths to search
 */
function buildSearchPaths(type, category) {
  const paths = [];

  if (type === 'component' || type === 'all') {
    if (category) {
      paths.push(path.join(GDSM_DIR, 'components', category));
    } else {
      paths.push(
        path.join(GDSM_DIR, 'components', 'atoms'),
        path.join(GDSM_DIR, 'components', 'molecules'),
        path.join(GDSM_DIR, 'components', 'organisms')
      );
    }
  }

  if (type === 'foundation' || type === 'all') {
    paths.push(path.join(GDSM_DIR, 'foundations'));
  }

  return paths;
}

/**
 * Search a directory for matching files
 * @param {string} dirPath - Directory to search
 * @param {string} query - Search term
 * @returns {Promise<Array>} Array of matching file results
 */
async function searchDirectory(dirPath, query) {
  try {
    const files = await fs.readdir(dirPath);
    const mdFiles = files.filter(f => f.endsWith('.md'));

    const results = await Promise.all(
      mdFiles.map(f => analyzeFile(path.join(dirPath, f), query))
    );

    return results.filter(r => r !== null);
  } catch (error) {
    // Directory doesn't exist or can't be read
    return [];
  }
}

/**
 * Analyze a file for query match
 * @param {string} filePath - Path to file
 * @param {string} query - Search term
 * @returns {Promise<Object|null>} File analysis result or null if no match
 */
async function analyzeFile(filePath, query) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const { data: frontmatter, content: markdown } = matter(content);

    const normalizedQuery = query.toLowerCase().trim();
    const filename = path.basename(filePath, '.md');
    const name = frontmatter.name || filename;

    // Calculate match score
    let score = 0;
    let matchType = '';

    // Exact name match
    if (name.toLowerCase() === normalizedQuery) {
      score = 1.0;
      matchType = 'exact-name';
    }
    // Exact filename match
    else if (filename.toLowerCase() === normalizedQuery.replace(/\s+/g, '-')) {
      score = 0.9;
      matchType = 'exact-filename';
    }
    // Tag match
    else if (frontmatter.tags?.some(t =>
      t.toLowerCase().includes(normalizedQuery) ||
      normalizedQuery.includes(t.toLowerCase())
    )) {
      score = 0.7;
      matchType = 'tag-match';
    }
    // Keyword match
    else if (frontmatter.keywords?.some(k =>
      k.toLowerCase().includes(normalizedQuery) ||
      normalizedQuery.includes(k.toLowerCase())
    )) {
      score = 0.7;
      matchType = 'keyword-match';
    }
    // Partial name match
    else if (name.toLowerCase().includes(normalizedQuery) ||
             normalizedQuery.includes(name.toLowerCase())) {
      score = 0.5;
      matchType = 'partial-name';
    }
    // Description match
    else if (frontmatter.description?.toLowerCase().includes(normalizedQuery)) {
      score = 0.3;
      matchType = 'description-match';
    }

    // No match
    if (score === 0) return null;

    // Extract "when to use" and "when not to use" sections from content
    const whenToUse = extractSection(markdown, /### When to Use/i, /###/);
    const whenNotToUse = extractSection(markdown, /### When Not to Use/i, /###/);

    return {
      name,
      filePath,
      relativePath: path.relative(GDSM_DIR, filePath),
      score,
      matchType,
      frontmatter,
      whenToUse,
      whenNotToUse
    };
  } catch (error) {
    console.error(`Error analyzing ${filePath}:`, error.message);
    return null;
  }
}

/**
 * Rank results by score and status
 * @param {Array} results - Array of search results
 * @param {string} query - Original query (unused but kept for consistency)
 * @returns {Array} Sorted results
 */
function rankResults(results, query) {
  return results.sort((a, b) => {
    // Primary sort by score (higher is better)
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    // Secondary sort by status (stable > beta > draft > deprecated)
    const statusOrder = { stable: 0, beta: 1, draft: 2, deprecated: 3 };
    const aStatus = statusOrder[a.frontmatter.status] ?? 999;
    const bStatus = statusOrder[b.frontmatter.status] ?? 999;

    if (aStatus !== bStatus) {
      return aStatus - bStatus;
    }

    // Tertiary sort by alphabetical name
    return a.name.localeCompare(b.name);
  });
}

/**
 * Extract a section from markdown content
 * @param {string} content - Markdown content
 * @param {RegExp} startRegex - Pattern to match section start
 * @param {RegExp} endRegex - Pattern to match section end
 * @returns {string|null} Extracted section or null if not found
 */
function extractSection(content, startRegex, endRegex) {
  const startMatch = content.match(startRegex);
  if (!startMatch) return null;

  const startIndex = startMatch.index + startMatch[0].length;
  const remainingContent = content.slice(startIndex);

  const endMatch = remainingContent.match(endRegex);
  const endIndex = endMatch ? endMatch.index : remainingContent.length;

  return remainingContent.slice(0, endIndex).trim();
}

/**
 * List all available components and foundations
 * @param {string} type - 'component', 'foundation', or 'all'
 * @returns {Promise<Object>} Object with components and foundations arrays
 */
export async function listAll(type = 'all') {
  const result = {
    components: { atoms: [], molecules: [], organisms: [] },
    foundations: []
  };

  if (type === 'component' || type === 'all') {
    // List components by category
    for (const category of ['atoms', 'molecules', 'organisms']) {
      const dirPath = path.join(GDSM_DIR, 'components', category);
      try {
        const files = await fs.readdir(dirPath);
        result.components[category] = files
          .filter(f => f.endsWith('.md'))
          .map(f => f.replace('.md', ''))
          .filter(f => !f.startsWith('deprecated'))
          .sort();
      } catch {
        // Directory doesn't exist
      }
    }
  }

  if (type === 'foundation' || type === 'all') {
    // List foundations
    const dirPath = path.join(GDSM_DIR, 'foundations');
    try {
      const files = await fs.readdir(dirPath);
      result.foundations = files
        .filter(f => f.endsWith('.md'))
        .map(f => f.replace('.md', ''))
        .sort();
    } catch {
      // Directory doesn't exist
    }
  }

  return result;
}

/**
 * Format tokens for display
 * @param {Object} tokens - Token object from frontmatter
 * @returns {string} Formatted token string
 */
export function formatTokens(tokens) {
  if (!tokens) return 'None defined';

  const parts = [];

  // Format colours
  if (tokens.colours) {
    let colorList;
    if (Array.isArray(tokens.colours)) {
      colorList = tokens.colours.slice(0, 10).join(', ');
      if (tokens.colours.length > 10) colorList += '...';
    } else if (typeof tokens.colours === 'object') {
      // Handle nested structure (foundations)
      const colorNames = [];
      for (const [category, items] of Object.entries(tokens.colours)) {
        if (Array.isArray(items)) {
          for (const item of items) {
            if (typeof item === 'object') {
              colorNames.push(...Object.keys(item));
            } else {
              colorNames.push(item);
            }
          }
        }
      }
      colorList = colorNames.slice(0, 10).join(', ');
      if (colorNames.length > 10) colorList += '...';
    } else {
      colorList = String(tokens.colours);
    }
    parts.push(`**Colors:** ${colorList}`);
  }

  // Format spacing
  if (tokens.spacing) {
    const spacingParts = [];
    if (typeof tokens.spacing === 'object') {
      // Handle scale array structure
      if (tokens.spacing.scale && Array.isArray(tokens.spacing.scale)) {
        for (const item of tokens.spacing.scale.slice(0, 5)) {
          if (typeof item === 'object') {
            for (const [key, value] of Object.entries(item)) {
              spacingParts.push(`${key} (${value})`);
            }
          }
        }
      } else {
        // Handle flat object structure
        for (const [key, value] of Object.entries(tokens.spacing)) {
          if (key !== 'scale' && key !== 'baseline') {
            spacingParts.push(`${key} (${value})`);
          }
        }
      }
    }
    if (spacingParts.length > 0) {
      parts.push(`**Spacing:** ${spacingParts.slice(0, 5).join(', ')}`);
    }
  }

  // Format typography
  if (tokens.typography) {
    const typoParts = [];
    if (typeof tokens.typography === 'object') {
      for (const [key, value] of Object.entries(tokens.typography)) {
        if (typeof value === 'string') {
          typoParts.push(`${key} (${value})`);
        } else if (Array.isArray(value)) {
          typoParts.push(`${key} (${value.join(', ')})`);
        }
      }
    }
    if (typoParts.length > 0) {
      parts.push(`**Typography:** ${typoParts.slice(0, 3).join(', ')}`);
    }
  }

  // Format elevation
  if (tokens.elevation) {
    if (Array.isArray(tokens.elevation)) {
      const elevationList = tokens.elevation.slice(0, 3).map(e => {
        if (typeof e === 'object') {
          return Object.keys(e)[0];
        }
        return e;
      }).join(', ');
      parts.push(`**Elevation:** ${elevationList}`);
    } else {
      parts.push(`**Elevation:** ${tokens.elevation}`);
    }
  }

  // Format border radius
  if (tokens.borderRadius) {
    parts.push(`**Border Radius:** ${tokens.borderRadius}`);
  }

  return parts.length > 0 ? parts.join('\n- ') : 'None defined';
}
