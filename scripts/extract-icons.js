#!/usr/bin/env node
/**
 * Icon Extraction Script
 *
 * Extracts all icons from a Figma file organized by categories, exports as SVG,
 * and generates a comprehensive icon catalog with metadata.
 *
 * Usage:
 *   node scripts/extract-icons.js --file=ABC123 --node=47744:177
 *   node scripts/extract-icons.js --url="https://figma.com/design/..."
 */

import { FigmaClient } from '../core/figma-client.js';
import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';

const FIGMA_TOKEN = process.env.FIGMA_TOKEN;

if (!FIGMA_TOKEN) {
  console.error('❌ Error: FIGMA_TOKEN environment variable not set');
  process.exit(1);
}

class IconExtractor {
  constructor(client) {
    this.client = client;
    this.icons = [];
    this.categories = {};
  }

  /**
   * Extract all icons from a section node
   */
  async extractIcons(fileKey, sectionNodeId) {
    console.log('📥 Fetching file structure...');

    // Get the full file structure using the nodes endpoint
    const fileData = await this.client.makeRequest({
      method: 'GET',
      url: `${this.client.baseUrl}/files/${fileKey}/nodes`,
      params: { ids: sectionNodeId, depth: 10 }
    });

    const sectionNode = fileData.nodes?.[sectionNodeId]?.document;

    if (!sectionNode) {
      console.error('Available nodes:', Object.keys(fileData.nodes || {}));
      throw new Error(`Node ${sectionNodeId} not found in file`);
    }

    console.log(`📂 Processing section: "${sectionNode.name}"`);

    // Walk the tree to find all icons
    this.walkNode(sectionNode, null);

    console.log(`\n✅ Found ${this.icons.length} icons across ${Object.keys(this.categories).length} categories`);

    return {
      icons: this.icons,
      categories: this.categories
    };
  }

  /**
   * Recursively walk the node tree to find icons and organize by category
   */
  walkNode(node, currentCategory, parentNode = null) {
    // Detect category frames (top-level frames with meaningful names)
    if (node.type === 'FRAME' && node.children && !node.name.startsWith('Frame ')) {
      // Check if this is a category-level frame (has meaningful name)
      const isCategory = this.isCategoryFrame(node);

      if (isCategory) {
        currentCategory = {
          name: node.name,
          id: node.id,
          icons: []
        };
        this.categories[node.id] = currentCategory;
        console.log(`  📁 Category: ${node.name}`);
      }
    }

    // Detect icon entry frames (contain an icon + text labels)
    if (node.type === 'FRAME' && node.children && this.isIconEntryFrame(node)) {
      const icon = this.extractIconFromEntry(node, currentCategory);
      if (icon) {
        this.icons.push(icon);

        if (currentCategory) {
          currentCategory.icons.push(icon);
        }
      }
    }

    // Recurse into children
    if (node.children) {
      for (const child of node.children) {
        this.walkNode(child, currentCategory, node);
      }
    }
  }

  /**
   * Determine if a frame is a category container
   */
  isCategoryFrame(node) {
    // Category frames:
    // - Are direct children of the section
    // - Have meaningful names (not "Frame 123456")
    // - Contain multiple icon entries
    return (
      node.type === 'FRAME' &&
      !node.name.startsWith('Frame ') &&
      node.children &&
      node.children.length > 0
    );
  }

  /**
   * Determine if a frame is an icon entry (icon + text labels)
   */
  isIconEntryFrame(node) {
    if (!node.children || node.children.length === 0) {
      return false;
    }

    // Icon entry frames contain:
    // - An icon symbol/component/instance
    // - A frame with text labels
    const hasIcon = node.children.some(child =>
      (child.type === 'COMPONENT' || child.type === 'INSTANCE' || child.type === 'SYMBOL') &&
      !child.name.includes('Badge') &&
      !child.name.startsWith('🟢')
    );

    const hasTextFrame = node.children.some(child =>
      child.type === 'FRAME' && child.children &&
      child.children.some(grandchild => grandchild.type === 'TEXT')
    );

    return hasIcon && hasTextFrame;
  }

  /**
   * Extract icon and its naming metadata from an entry frame
   */
  extractIconFromEntry(entryFrame, category) {
    // Find the icon node (symbol/component/instance)
    const iconNode = entryFrame.children.find(child =>
      (child.type === 'COMPONENT' || child.type === 'INSTANCE' || child.type === 'SYMBOL') &&
      !child.name.includes('Badge') &&
      !child.name.startsWith('🟢')
    );

    if (!iconNode) {
      return null;
    }

    // Find the text frame
    const textFrame = entryFrame.children.find(child =>
      child.type === 'FRAME' && child.children &&
      child.children.some(grandchild => grandchild.type === 'TEXT')
    );

    // Extract all text labels and badges
    const textLabels = [];
    const badges = [];

    if (textFrame && textFrame.children) {
      for (const child of textFrame.children) {
        if (child.type === 'TEXT') {
          textLabels.push(child.name);
        } else if (child.type === 'INSTANCE' && (child.name.includes('Badge') || child.name.startsWith('🟢'))) {
          // Extract badge type from name
          const badgeMatch = child.name.match(/Badge\s*-?\s*(.+)/);
          badges.push(badgeMatch ? badgeMatch[1] : child.name);
        }
      }
    }

    // Map text labels to naming convention
    // Based on the key:
    // - Label 1: Current Figma Naming (gray)
    // - Label 2: Current StoryBook Naming (blue)
    // - Label 3: Proposed Naming (purple)
    const naming = {
      figmaNaming: textLabels[0] || null,
      storyBookNaming: textLabels[1] || null,
      proposedNaming: textLabels[2] || null
    };

    // Check for special badges
    const hasFromAppBadge = badges.some(b => b.includes('FROM APP'));
    const hasMissingBadge = badges.some(b => b.includes('MISSING'));

    return {
      id: iconNode.id,
      iconName: iconNode.name,
      figmaNaming: naming.figmaNaming,
      storyBookNaming: naming.storyBookNaming,
      proposedNaming: naming.proposedNaming,
      badges: badges.length > 0 ? badges : null,
      fromApp: hasFromAppBadge,
      missing: hasMissingBadge,
      category: category?.name || 'Uncategorized',
      categoryId: category?.id || null,
      size: {
        width: iconNode.absoluteBoundingBox?.width || 24,
        height: iconNode.absoluteBoundingBox?.height || 24
      },
      type: iconNode.type,
      figmaUrl: null // Will be populated during export
    };
  }

  /**
   * Export icons as SVG files
   */
  async exportIcons(fileKey, icons, outputDir) {
    console.log('\n📤 Exporting icons as SVG...');

    // Create output directory
    await fs.mkdir(outputDir, { recursive: true });

    // Batch export (Figma API allows up to ~50 node IDs per request)
    const batchSize = 50;
    const batches = [];

    for (let i = 0; i < icons.length; i += batchSize) {
      batches.push(icons.slice(i, i + batchSize));
    }

    let exportedCount = 0;

    for (const [batchIndex, batch] of batches.entries()) {
      console.log(`  Batch ${batchIndex + 1}/${batches.length} (${batch.length} icons)`);

      const nodeIds = batch.map(icon => icon.id);

      try {
        // Request SVG export URLs
        const exportData = await this.client.exportImages(fileKey, nodeIds, {
          format: 'svg',
          svgIncludeId: false,
          svgSimplifyStroke: true
        });

        // Download each SVG
        for (const icon of batch) {
          const svgUrl = exportData.images[icon.id];

          if (!svgUrl) {
            console.warn(`    ⚠️  No SVG URL for icon ${icon.id} (${icon.iconName || 'unnamed'})`);
            continue;
          }

          try {
            // Download SVG content
            const response = await axios.get(svgUrl);
            const svgContent = response.data;

            // Sanitize filename - use iconName or proposedNaming or figmaNaming
            const name = icon.iconName || icon.proposedNaming || icon.figmaNaming || `icon-${icon.id}`;
            const filename = this.sanitizeFilename(name);
            const categoryDir = path.join(outputDir, this.sanitizeFilename(icon.category));
            await fs.mkdir(categoryDir, { recursive: true });

            const filepath = path.join(categoryDir, `${filename}.svg`);
            await fs.writeFile(filepath, svgContent, 'utf8');

            icon.svgPath = filepath;
            icon.figmaUrl = svgUrl;
            exportedCount++;
          } catch (err) {
            console.warn(`    ⚠️  Error downloading SVG for ${icon.iconName}: ${err.message}`);
          }
        }

        // Rate limiting: small delay between batches
        if (batchIndex < batches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error(`    ❌ Error exporting batch: ${error.message}`);
      }
    }

    console.log(`✅ Exported ${exportedCount} icons to ${outputDir}`);
  }

  /**
   * Generate icon catalog JSON
   */
  async generateCatalog(icons, categories, outputPath) {
    console.log('\n📋 Generating icon catalog...');

    const catalog = {
      metadata: {
        generatedAt: new Date().toISOString(),
        totalIcons: icons.length,
        totalCategories: Object.keys(categories).length,
        namingKey: {
          figmaNaming: 'Current Figma Naming',
          storyBookNaming: 'Current StoryBook Naming',
          proposedNaming: 'Proposed Naming'
        }
      },
      categories: Object.values(categories).map(cat => ({
        id: cat.id,
        name: cat.name,
        iconCount: cat.icons.length
      })),
      icons: icons.map(icon => ({
        id: icon.id,
        iconName: icon.iconName,
        figmaNaming: icon.figmaNaming,
        storyBookNaming: icon.storyBookNaming,
        proposedNaming: icon.proposedNaming,
        badges: icon.badges,
        fromApp: icon.fromApp,
        missing: icon.missing,
        category: icon.category,
        size: icon.size,
        svgPath: icon.svgPath
      }))
    };

    await fs.writeFile(outputPath, JSON.stringify(catalog, null, 2), 'utf8');
    console.log(`✅ Catalog saved to ${outputPath}`);

    return catalog;
  }

  /**
   * Generate markdown documentation
   */
  async generateMarkdown(catalog, outputPath) {
    console.log('\n📝 Generating markdown documentation...');

    const lines = [
      '# Icon Library',
      '',
      `Generated: ${new Date(catalog.metadata.generatedAt).toLocaleString()}`,
      '',
      `Total Icons: ${catalog.metadata.totalIcons}`,
      '',
      '## Naming Convention Key',
      '',
      '- **Current Figma Naming**: Name in Figma design file',
      '- **Current StoryBook Naming**: Name in Storybook/codebase',
      '- **Proposed Naming**: Proposed standardized name',
      '',
      '## Categories',
      ''
    ];

    // Group icons by category
    const iconsByCategory = {};
    for (const icon of catalog.icons) {
      if (!iconsByCategory[icon.category]) {
        iconsByCategory[icon.category] = [];
      }
      iconsByCategory[icon.category].push(icon);
    }

    // Generate category sections
    for (const [categoryName, icons] of Object.entries(iconsByCategory)) {
      lines.push(`### ${categoryName} (${icons.length} icons)`);
      lines.push('');
      lines.push('| Icon | Current Figma Naming | Current StoryBook Naming | Proposed Naming | Badges | Size |');
      lines.push('|------|---------------------|-------------------------|----------------|--------|------|');

      for (const icon of icons) {
        const svgPath = icon.svgPath ? `![${icon.iconName}](${icon.svgPath})` : icon.iconName;
        const figmaNaming = icon.figmaNaming || '-';
        const storyBookNaming = icon.storyBookNaming || '-';
        const proposedNaming = icon.proposedNaming || '-';
        const badges = icon.badges ? icon.badges.join(', ') : '-';
        const size = `${icon.size.width}×${icon.size.height}`;

        lines.push(`| ${svgPath} | ${figmaNaming} | ${storyBookNaming} | ${proposedNaming} | ${badges} | ${size} |`);
      }

      lines.push('');
    }

    await fs.writeFile(outputPath, lines.join('\n'), 'utf8');
    console.log(`✅ Documentation saved to ${outputPath}`);
  }

  /**
   * Sanitize filename for filesystem
   */
  sanitizeFilename(name) {
    if (!name) {
      return 'unnamed';
    }
    return String(name)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();
  }
}

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    fileKey: null,
    nodeId: null,
    output: './icons'
  };

  for (const arg of args) {
    if (arg.startsWith('--url=')) {
      const url = arg.substring(6);
      const client = new FigmaClient(FIGMA_TOKEN);
      const parsed = client.parseUrl(url);
      options.fileKey = parsed.fileKey;
      options.nodeId = parsed.nodeId;
    } else if (arg.startsWith('--file=')) {
      options.fileKey = arg.substring(7);
    } else if (arg.startsWith('--node=')) {
      options.nodeId = arg.substring(7).replace('-', ':');
    } else if (arg.startsWith('--output=')) {
      options.output = arg.substring(9);
    }
  }

  if (!options.fileKey || !options.nodeId) {
    console.error('Usage: node extract-icons.js --url="https://figma.com/design/..." [--output=./icons]');
    console.error('   or: node extract-icons.js --file=ABC123 --node=1:234 [--output=./icons]');
    process.exit(1);
  }

  return options;
}

/**
 * Main execution
 */
async function main() {
  const options = parseArgs();

  console.log('🎨 Figma Icon Extractor');
  console.log('========================\n');
  console.log(`File: ${options.fileKey}`);
  console.log(`Node: ${options.nodeId}`);
  console.log(`Output: ${options.output}\n`);

  const client = new FigmaClient(FIGMA_TOKEN);
  const extractor = new IconExtractor(client);

  try {
    // Extract icon data from Figma
    const { icons, categories } = await extractor.extractIcons(options.fileKey, options.nodeId);

    // Export SVGs
    await extractor.exportIcons(options.fileKey, icons, path.join(options.output, 'svg'));

    // Generate catalog
    const catalog = await extractor.generateCatalog(
      icons,
      categories,
      path.join(options.output, 'icon-catalog.json')
    );

    // Generate markdown docs
    await extractor.generateMarkdown(
      catalog,
      path.join(options.output, 'ICONS.md')
    );

    console.log('\n✨ Icon extraction complete!');
    console.log(`\n📁 Output directory: ${options.output}`);
    console.log(`   - icon-catalog.json: Full catalog with metadata`);
    console.log(`   - ICONS.md: Markdown documentation`);
    console.log(`   - svg/: SVG files organized by category`);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.status, error.response.data);
    }
    process.exit(1);
  }
}

main();
