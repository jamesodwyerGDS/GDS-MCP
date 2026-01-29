#!/usr/bin/env node
import axios from 'axios';

const token = process.env.FIGMA_TOKEN;
const fileKey = '1qUdtODFZbzC4z10naA2Zw';

async function checkFile() {
  try {
    const response = await axios.get(`https://api.figma.com/v1/files/${fileKey}`, {
      headers: { 'X-Figma-Token': token },
      params: { depth: 1 }
    });

    console.log('File name:', response.data.name);
    console.log('\nTop-level nodes:');

    if (response.data.document && response.data.document.children) {
      for (const page of response.data.document.children) {
        console.log(`\nPage: ${page.name} (${page.id})`);
        if (page.children) {
          page.children.forEach(child => {
            console.log(`  - ${child.name} (${child.id}) [${child.type}]`);
          });
        }
      }
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

checkFile();
