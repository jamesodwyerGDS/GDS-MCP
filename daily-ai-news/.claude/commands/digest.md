# Claude & Design Systems Daily Digest

> Gather, curate, and compose today's focused digest on Claude features, design workflows, and design token tooling.

## Instructions

You are generating today's Claude & Design Systems digest. Follow these phases in order.

### Phase 1: Preparation

1. Read the sources list at `reference/ai-news-sources.md`
2. Read the digest template at `reference/digest-template.md`
3. Note today's date for the filename and digest header

### Phase 2: News Gathering

Search for today's latest news across our focus areas. Use WebSearch to query across the source categories. Run multiple searches in parallel to cover breadth efficiently.

**Required searches (run in parallel using Task tool with subagent_type "general-purpose"):**

Launch 5 parallel agents, each covering a category:

1. **Claude & Anthropic Updates**: Search for "Anthropic news {date}", "Claude update {date}", "Claude Code new features", "Claude model release" — product launches, feature updates, model improvements, API changes
2. **AI Design Workflows**: Search for "AI design workflow", "Figma AI features", "AI for designers {date}", "generative design tools" — how AI is being used in design practice, new design tool features
3. **Design System News**: Search for "design systems news {date}", "design system tooling", "component library updates", "design ops" — new tools, methodologies, community developments in design systems
4. **Design Token Tooling**: Search for "design tokens news", "W3C design tokens", "Style Dictionary update", "Tokens Studio update", "Specify design tokens", "Supernova design tokens" — token specification progress, tooling updates, workflow innovations
5. **Community & Thought Leadership**: Search for recent posts from Brad Frost, Nathan Curtis, Simon Willison (Claude-related), Figma blog, and trending discussions on r/designsystems and r/FigmaDesign

For each search, instruct the agent to return a structured list of findings:
- Story title
- One-line summary
- Source URL
- Estimated significance (high/medium/low)

### Phase 3: Curation & Ranking

After all gathering agents return results:

1. **Deduplicate**: Merge stories that cover the same event — keep the best source
2. **Score each story** on:
   - **Relevance**: Does this directly relate to Claude, design workflows, design systems, or design tokens?
   - **Actionability**: Can someone working in design systems or with Claude act on this?
   - **Novelty**: Is this genuinely new information — not a rehash?
   - **Credibility**: Is this from a reliable source with substance behind it?
3. **Rank stories** by composite score
4. **Categorize** into the digest sections: Top Stories, Notable Developments, Quick Hits, Worth Watching, Deep Dives
5. **Filter out** stories that don't relate to our four focus areas (Claude/Anthropic, AI design workflows, design systems, design tokens)

### Phase 4: Composition

Using the template from `reference/digest-template.md`:

1. Write the digest following the template format exactly
2. Keep the total length to 800-1200 words
3. Ensure every story includes a source link
4. Use the editorial guidelines from the template (tone, judgement, deduplication)
5. Save the completed digest to `outputs/digests/{YYYY-MM-DD}.md`

### Phase 4.5: Generate Web Page

After saving the markdown digest, generate the HTML web page:

1. Run `python3 scripts/build-digest-html.py outputs/digests/{YYYY-MM-DD}.md`
2. Verify the HTML file was created at `outputs/digests/{YYYY-MM-DD}.html`

### Phase 5: Presentation

After saving the digest file:

1. Display the full digest content directly to the user in the terminal
2. Confirm file locations:
   - Markdown: `outputs/digests/{YYYY-MM-DD}.md`
   - Web page: `outputs/digests/{YYYY-MM-DD}.html`
3. Mention how many sources were scanned and how many stories made the cut
4. Suggest running `/view` to open the digest in the browser
5. Ask if the user wants to adjust the digest (e.g., go deeper on a topic, add/remove a story)
