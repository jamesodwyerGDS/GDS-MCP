# Daily AI News Digest

> Gather, curate, and compose today's AI news digest.

## Instructions

You are generating today's AI news digest. Follow these phases in order.

### Phase 1: Preparation

1. Read the sources list at `reference/ai-news-sources.md`
2. Read the digest template at `reference/digest-template.md`
3. Note today's date for the filename and digest header

### Phase 2: News Gathering

Search for today's latest AI news. Use WebSearch to query across the source categories. Run multiple searches in parallel to cover breadth efficiently.

**Required searches (run in parallel using Task tool with subagent_type "general-purpose"):**

Launch 5 parallel agents, each covering a category:

1. **Major AI News**: Search for "AI news today {date}" and "artificial intelligence news {date}" — look for major announcements, releases, and breaking stories
2. **Company & Lab News**: Search for recent news from OpenAI, Anthropic, Google DeepMind, Meta AI, Microsoft AI, Apple AI — product launches, research papers, policy announcements
3. **Open Source & Developer News**: Search for "open source AI news" and "AI developer tools news" — new models, frameworks, tools, and community developments
4. **AI Policy & Industry**: Search for "AI regulation news" and "AI industry funding" and "AI startup news" — policy developments, major funding rounds, acquisitions, market moves
5. **AI YouTube & Community Buzz**: Search for recent AI videos from key YouTubers (Matt Wolfe, Two Minute Papers, AI Explained, Fireship, Matthew Berman) and trending AI discussions on Hacker News and Reddit

For each search, instruct the agent to return a structured list of findings:
- Story title
- One-line summary
- Source URL
- Estimated significance (high/medium/low)

### Phase 3: Curation & Ranking

After all gathering agents return results:

1. **Deduplicate**: Merge stories that cover the same event — keep the best source
2. **Score each story** on:
   - **Impact**: How significant is this for the AI field or its users?
   - **Novelty**: Is this genuinely new information, not a rehash?
   - **Actionability**: Would someone working in/with AI want to know this today?
   - **Credibility**: Is this from a reliable source with substance behind it?
3. **Rank stories** by composite score
4. **Categorize** into the digest sections: Top Stories, Notable Developments, Quick Hits, Worth Watching, Deep Dives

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
