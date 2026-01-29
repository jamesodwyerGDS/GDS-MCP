# GDS-MCP

MCP-powered documentation workflow for the Global Design System. Generate structured markdown documentation from Figma designs, optimised for LLM retrieval.

## Quick Start (Remote - No Installation)

Add these MCP servers to your AI coding tool:

**Claude Code:**
```bash
claude mcp add --transport http figma https://mcp.figma.com/mcp
claude mcp add --transport http gds-docs https://gitmcp.io/jamesodwyerGDS/GDS-MCP
```

**Cursor / VS Code:** Add to your MCP settings:
```json
{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    },
    "gds-docs": {
      "url": "https://gitmcp.io/jamesodwyerGDS/GDS-MCP"
    }
  }
}
```

That's it! You now have access to:
- **figma** - Read designs directly from Figma
- **gds-docs** - Access GDS documentation and patterns

## What You Can Do

### Generate Documentation from Figma

Use the `/figma-doc` skill in Claude Code:
```
/figma-doc https://figma.com/design/ABC123/File?node-id=1:234
```

This extracts component data from Figma and generates structured markdown documentation.

### Access Design System Docs

Ask your AI assistant about GDS components, patterns, and foundations. The MCP server provides context from the documentation.

## Documentation Structure

```
/docs
  /components
    /atoms          # Buttons, inputs, icons
    /molecules      # Search bars, cards, form groups
    /organisms      # Headers, footers, navigation
  /foundations      # Colours, typography, spacing tokens
  /patterns         # Common UI patterns
```

## Local Development (Optional)

For contributors or advanced usage:

```bash
# Clone the repo
git clone https://github.com/jamesodwyerGDS/GDS-MCP.git
cd GDS-MCP
npm install

# Set your Figma token
export FIGMA_TOKEN=your_token_here

# Generate docs for a component
npm run docs:generate -- --url="https://figma.com/file/..."

# Or use file key and node ID directly
npm run docs:generate -- --file=ABC123 --node=1:234

# Validate documentation
npm run docs:validate

# Analyze documentation coverage
npm run analyze
```

**Documentation:** See `/scripts/README.md` for comprehensive script documentation with examples and troubleshooting.

### Local MCP Server

The repo includes a custom MCP server with optimised tools. To use it locally, copy the configuration from `.config/mcp/mcp-config.json` to your AI tool's MCP settings.

**Setup:** See `.config/mcp/README.md` for detailed installation instructions and troubleshooting.

Example configuration:
```json
{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    },
    "gds-docs": {
      "command": "node",
      "args": ["./mcp-server/index.js"],
      "cwd": "/path/to/GDS-MCP"
    }
  }
}
```

## Output Format

Generated documentation includes:
- Component overview and usage guidelines
- Variants and states
- Design tokens (colours, spacing, typography)
- Accessibility requirements
- Tailwind utility mappings
- CSS custom properties
- Figma variable references

**No framework-specific code** - documentation only, suitable for any implementation.

## For Designers

### Local Querying with Claude Desktop (Simplest Setup)

**Best for:** Individual designers who want to query GDS docs through Claude

**Prerequisites:**
- Claude Desktop app ([download here](https://claude.ai/download))
- Node.js installed ([download here](https://nodejs.org/))

**Setup (5 minutes):**

1. **Extract the ZIP file**

   Extract the GDS-MCP ZIP file you received to a location on your computer (e.g., your Documents or Desktop folder).

2. **Install dependencies**

   Open Terminal (Mac/Linux) or Command Prompt (Windows), navigate to the extracted folder, and run:
   ```bash
   cd /path/to/GDS-MCP
   npm install
   ```

3. **Configure Claude Desktop**

   **Mac:**
   - Open Claude Desktop
   - Go to: Claude → Settings → Developer → Edit Config

   **Windows:**
   - Open Claude Desktop
   - Go to: File → Settings → Developer → Edit Config

   Add this configuration (replace `/path/to/GDS-MCP` with your actual path):

   ```json
   {
     "mcpServers": {
       "gds-docs": {
         "command": "node",
         "args": ["/path/to/GDS-MCP/mcp-server/index.js"],
         "cwd": "/path/to/GDS-MCP"
       }
     }
   }
   ```

   **Example paths:**
   - Mac: `/Users/yourname/Documents/GDS-MCP`
   - Windows: `C:\\Users\\yourname\\Documents\\GDS-MCP`

   **Finding your path:**
   - Mac/Linux: Open Terminal in the GDS-MCP folder and run `pwd`
   - Windows: Open the GDS-MCP folder, click the address bar, copy the path

4. **Restart Claude Desktop**

**How to Use:**

Once configured, you can ask Claude questions about GDS components:

- "Show me the button component documentation"
- "What spacing tokens are available?"
- "How do I use the alert component?"
- "What colors are in the design system?"
- "Show me all atom components"

Claude will read directly from your local documentation files and provide answers with design tokens, usage guidelines, and Tailwind mappings.

**Troubleshooting:**
- **Components not showing up?** Double-check the paths in your config are correct (use absolute paths, not relative)
- **Config not working?** Make sure you restarted Claude Desktop after saving the config
- **"Command not found" error?** Verify Node.js is installed by running `node --version` in Terminal/Command Prompt
- **Still having issues?** See `.config/mcp/README.md` in the folder for detailed troubleshooting

---

### Web Assistant (Recommended for Teams)

**Best for:** 80+ designers, public access, no installation

A web interface powered by OpenAI that provides chat + component browsing:

```bash
cd web-assistant
npm install
npm run upload-docs      # Upload docs to OpenAI
npm run setup-assistant  # Create AI assistant
npm run frontend:install # Install frontend
npm run dev             # Start development server
```

**Features:**
- 🤖 AI-powered chat with GPT-4
- 📚 Component browser sidebar
- 📝 Source citations from docs
- 🌐 Deploy to Vercel (FREE)
- 💰 ~$10-30/month for unlimited users

**Quick Deploy:**
1. Get OpenAI API key
2. Run setup scripts (5 min)
3. Deploy to Vercel (FREE)
4. Share URL with team

[📖 Full Documentation](web-assistant/README.md)

---

### Slack Bot

**Best for:** Slack-based teams, on-premise

A Slack bot that lets designers query GDS using natural language:

```bash
npm run bot:install
cp slack-bot/.env.example slack-bot/.env
npm run bot:start
```

**Features:**
- 💬 Natural language in Slack
- 📁 Local file access (no MCP needed)
- 🌐 Optional HTTP MCP support
- 🆓 Free to host (Render, Railway, etc.)

[📖 Full Documentation](slack-bot/README.md)

## Slack Notifications

Get notified when documentation is generated. Set your webhook URL:

```bash
export SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

Or pass it directly:
```javascript
const generator = new DocumentationGenerator(figmaToken, {
  slackWebhookUrl: 'https://hooks.slack.com/services/...'
});
```

Notifications are sent for:
- Single component documentation generated
- Batch generation complete (with success/failure summary)
- Errors during generation

## Requirements

- AI coding tool with MCP support (Claude Code, Cursor, Windsurf, VS Code)
- Figma account (for accessing designs)
- Slack webhook URL (optional, for notifications)

## Links

- [Figma MCP Documentation](https://developers.figma.com/docs/figma-mcp-server/)
- [MCP Protocol](https://modelcontextprotocol.io/)
- [GitMCP](https://gitmcp.io/)
