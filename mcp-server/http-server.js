#!/usr/bin/env node

/**
 * GDS MCP HTTP Server
 *
 * Run this centrally - designers connect via URL.
 *
 * Usage:
 *   node mcp-server/http-server.js
 *
 * Designers add to Claude Desktop config:
 *   { "mcpServers": { "gds": { "url": "http://your-server:3456/mcp" } } }
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import cors from 'cors';

import { getComponentDocs } from './tools/get-component.js';
import { getDesignToken } from './tools/get-token.js';
import { searchGds } from './tools/search.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('mcp-server')); // Serve test.html

const PORT = process.env.PORT || 3456;

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'GDS MCP Server',
    tools: ['search_gds', 'get_component_docs', 'get_design_token'],
    testInterface: 'http://localhost:3456/test.html'
  });
});

// REST API endpoints for browser testing
app.post('/api/search_gds', async (req, res) => {
  try {
    const { query, audience = 'all', limit = 5 } = req.body;
    const result = await searchGds(query, audience, limit);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/get_component_docs', async (req, res) => {
  try {
    const { componentName, state = null } = req.body;
    const result = await getComponentDocs(componentName, state);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/get_design_token', async (req, res) => {
  try {
    const { tokenName, tokenType = 'all' } = req.body;
    const result = await getDesignToken(tokenName, tokenType);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MCP endpoint
app.get('/mcp', async (req, res) => {
  const transport = new SSEServerTransport('/mcp', res);

  const server = new Server(
    {
      name: 'gds-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'get_component_docs',
          description: 'Get component documentation with per-state styling. Returns border, background, text, icon colors with token names for each state.',
          inputSchema: {
            type: 'object',
            properties: {
              componentName: {
                type: 'string',
                description: 'Component name (e.g., "button", "input-field", "modal")'
              },
              state: {
                type: 'string',
                description: 'Optional state filter (e.g., "default", "hover", "error", "disabled"). Omit for all states.'
              }
            },
            required: ['componentName']
          }
        },
        {
          name: 'get_design_token',
          description: 'Get GDS design token value (color, spacing, typography)',
          inputSchema: {
            type: 'object',
            properties: {
              tokenName: {
                type: 'string',
                description: 'Token name (e.g., "Neptune", "auditorium", "fiji")'
              },
              tokenType: {
                type: 'string',
                enum: ['color', 'spacing', 'typography', 'all'],
                description: 'Type of token to look up'
              }
            },
            required: ['tokenName']
          }
        },
        {
          name: 'search_gds',
          description: 'Smart search across GDS documentation. Searches component names, descriptions, and content.',
          inputSchema: {
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'Search query (e.g., "button variants", "form validation", "spacing scale")'
              },
              audience: {
                type: 'string',
                enum: ['all', 'design', 'engineer'],
                description: 'Filter results by audience'
              },
              limit: {
                type: 'number',
                description: 'Maximum number of results (default: 5)'
              }
            },
            required: ['query']
          }
        }
      ]
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case 'get_component_docs':
          return await getComponentDocs(args.componentName, args.state || null);

        case 'get_design_token':
          return await getDesignToken(args.tokenName, args.tokenType || 'all');

        case 'search_gds':
          return await searchGds(args.query, args.audience || 'all', args.limit || 5);

        default:
          return {
            content: [{ type: 'text', text: `Unknown tool: ${name}` }],
            isError: true
          };
      }
    } catch (error) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true
      };
    }
  });

  await server.connect(transport);
});

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║           GDS MCP Server Running                      ║
╠═══════════════════════════════════════════════════════╣
║                                                       ║
║  URL: http://localhost:${PORT}/mcp                      ║
║                                                       ║
║  Share with designers:                                ║
║                                                       ║
║  Claude Desktop config:                               ║
║  {                                                    ║
║    "mcpServers": {                                    ║
║      "gds": { "url": "http://YOUR_IP:${PORT}/mcp" }     ║
║    }                                                  ║
║  }                                                    ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});
