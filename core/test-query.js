#!/usr/bin/env node

/**
 * Test script for GDS Query Engine
 *
 * Usage: node core/test-query.js
 */

import { queryGds, listAll } from './query-engine.js';
import {
  formatSingleResult,
  formatMultipleResults,
  formatList,
  formatNoResults
} from './query-formatter.js';

async function runTests() {
  console.log('🔍 Testing GDS Query Engine\n');
  console.log('='.repeat(60));

  // Test 1: Query a single component
  console.log('\n📝 Test 1: Query "button"\n');
  const buttonResults = await queryGds('button', { limit: 5 });
  if (buttonResults.length === 1) {
    console.log(formatSingleResult(buttonResults[0]));
  } else if (buttonResults.length > 1) {
    console.log(formatMultipleResults(buttonResults, 'button'));
  } else {
    console.log(formatNoResults('button'));
  }

  // Test 2: Query a foundation
  console.log('\n' + '='.repeat(60));
  console.log('\n📝 Test 2: Query "color" foundation\n');
  const colorResults = await queryGds('color', { type: 'foundation', limit: 3 });
  if (colorResults.length === 1) {
    console.log(formatSingleResult(colorResults[0]));
  } else if (colorResults.length > 1) {
    console.log(formatMultipleResults(colorResults, 'color'));
  } else {
    console.log(formatNoResults('color'));
  }

  // Test 3: List all components
  console.log('\n' + '='.repeat(60));
  console.log('\n📝 Test 3: List all components\n');
  const listData = await listAll('component');
  console.log(formatList(listData, 'component'));

  // Test 4: Search with no results
  console.log('\n' + '='.repeat(60));
  console.log('\n📝 Test 4: Query "nonexistent"\n');
  const noResults = await queryGds('nonexistent', { limit: 5 });
  console.log(formatNoResults('nonexistent'));

  console.log('\n' + '='.repeat(60));
  console.log('\n✅ All tests complete!\n');
}

runTests().catch(error => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
