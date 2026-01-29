# PRD: Design System Documentation MCP Server

## **Product Overview**

An MCP server extension for the existing `gds-mcp` server that provides natural language search and retrieval of Global Design System (GDS) documentation stored as local markdown files with YAML frontmatter.

---

## **Problem Statement**

Design team members frequently need to reference design system specifications across multiple brand variants (GDSM, GDSE, GDSS, GDSW) and seven products. Currently:

- Documentation exists as markdown files with YAML frontmatter stored on Google Drive
- Finding specific information requires manual file browsing through Drive
- Designers interrupt each other with specification questions
- No programmatic way to query documentation
- Knowledge is siloed in individual files across Drive folders

---

## **Objectives**

### **Primary Goals**
1. Enable instant natural language queries of design documentation via Claude CLI/Desktop
2. Reduce time spent searching for specifications from minutes to seconds
3. Provide accurate, cited responses with file references
4. Support filtering by brand variant, component type, and status from YAML frontmatter

### **Success Metrics**
- 50+ queries per week within first month
- 80%+ user satisfaction with query results
- <1 second average response time (local files = fast)
- Reduction in Slack questions about specifications

### **Non-Goals**
- Editing or updating markdown files (read-only access)
- Real-time file watching (manual refresh acceptable for MVP)
- Supporting non-markdown formats
- Web interface (CLI/Desktop only)

---

## **User Personas**

### **Primary: Product Designers**
- Need quick access to component specifications
- Working in Figma, need to verify design decisions
- Prefer terminal/CLI workflows
- Already use Claude CLI for other tasks

### **Secondary: Design System Team**
- Need to answer team questions efficiently
- Want to understand which docs are most referenced
- Require accurate, citeable responses

### **Tertiary: Engineering Teams**
- Implementing components, need specification details
- Want programmatic access for automated checks
- Need filtering by brand variant

---

## **Core Functionality**

### **Feature 1: Natural Language Search**

**User Story:**
> As a product designer, I want to ask questions in plain English so I can quickly find relevant specifications without knowing exact file names.

**Acceptance Criteria:**
- User can ask questions like "What are GDSM button spacing tokens?"
- System searches across all markdown files in the docs directory
- Returns relevant excerpts with source file paths
- Supports follow-up questions with context

**Technical Requirements:**
- Parse all markdown files in specified directory (recursive)
- Extract and index YAML frontmatter
- Implement keyword-based search across content
- Return top 3-5 most relevant sections with file paths

---

### **Feature 2: Metadata Filtering**

**User Story:**
> As a designer working on a specific brand, I want to filter results by brand variant so I only see relevant specifications.

**Acceptance Criteria:**
- Support filtering by YAML frontmatter fields (brand, component, status, etc.)
- Automatically detect metadata in queries
- Allow explicit filtering: `search_design_docs(query="buttons", brand="GDSM")`

**Technical Requirements:**
- Parse YAML frontmatter from all markdown files
- Support optional filter parameters in search tool
- Return metadata in results

---

### **Feature 3: Direct File Access**

**User Story:**
> As a designer, I want to retrieve the full content of a specific file so I can read complete specifications.

**Acceptance Criteria:**
- User can request full file by name or path
- Returns formatted markdown content
- Includes YAML frontmatter metadata
- Provides relative file path for reference

**Technical Requirements:**
- `get_doc_content(file_path)` tool
- Read and parse markdown file
- Return frontmatter separately from content
- Handle file not found errors gracefully

---

### **Feature 4: Documentation Discovery**

**User Story:**
> As a new team member, I want to see what documentation is available so I can understand what I can query.

**Acceptance Criteria:**
- User can list all available design documents
- Results grouped by metadata (brand, component, status)
- Shows file paths and frontmatter
- Filterable by any YAML field

**Technical Requirements:**
- `list_design_docs()` tool
- Scan directory for all .md files
- Parse and return all frontmatter
- Support optional filtering parameters

---

## **Technical Architecture**

### **System Components**

1. **MCP Server Extension** (`gds-mcp`)
   - Extends existing gds-mcp server
   - Three new tools: `search_design_docs`, `get_doc_content`, `list_design_docs`
   - Simple file system operations (no external APIs)
   - Optional in-memory caching for performance

2. **Google Drive Integration**
   - Read markdown files via Google Drive API
   - Parse YAML frontmatter
   - Index content for search
   - Cache downloaded files locally for performance
   - Support team-wide access via shared credentials or OAuth

3. **Client Interfaces**
   - Claude CLI (primary)
   - Claude Desktop (secondary)
   - Future: Programmatic API for dashboard integration

### **Data Flow**

```
User Query (CLI/Desktop)
    ↓
Claude calls MCP tool
    ↓
MCP server queries Google Drive API for markdown files
    ↓
Download/cache file content
    ↓
Parse YAML frontmatter and markdown
    ↓
Search/retrieve relevant content
    ↓
Return formatted results to Claude
    ↓
Claude synthesises answer with citations
    ↓
User receives response
```

---

## **MCP Tools Specification**

### **Tool 1: search_design_docs**

```python
@mcp.tool()
async def search_design_docs(
    query: str,
    brand: Optional[str] = None,  # Filter by YAML frontmatter
    component: Optional[str] = None,
    status: Optional[str] = None,  # e.g., "approved", "draft"
    max_results: int = 5
) -> dict:
    """
    Search design system documentation in local markdown files
    
    Returns:
    {
        "results": [
            {
                "file_path": "components/buttons/gdsm-button-specs.md",
                "title": "GDSM Button Specifications",
                "excerpt": "Spacing tokens: sm=8px, md=16px...",
                "metadata": {
                    "brand": "GDSM",
                    "component": "Button",
                    "status": "approved",
                    "owner": "sarah@company.com",
                    "last_updated": "2025-01-15"
                },
                "relevance_score": 0.95
            }
        ],
        "total_found": 12,
        "search_time_ms": 45
    }
    """
```

### **Tool 2: get_doc_content**

```python
@mcp.tool()
async def get_doc_content(
    file_path: str
) -> dict:
    """
    Retrieve full content of a specific markdown file
    
    Returns:
    {
        "file_path": "components/buttons/gdsm-button-specs.md",
        "frontmatter": {
            "brand": "GDSM",
            "component": "Button",
            "status": "approved",
            "owner": "sarah@company.com"
        },
        "content": "# GDSM Button Specifications\n\n## Spacing Tokens...",
        "word_count": 1247
    }
    """
```

### **Tool 3: list_design_docs**

```python
@mcp.tool()
async def list_design_docs(
    brand: Optional[str] = None,
    component: Optional[str] = None,
    status: Optional[str] = None
) -> dict:
    """
    List all available design documentation
    
    Returns:
    {
        "documents": [
            {
                "file_path": "components/buttons/gdsm-button-specs.md",
                "title": "GDSM Button Specifications",  # From frontmatter or H1
                "metadata": {
                    "brand": "GDSM",
                    "component": "Button",
                    "status": "approved"
                }
            }
        ],
        "total": 47,
        "grouped_by": {
            "brand": {"GDSM": 15, "GDSE": 12, "GDSS": 10, "GDSW": 10},
            "component": {"Button": 8, "Modal": 6, "Input": 5, ...}
        }
    }
    """
```

### **Tool 4: refresh_docs_index** (Optional)

```python
@mcp.tool()
async def refresh_docs_index() -> dict:
    """
    Manually refresh the documentation index
    (Use if files have been updated)
    
    Returns:
    {
        "status": "success",
        "files_indexed": 47,
        "time_ms": 123
    }
    """
```

---

## **Implementation Requirements**

### **Google Drive API Integration**

**Architecture:**
- Files stored on Google Drive (cloud-based)
- MCP server downloads and caches files locally
- Uses Google Drive API authentication
- Team accesses via shared service account or individual OAuth

**Benefits:**
- No local Drive Desktop sync required
- Works on any machine with internet
- Centralized access control via Drive permissions
- Automatic updates when docs change in Drive
- Consistent experience across team

**Implementation:**
- Service Account for team-wide shared access (recommended for MVP)
- Local file cache for performance
- Automatic cache invalidation when files update

### **File Structure**

**Expected markdown file format:**
```markdown
---
brand: GDSM
component: Button
status: approved
owner: sarah@company.com
last_updated: 2025-01-15
tags: [interactive, forms]
---

# GDSM Button Specifications

## Spacing Tokens

- Small: 8px
- Medium: 16px
- Large: 24px

## Variants

### Primary Button
...
```

**Directory structure example (on Google Drive):**
```
Design System Docs/  (Google Drive folder)
  /components/
    /buttons/
      gdsm-button-specs.md
      gdse-button-specs.md
    /modals/
      gdsm-modal-specs.md
  /foundations/
    /colour/
      gdsm-colour-tokens.md
    /typography/
      typography-scale.md
```

**Local cache structure (on user's machine):**
```
~/.cache/gds-mcp/
  /docs/
    /[file-id-1].md       # Cached markdown files
    /[file-id-2].md
  /index.json             # File metadata and index
```

### **Dependencies**

**Python libraries:**
```bash
pip install python-frontmatter  # Parse YAML frontmatter
pip install markdown            # Optional: for parsing markdown structure

# Google Drive API (required)
pip install google-auth google-auth-oauthlib google-auth-httplib2
pip install google-api-python-client
```

**Authentication:**
- Service account (recommended for team-wide access)
- OR OAuth 2.0 (for individual user credentials)

### **Configuration**

**Environment Variables:**
```bash
# Required
GOOGLE_CREDENTIALS_PATH=/path/to/service-account.json
GOOGLE_DRIVE_FOLDER_ID=abc123xyz...  # The Drive folder containing markdown files

# Optional
DESIGN_DOCS_CACHE_TTL=3600           # Cache index for 1 hour
DESIGN_DOCS_FILE_PATTERN=*.md        # File pattern to match
DESIGN_DOCS_EXCLUDE=drafts,archive   # Folders to exclude
DESIGN_DOCS_LOCAL_CACHE=~/.cache/gds-mcp/docs  # Local cache for downloads
```

**MCP Server Config:**

Update existing `gds-mcp` configuration:

```json
{
  "mcpServers": {
    "gds-mcp": {
      "command": "python",
      "args": ["-m", "gds_mcp"],
      "env": {
        "GOOGLE_CREDENTIALS_PATH": "/Users/james/.config/gds-mcp/credentials.json",
        "GOOGLE_DRIVE_FOLDER_ID": "1a2b3c4d5e6f7g8h9i0j"
      }
    }
  }
}
```

**Team Distribution:**
Each team member uses the same configuration with shared service account credentials, or sets up their own OAuth if using individual authentication.

### **Search Strategy**

**MVP: Simple Keyword Matching**
1. Extract keywords from query
2. Search across:
   - Frontmatter values
   - Markdown headings
   - Paragraph text
3. Rank by:
   - Keyword frequency
   - Heading matches (higher weight)
   - Frontmatter matches (highest weight)
4. Apply metadata filters if specified

**Future: Vector Search (V2)**
- Use sentence-transformers for embeddings
- Store in ChromaDB or similar
- Semantic search for better relevance

### **Caching Strategy**

**On Server Startup:**
1. Call Google Drive API to list all .md files in folder (recursive)
2. Parse file metadata (name, ID, modified time)
3. Build in-memory index of files + metadata
4. Pre-download frequently accessed files (optional)

**On Query:**
1. Check in-memory index for relevant files
2. Check local cache for file content
3. If cached and not stale → use cached version
4. If not cached or stale → download from Drive API
5. Parse YAML frontmatter and markdown content
6. Update local cache

**Cache Invalidation:**
- Compare `modifiedTime` from Drive API metadata
- Invalidate cache if file updated since last download
- Manual refresh via `refresh_docs_index()` tool
- Automatic re-index on server restart

**Cache Location:**
- Default: `~/.cache/gds-mcp/docs/`
- Stores downloaded markdown files
- Stores index metadata
- Configurable via `DESIGN_DOCS_LOCAL_CACHE`

**Performance Optimization:**
- Keep "hot" files (frequently queried) in memory
- Lazy load "cold" files only when needed
- Batch Drive API calls to respect rate limits (100 requests/user/100 seconds)
- Cache hits should serve <100ms, misses <2 seconds

### **Performance Requirements**

**Google Drive API Performance:**
- Initial index time: <10 seconds for 100 files
- First query (cold cache): <2 seconds (includes API call + download)
- Cached query: <500ms
- Full document retrieval: <1 second (if not cached), <100ms (if cached)
- List operation: <500ms

**General Requirements:**
- Support 10+ concurrent queries
- Handle Google API rate limits gracefully (exponential backoff)
- Cache hit rate >80% after first 10 queries
- Graceful degradation if Drive API is unreachable (serve from stale cache with warning)

---

## **Example Usage Scenarios**

### **Scenario 1: Quick Specification Lookup**

```bash
claude "What are the spacing tokens for GDSM buttons?"
```

**Expected Flow:**
1. Claude calls `search_design_docs(query="spacing tokens GDSM buttons")`
2. MCP searches local markdown files
3. Finds `components/buttons/gdsm-button-specs.md`
4. Returns relevant excerpt
5. Claude responds: "According to `gdsm-button-specs.md`, spacing tokens are: sm=8px, md=16px, lg=24px"

### **Scenario 2: Filtering by Status**

```bash
claude "Show me all approved components for GDSE"
```

**Expected Flow:**
1. Claude calls `list_design_docs(brand="GDSE", status="approved")`
2. Returns filtered list of 12 documents
3. Claude formats as readable list

### **Scenario 3: Cross-Brand Comparison**

```bash
claude "What's different between GDSM and GDSW button spacing?"
```

**Expected Flow:**
1. Claude calls `search_design_docs(query="button spacing", brand="GDSM")`
2. Claude calls `search_design_docs(query="button spacing", brand="GDSW")`
3. Claude compares and summarises differences

### **Scenario 4: Full Specification**

```bash
claude "Show me the complete modal specifications for GDSM"
```

**Expected Flow:**
1. Claude calls `search_design_docs(query="modal specifications", brand="GDSM")`
2. Identifies `components/modals/gdsm-modal-specs.md`
3. Claude calls `get_doc_content(file_path="components/modals/gdsm-modal-specs.md")`
4. Returns full content

### **Scenario 5: Discovery**

```bash
claude "What documentation do we have about accessibility?"
```

**Expected Flow:**
1. Claude calls `search_design_docs(query="accessibility")`
2. Returns all files mentioning accessibility
3. Claude lists them with brief descriptions

---

## **Testing Requirements**

### **Unit Tests**

```python
# Test frontmatter parsing
def test_parse_frontmatter():
    content = """---
brand: GDSM
component: Button
---
# Button Specs"""
    result = parse_markdown_file(content)
    assert result['frontmatter']['brand'] == 'GDSM'

# Test search filtering
def test_search_with_brand_filter():
    results = search_design_docs(query="button", brand="GDSM")
    assert all(r['metadata']['brand'] == 'GDSM' for r in results)

# Test file listing
def test_list_docs_grouped():
    results = list_design_docs()
    assert 'grouped_by' in results
    assert 'brand' in results['grouped_by']
```

### **Integration Tests**
- [ ] Index 50+ markdown files successfully
- [ ] Search returns relevant results
- [ ] Filters work correctly
- [ ] Full content retrieval works
- [ ] Cache invalidation works

### **User Acceptance Testing**
- [ ] 5 designers test with real queries
- [ ] Verify response accuracy
- [ ] Measure satisfaction
- [ ] Collect feedback

### **Test Dataset**

Create 20+ representative queries:
```
- "What are GDSM button spacing tokens?"
- "How do I implement a primary button in GDSE?"
- "What's the difference between GDSM and GDSW modals?"
- "Show me all accessibility guidelines"
- "What colour tokens are available in GDSS?"
- "How should I handle button disabled states?"
- "List all approved components"
- "What documentation exists for forms?"
```

---

## **File Structure for Implementation**

```
gds-mcp/
├── gds_mcp/
│   ├── __init__.py
│   ├── server.py              # Main MCP server
│   ├── tools/
│   │   ├── __init__.py
│   │   ├── jira_tools.py      # Existing Jira tools
│   │   ├── figma_tools.py     # Existing Figma tools
│   │   └── docs_tools.py      # NEW: Design docs tools
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── markdown_parser.py # NEW: Parse markdown + frontmatter
│   │   ├── search_engine.py   # NEW: Search implementation
│   │   └── drive_client.py    # NEW: Google Drive API client (if Option A)
│   └── cache/
│       ├── docs_index.py      # NEW: Indexing and caching
│       └── file_cache.py      # NEW: Local file cache for Drive downloads
├── tests/
│   ├── test_docs_tools.py     # NEW: Tests
│   └── test_drive_client.py   # NEW: Drive API tests (if Option A)
├── requirements.txt
└── README.md
```

---

## **Rollout Plan**

### **Phase 1: Development**

**Google Drive API Implementation: 1.5-2 days**
- **Hour 1-3:** Set up Google Drive API client and authentication
- **Hour 4-6:** Implement file listing, downloading, and caching
- **Hour 7-9:** Implement search_design_docs tool with Drive integration
- **Hour 10-12:** Implement get_doc_content and list_design_docs
- **Hour 13-16:** Testing, error handling, rate limiting, cache management

### **Phase 2: Alpha Testing (Day 2)**
- **Audience:** You + 1-2 Lead Designers
- **Goal:** Validate core functionality
- **Activities:** Real queries, iterate on results quality

### **Phase 3: Beta (Day 3-5)**
- **Audience:** All Lead and Senior Designers (8-10 people)
- **Goal:** Scale testing, gather feedback
- **Activities:** Slack channel for support, collect usage metrics

### **Phase 4: General Availability (Week 2)**
- **Audience:** Entire design team + interested engineers
- **Goal:** Full adoption
- **Activities:** Demo session, documentation, Slack announcement

---

## **Dependencies & Prerequisites**

### **Required**
- Existing `gds-mcp` server codebase
- Local design documentation in markdown format
- Python 3.8+ with pip
- Claude CLI or Claude Desktop installed

### **Optional**
- Git repository for version control of docs
- CI/CD for automated testing

### **Skills Required**
- Basic Python development
- Understanding of markdown and YAML
- Familiarity with MCP server structure (you already have this)

---

## **Open Questions**

### **Must Answer Before Development:**
1. What is the Google Drive folder ID containing your design docs?
2. What YAML frontmatter fields do you currently use?
3. How many markdown files roughly? (to size the cache)
4. **Authentication preference:**
   - **Service Account** (easier setup, shared credential file)
   - **OAuth** (better security, individual user authentication)
5. Any special frontmatter fields we should prioritize for filtering?

### **Nice to Know:**
6. Should we exclude any folders (e.g., drafts, archives)?
7. Any specific file naming conventions to be aware of?
8. Do team members have varying access permissions to Drive files? (affects OAuth choice)
9. Preferred credential distribution method (1Password, config repo, etc.)?

---

## **Google Drive Setup (Required)**

### **Step 1: Create Google Cloud Project**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project: "GDS MCP Server"
3. Enable Google Drive API for the project

### **Step 2: Service Account Setup (Recommended)**
1. Go to IAM & Admin → Service Accounts
2. Create Service Account: "gds-mcp-service"
3. Grant role: None needed (will use Drive sharing)
4. Create Key → JSON → Download credentials file
5. Save as `gds-mcp-credentials.json`

### **Step 3: Share Drive Folder**
1. Open your Design System Docs folder in Google Drive
2. Click Share
3. Add service account email (from credentials JSON)
   - Format: `gds-mcp-service@project-name.iam.gserviceaccount.com`
4. Grant "Viewer" access (read-only)

### **Step 4: Get Folder ID**
1. Open folder in browser
2. Copy ID from URL:
```
https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i0j
                                        ^^^^^^^^^^^^^^^^^^^^
                                        This is your folder ID
```

### **Step 5: Distribute to Team**
**Option A: 1Password (Recommended)**
- Store `gds-mcp-credentials.json` in shared vault
- Team downloads from 1Password
- Places in `~/.config/gds-mcp/credentials.json`

**Option B: Secure Config Repo**
- Store in private Git repo
- Team clones repo
- Symlink to expected location

**Option C: Direct Distribution**
- Send via secure method (Slack DM, email encryption)
- Team saves to local config directory

### **Required API Scopes**
```
https://www.googleapis.com/auth/drive.readonly
https://www.googleapis.com/auth/drive.metadata.readonly
```

### **Testing Setup**
Run this Python script to verify credentials work:
```python
from google.oauth2 import service_account
from googleapiclient.discovery import build

SCOPES = ['https://www.googleapis.com/auth/drive.readonly']
CREDS = service_account.Credentials.from_service_account_file(
    'gds-mcp-credentials.json', scopes=SCOPES)
service = build('drive', 'v3', credentials=CREDS)

# List files in folder
results = service.files().list(
    q=f"'YOUR_FOLDER_ID' in parents",
    pageSize=10,
    fields="files(id, name)"
).execute()

print("Found files:", results.get('files', []))
```

---

## **Example YAML Frontmatter**

Please confirm your frontmatter looks similar to this:

```yaml
---
brand: GDSM                    # GDSM, GDSE, GDSS, GDSW
component: Button              # Button, Modal, Input, etc.
status: approved               # draft, review, approved, deprecated
owner: sarah@company.com
last_updated: 2025-01-15
tags: [interactive, forms]
category: components           # components, foundations, patterns
---
```

---

## **Future Enhancements**

### **V2 Features**
- File watching for automatic index refresh
- Vector search for semantic queries
- Support for diagrams/images in markdown
- Search history and analytics
- Automated doc quality scoring

### **V3 Features**
- Integration with Figma MCP (cross-reference designs)
- Integration with Jira MCP (link tickets to specs)
- Automated compliance checking
- Contribution tracking

---

## **Cost Estimate**

- **Infrastructure:** £0 (local files only)
- **APIs:** £0 (no external services)
- **Development time:** 1 day
- **Maintenance:** Minimal (just file updates)

---

## **Sign-off**

**Product Owner:** James (Design System Director)  
**Development:** Claude CLI (AI-assisted implementation)  
**Target Launch:** Day 1 for MVP

---

## **Instructions for Claude CLI**

Please review this PRD and create a **cloud-based only** implementation using Google Drive API:

1. **Implementation plan** with detailed steps
2. **Code for the three MCP tools** (`docs_tools.py`)
3. **Markdown parser utility** (`markdown_parser.py`)
4. **Search implementation** (`search_engine.py`)
5. **Google Drive client** (`drive_client.py`) with caching
6. **Indexing and caching** (`docs_index.py` and `file_cache.py`)
7. **Unit tests** (`test_docs_tools.py` and `test_drive_client.py`)
8. **Google Drive API setup guide** for team
9. **Usage examples** for common queries

### **Key Priorities:**
- **Cloud-based only** - no local file system dependencies
- **Robust caching** - minimize Drive API calls for performance
- **Team-friendly** - easy credential distribution and setup
- **Error handling** - graceful degradation if Drive API unavailable
- **Well-tested** - confidence in results accuracy
- **Clear documentation** - team can set up in <10 minutes

### **Focus on MVP:**
- **Google Drive API** as sole data source
- **Service Account authentication** (shared credential file)
- Local file cache with smart invalidation
- Keyword-based search (vector search can come later)
- Manual refresh via tool
- Three core tools + refresh tool

### **Authentication Approach:**
- **Start with Service Account** (simpler for team rollout)
- Share credential JSON via secure method (1Password/config repo)
- Add OAuth support in V2 if needed

### **Expected Setup:**
- Google Drive folder ID: `[TO BE PROVIDED]`
- Folder structure: Nested folders with .md files
- Files have YAML frontmatter with brand/component/status metadata

### **Deliverables:**
- Complete working code with Google Drive integration
- Installation and setup instructions
- Google Drive API setup guide (step-by-step)
- Service account creation guide
- Credential distribution instructions
- Testing checklist
- Team usage guide with examples
- Troubleshooting section (rate limits, auth errors, etc.)
