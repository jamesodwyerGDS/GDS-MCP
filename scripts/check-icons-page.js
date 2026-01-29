#!/usr/bin/env node
import axios from 'axios';

const token = process.env.FIGMA_TOKEN;
const fileKey = '1qUdtODFZbzC4z10naA2Zw';
const iconsPageId = '3879:71767'; // From the previous check

async function checkIconsPage() {
  try {
    const response = await axios.get(`https://api.figma.com/v1/files/${fileKey}/nodes`, {
      headers: { 'X-Figma-Token': token },
      params: { ids: iconsPageId, depth: 2 }
    });

    const pageData = response.data.nodes[iconsPageId];
    if (!pageData) {
      console.log('Page not found');
      return;
    }

    console.log('Page name:', pageData.document.name);
    console.log('\nSections in Icons page:');

    if (pageData.document.children) {
      pageData.document.children.forEach(child => {
        console.log(`\n- ${child.name} (${child.id}) [${child.type}]`);
        if (child.children && child.children.length > 0) {
          console.log(`  Contains ${child.children.length} child nodes`);
        }
      });
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

checkIconsPage();
