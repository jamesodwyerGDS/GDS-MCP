#!/usr/bin/env node
/**
 * Convert icon catalog JSON to CSV
 *
 * Usage:
 *   node scripts/catalog-to-csv.js icons-output/icon-catalog.json icons-output/icons.csv
 */

import fs from 'fs/promises';
import path from 'path';

function escapeCSV(value) {
  if (value === null || value === undefined) {
    return '';
  }

  const str = String(value);

  // If contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

async function convertToCSV(inputPath, outputPath) {
  console.log('📥 Reading catalog...');
  const catalogData = await fs.readFile(inputPath, 'utf8');
  const catalog = JSON.parse(catalogData);

  console.log(`Found ${catalog.icons.length} icons`);

  // CSV headers
  const headers = [
    'Icon Name',
    'Current Figma Naming',
    'Current StoryBook Naming',
    'Proposed Naming',
    'Category',
    'Badges',
    'From App',
    'Missing in SB or Fig',
    'Width',
    'Height',
    'SVG Path'
  ];

  const rows = [headers];

  // Convert each icon to CSV row
  for (const icon of catalog.icons) {
    const row = [
      escapeCSV(icon.iconName),
      escapeCSV(icon.figmaNaming),
      escapeCSV(icon.storyBookNaming),
      escapeCSV(icon.proposedNaming),
      escapeCSV(icon.category),
      escapeCSV(icon.badges ? icon.badges.join(', ') : ''),
      escapeCSV(icon.fromApp ? 'Yes' : 'No'),
      escapeCSV(icon.missing ? 'Yes' : 'No'),
      escapeCSV(icon.size?.width || 24),
      escapeCSV(icon.size?.height || 24),
      escapeCSV(icon.svgPath)
    ];

    rows.push(row);
  }

  // Write CSV
  const csvContent = rows.map(row => row.join(',')).join('\n');
  await fs.writeFile(outputPath, csvContent, 'utf8');

  console.log(`✅ CSV saved to ${outputPath}`);
  console.log(`   ${catalog.icons.length} icons exported`);
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 1) {
  console.error('Usage: node catalog-to-csv.js <input-json> [output-csv]');
  console.error('Example: node catalog-to-csv.js icons-output/icon-catalog.json icons-output/icons.csv');
  process.exit(1);
}

const inputPath = args[0];
const outputPath = args[1] || inputPath.replace('.json', '.csv');

convertToCSV(inputPath, outputPath).catch(error => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
