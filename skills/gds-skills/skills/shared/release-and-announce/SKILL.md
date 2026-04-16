---
name: gds:release-and-announce
description: >
  Handles versioning, release preparation, Figma library publishing guidance,
  Storybook deployment, Slack announcement drafting, and adoption monitoring setup.
  Triggers when any of W1, W2, W3, W4, W7, W8, or W9 workflows are ready to ship.
triggers:
  - "release component"
  - "publish update"
  - "announce release"
  - "version bump"
  - "prepare release"
  - "ship component"
used_by:
  - W1  # New component workflow
  - W2  # New variant workflow
  - W3  # Add to GDS workflow
  - W4  # Bug fix workflow
  - W7  # New icon workflow
  - W8  # UX audit workflow
  - W9  # Content change workflow
---

# gds:release-and-announce

Determine the correct version bump, prepare release notes, instruct the designer to
publish the Figma library, document Storybook deployment steps, draft Slack announcements
for the relevant channels, and set up adoption monitoring. This skill runs BEFORE
`gds:documentation` updates the frontmatter version, because the version determined
here is passed to that skill as input.

---

## Context

GDS follows semantic versioning (`major.minor.patch`) and is published as
`@ticketmaster/global-design-system` on npm via a GitLab CI pipeline triggered
by a git tag.

The GDS Storybook documentation site is at:
`https://global-design-system.git.tmaws.io/gds/`

The Figma source file key is: `WU01oSRfSHpOxUn3ThcvC5`

Relevant Slack channels:
- `#global-design-system` — Primary GDS channel, all releases
- `#intl-marketplace-releases` — Broader release notifications
- `#gds-consumers` — Teams consuming GDS (use for breaking changes)

---

## Inputs Expected from Calling Workflow

The calling workflow MUST supply the following context before invoking this skill:

| Field | Required | Description |
|-------|----------|-------------|
| `component_name` | Yes | PascalCase component name e.g. `Button` |
| `change_summary` | Yes | Human-readable description of what changed |
| `change_category` | Yes | `new_component` \| `new_variant` \| `new_icon` \| `bug_fix` \| `breaking_change` \| `ux_audit` \| `content_change` |
| `current_version` | Yes | Current semver from the component's frontmatter e.g. `"2.3.1"` |
| `breaking` | Yes | Boolean — does this change break existing consumers? |
| `affected_consumers` | No | List of known teams or products that use this component |
| `migration_steps` | No | Required if `breaking == true` — ordered list of migration steps |
| `jira_ticket` | No | Jira ticket URL or `NA` |
| `figma_node_id` | No | Figma node ID for the component |
| `storybook_path` | No | Storybook path e.g. `components-button--docs` |

---

## Step-by-Step Workflow

### Step 1: Determine Version Bump

Use the `change_category` and `breaking` fields to determine the correct semver bump.

#### Version Bump Rules

| Change Category | Breaking | Bump Type | Rationale |
|-----------------|----------|-----------|-----------|
| `new_component` | No | **minor** | New functionality added in a backwards-compatible manner |
| `new_variant` | No | **minor** | New capability, no existing behaviour changed |
| `new_icon` | No | **minor** | New functionality |
| `bug_fix` | No | **patch** | Backwards-compatible bug fix |
| `bug_fix` | Yes | **major** | Bug fix that requires API or visual change |
| `ux_audit` | No | **minor** | Visual/UX improvements, no API change |
| `ux_audit` | Yes | **major** | Visual changes that break visual regression tests or require consumer changes |
| `content_change` | No | **patch** | Text/copy changes, documentation updates |
| `breaking_change` | Yes | **major** | Any change that requires consumers to update their code |

#### Canary Version Exception

If the calling workflow signals that this is a canary/pre-release:
- Append `-canary.{N}` to the version (e.g., `19.1.0-canary.1`)
- Do not treat a canary version as the official release
- Canary versions do not trigger Slack announcements to `#intl-marketplace-releases`

#### Calculate the new version

Parse `current_version` as `{major}.{minor}.{patch}`.

Apply the bump:
- **major**: increment major, reset minor and patch to 0
- **minor**: increment minor, reset patch to 0
- **patch**: increment patch only

Output the new version string. This value is passed to `gds:documentation` as the
updated frontmatter version.

---

### Step 2: Determine Status Change

Evaluate whether the component's `status` should change as part of this release.

#### Status Transition Rules

| Current Status | Condition | New Status |
|----------------|-----------|------------|
| `draft` | First release to consumers | `beta` |
| `beta` | Stable for 2+ releases with no breaking changes and confirmed adoption | `stable` |
| `stable` | Being replaced by a newer component | `deprecated` |
| `deprecated` | Do not change | `deprecated` |

**Important:** Only promote `beta` → `stable` when the calling workflow explicitly
requests it AND at least one of these is true:
- The change description mentions "promoting to stable" or "stabilising"
- The Jira ticket is tagged for stable promotion

Output either the unchanged status or the new status. Pass this to `gds:documentation`.

---

### Step 3: Prepare Release Notes

Compose structured release notes that will be used in:
- The GitLab tag message
- The Slack announcement
- The CHANGELOG.md entry (via `gds:documentation`)

#### Release Notes Template

```markdown
## {component_name} {new_version}

**Type:** {New Component | New Variant | Bug Fix | UX Audit | Content Change | Breaking Change}
**Status:** {draft | beta | stable | deprecated}
**Affects:** {list of known affected consumer products, or "All consumers"}

### What Changed

{change_summary — 2–5 bullet points of what specifically changed}

### Why It Changed

{1–3 sentences explaining the motivation: user research, accessibility audit, design
consistency, bug report, etc.}

### Migration Guide

{Only present if breaking == true}

{Ordered numbered list of migration steps. Each step should be a single, actionable
instruction with before/after code examples where applicable.}

### Links

- Storybook: {storybook_url or "Deploying — available shortly"}
- Figma: https://www.figma.com/design/WU01oSRfSHpOxUn3ThcvC5?node-id={figma_node_id}
- Documentation: GDSM/components/{category}/{kebab-name}.md
- JIRA: {jira_ticket or NA}
```

---

### Step 4: Figma Library Publishing Instructions

GDS designers publish the Figma library manually. Generate clear instructions for the
designer on the team.

Output the following block (formatted for easy copy-paste into a Slack message or Jira ticket):

```
Figma Library Publish Required
================================
Component:  {component_name}
Change:     {change_summary}
Version:    {new_version}

Steps to publish:
1. Open the GDS Figma file:
   https://www.figma.com/design/WU01oSRfSHpOxUn3ThcvC5
2. Navigate to the {component_name} component (node ID: {figma_node_id or "see Jira ticket"})
3. Review the component changes to confirm they match the release scope
4. Click the Figma logo (top left) → "Libraries" → "Publish"
5. In the publish modal, write the update description:
   "{component_name} {new_version}: {one-line change_summary}"
6. Click "Publish changes"
7. Notify consumers in #global-design-system that the Figma library has been updated

Note: Consumers using the Figma library will receive a "Library update available"
notification in their files. Include migration notes in the publish description
if this is a breaking change.
```

If `figma_node_id` is not provided, replace the node ID with:
`"[Find in Figma — search for '{component_name}' in the component panel]"`

---

### Step 5: Storybook Deployment Steps

Storybook is deployed via the GitLab CI pipeline when a git tag is created on `master`.

Output the following deployment checklist:

```
Storybook Deployment Checklist
================================
1. Ensure the master pipeline is passing:
   https://git.tmaws.io/global-design-system/gds/-/pipelines?page=1&scope=all&ref=master

2. Run the release notes helper script:
   cd {gds repo root}
   ./scripts/merges-since-last-tag.sh

3. Post the commit list in #global-design-system and wait ~10 minutes for objections.

4. Create a new release tag in GitLab:
   https://git.tmaws.io/global-design-system/gds/-/releases/new
   - Tag name: {new_version}
   - Create from: master
   - Tag message: {release notes from Step 3}
   - Release notes: {same release notes, formatted as markdown list}

5. Monitor the pipeline:
   https://git.tmaws.io/global-design-system/gds/-/pipelines
   Wait for the publish step to succeed (green tick).

6. Verify the npm package is updated:
   npm view @ticketmaster/global-design-system

7. Verify Storybook is live:
   https://global-design-system.git.tmaws.io/gds/{storybook_path if available}

8. Update Jira tickets to "Done":
   - Set Resolution: Completed
   - Add comment: "Deployed in GDS release {new_version}: {gitlab_tag_url}"
```

For **hotfix releases** (patch version on a non-master branch):

```
Hotfix Deployment Note
=======================
This is a patch release. If it cannot wait for the next master release:
1. git checkout {current_version tag}
2. git checkout -b release/{new_version}
3. git cherry-pick {hotfix commit SHA}
4. Create the GitLab release from the release/{new_version} branch
5. Merge the release branch back into master after a successful deploy
```

---

### Step 6: Draft Slack Announcements

Draft ready-to-send Slack messages for the relevant channels. The calling workflow
determines which channels to use; default to `#global-design-system`.

#### Channel Selection Logic

| Condition | Channels |
|-----------|----------|
| Any release | `#global-design-system` |
| Major release (breaking change) | `#global-design-system`, `#gds-consumers` |
| New component release | `#global-design-system`, `#intl-marketplace-releases` |
| Patch release (bug fix, content) | `#global-design-system` only |

#### Standard Announcement Template

```
*{component_name} {new_version} Released* {emoji_for_change_type}

*What changed:*
{2–4 bullet points from change_summary}

*Who is affected:*
{All GDS consumers | Specific teams: {affected_consumers}}

*Links:*
:storybook: Storybook: {storybook_url}
:figma: Figma: https://www.figma.com/design/WU01oSRfSHpOxUn3ThcvC5?node-id={figma_node_id}
:book: Documentation: {docs_url}
:jira: JIRA: {jira_ticket or "NA"}

npm update @ticketmaster/global-design-system
```

Emoji mapping for `change_type`:
- `new_component` → :new:
- `new_variant` → :sparkles:
- `new_icon` → :art:
- `bug_fix` → :bug:
- `ux_audit` → :mag:
- `content_change` → :pencil:
- `breaking_change` → :warning:

#### Breaking Change Announcement Template

For `breaking == true`, use an extended template:

```
:warning: *Breaking Change: {component_name} {new_version}*

*What changed:*
{change_summary}

*Who is affected:*
{affected_consumers or "All teams using {component_name}"}

*Migration required — please update before {suggested_deadline}:*
{numbered migration_steps}

*Links:*
:storybook: Storybook: {storybook_url}
:figma: Figma: https://www.figma.com/design/WU01oSRfSHpOxUn3ThcvC5?node-id={figma_node_id}
:book: Migration guide: {docs_url}#migration-guide
:jira: JIRA: {jira_ticket or "NA"}

Questions? Reply in thread or ping the GDS team.
```

The `suggested_deadline` should be 2 weeks from today's date, formatted as
`{D} {Month} {YYYY}` (e.g., `11 March 2026`).

---

### Step 7: Set Up Adoption Monitoring

Define what to track and how to confirm the change is being successfully adopted.

#### Standard Monitoring Checklist

```
Adoption Monitoring: {component_name} {new_version}
=====================================================
Release date: {today's date}
Review date:  {today's date + 14 days}

Metrics to Track
-----------------
□ npm download count for @ticketmaster/global-design-system
  Baseline: {current weekly download count if known, else "establish at release"}
  Goal: Uptake visible within 2 weeks

□ Storybook page views for {component_name}
  URL: https://global-design-system.git.tmaws.io/gds/{storybook_path}
  Goal: Increased views in the 2 weeks post-release

□ Figma library updates accepted by consumers
  Check: Ask in #global-design-system "Has everyone accepted the library update?"
  Goal: All active design files updated within 2 weeks

□ Jira ticket(s) resolved
  Tickets: {jira_ticket}
  Goal: Set to "Done" on successful deploy

{If breaking == true, add:}
□ Consumer migration completed
  Teams: {affected_consumers}
  Method: Reply to the Slack announcement thread asking teams to confirm migration
  Goal: All known consumers migrated within 4 weeks
```

#### Qualitative Checks

```
Qualitative Follow-Up (2-week check)
--------------------------------------
□ Any bug reports filed in Jira against {component_name} after {new_version} release?
□ Any questions in #global-design-system about the change?
□ Any Storybook issues or documentation gaps flagged by consumers?
□ Any Figma library update blockers reported by designers?

Action if issues found:
  → Open a Jira ticket for each issue
  → Assign to the GDS team member who made the change
  → Prioritise as patch fix if the issue is a regression
```

---

### Step 8: Schedule Follow-Up Check

Output a plain-language reminder to schedule a follow-up:

```
Follow-Up Reminder
===================
Schedule a 15-minute async review in 2 weeks ({today + 14 days}) to:

1. Check the adoption monitoring checklist above
2. Review any Jira tickets filed against {component_name} post-release
3. Confirm all known consumer teams have accepted the Figma library update
4. Confirm all known consumer repos have bumped to {new_version} or later
5. Mark the release as fully adopted or open follow-up tickets as needed

Suggested calendar event title:
  "GDS {component_name} {new_version} — 2-week adoption check"

Suggested attendees: GDS team lead + the engineer and designer who made the change
```

---

### Step 8b: Rollback Procedure

If a release is discovered to have issues after the git tag is pushed and the package
is published, follow this procedure immediately.

#### Trigger Conditions

Initiate a rollback if any of the following are true within 48 hours of release:
- The npm package fails to install in consumer repos
- A critical visual regression is reported by more than one consumer team
- A breaking change was shipped unintentionally (e.g., wrong version bump)
- The CI pipeline for a downstream consumer turns red immediately after upgrading

#### Rollback Steps

```
Rollback Procedure: {component_name} {new_version}
====================================================
1. Immediately post to #global-design-system:
   ":warning: GDS {new_version} has a known issue — do NOT upgrade until further notice.
   We are investigating. Details to follow."

2. Deprecate the published npm package version:
   npm deprecate @ticketmaster/global-design-system@{new_version} "Critical issue — do not use. See GDS team for details."

3. Identify the previous stable version:
   - Check CHANGELOG.md for the last known-good version
   - Or run: npm view @ticketmaster/global-design-system versions

4. Notify consumers to pin to the previous version:
   "Please pin to @ticketmaster/global-design-system@{previous_version} until the fix is released."

5. Open a Jira ticket for the regression:
   - Priority: Critical
   - Title: "GDS {new_version} regression: {brief description}"
   - Link to the original release ticket

6. If the fix is straightforward (e.g., a missed token value, a CSS typo):
   a. Create a hotfix branch: git checkout -b hotfix/{patch_version}
   b. Apply the minimal fix
   c. Follow the Hotfix Deployment Note from Step 5 of this skill
   d. Release as {patch_version} (the next patch after {new_version})

7. If the fix requires design changes or is non-trivial:
   a. Keep {new_version} deprecated on npm
   b. Revert consumers to {previous_version} in the meantime
   c. Re-run the full workflow (W1, W2, W4, etc.) with the fix

8. Once the fix is released, post to #global-design-system:
   ":white_check_mark: The issue in {new_version} is resolved. {fix_version} is available:
   npm update @ticketmaster/global-design-system
   Migration notes: {link}"

9. Update the affected Jira tickets to "Done" with a resolution note.
```

#### What NOT to Do During Rollback

- Do NOT delete a published npm version — use `npm deprecate` instead so the record is preserved
- Do NOT force-push the git tag — create a new tag for the fix version
- Do NOT silently deprecate without announcing to consumers

---

### Step 9: Output Summary

Return a structured summary to the calling workflow:

```
Release Preparation Summary
============================
Component:          {component_name}
Previous version:   {current_version}
New version:        {new_version}
Version bump:       {major | minor | patch}
Status change:      {old_status} → {new_status}  (or "No change")
Breaking:           {Yes | No}

Outputs Produced
-----------------
[✓] Release notes drafted
[✓] Figma publish instructions drafted
[✓] Storybook deployment checklist drafted
[✓] Slack announcement drafted for: {channel_names}
[✓] Adoption monitoring checklist created
[✓] Follow-up reminder scheduled for: {today + 14 days}

Pass to gds:documentation
--------------------------
new_version:   {new_version}
new_status:    {new_status}
token_changes: {true | false}

Next steps
-----------
1. Review the release notes and Slack announcement drafts
2. Share the Figma publish instructions with the designer
3. Merge to master and follow the Storybook deployment checklist
4. Post the Slack announcement after the pipeline turns green
5. Set a calendar reminder for the 2-week adoption check
```

### Output Schema

When returning results programmatically to a calling workflow or agent, the output MUST
conform to the following schema:

```yaml
version:            # The new semver version string determined in Step 1 e.g. "19.2.0"
package_published:  # Boolean — true once the GitLab pipeline publish step succeeds; false if still in progress or failed
announcement_sent:  # Boolean — true once at least one Slack announcement has been posted
notified_teams:     # List of Slack channels and/or team names that received notification e.g. ["#global-design-system", "#gds-consumers"]
release_notes_url:  # URL to the GitLab release page e.g. "https://git.tmaws.io/global-design-system/gds/-/releases/{version}"
changelog_updated:  # Boolean — true if CHANGELOG.md was updated by the gds:documentation skill as part of this release
```

Example (successful minor release):

```yaml
version: "19.2.0"
package_published: true
announcement_sent: true
notified_teams:
  - "#global-design-system"
  - "#intl-marketplace-releases"
release_notes_url: "https://git.tmaws.io/global-design-system/gds/-/releases/19.2.0"
changelog_updated: true
```

Example (breaking change, package not yet published):

```yaml
version: "20.0.0"
package_published: false
announcement_sent: false
notified_teams: []
release_notes_url: ""
changelog_updated: false
```

---

## Version Bump Decision Reference

Quick reference for the most common scenarios across the 7 calling workflows:

| Workflow | Typical Change | Bump |
|----------|---------------|------|
| W1 — New component | First release of a component | `minor` |
| W2 — New variant | Adding a variant to an existing component | `minor` |
| W3 — Add to GDS | Existing pattern formalised as a GDS component | `minor` |
| W4 — Bug fix (non-breaking) | Visual or behaviour fix with no API change | `patch` |
| W4 — Bug fix (breaking) | Fix that changes the component API or removes a prop | `major` |
| W7 — New icon | Adding new icon(s) to the icon library | `minor` |
| W8 — UX audit (non-breaking) | Spacing, colour, or sizing polish | `minor` |
| W8 — UX audit (breaking) | Changes that require consumer-side updates | `major` |
| W9 — Content change | Copy/text updates, aria-label improvements | `patch` |

---

## Error Handling

### Missing `current_version`
If `current_version` is not supplied by the calling workflow:
1. Attempt to read the version from the component's frontmatter in `GDSM/`
2. If that also fails, stop and return an error:
   `Cannot determine version bump without a current_version. Please supply the current frontmatter version.`

### Missing `migration_steps` for breaking change
If `breaking == true` but `migration_steps` is empty or absent:
1. Do not block the workflow
2. Flag a warning in the output summary:
   `Warning: This is a breaking change but no migration steps were provided. The Slack announcement and release notes will include a placeholder. Please fill in migration steps before sending the announcement.`
3. Insert `[MIGRATION STEPS REQUIRED — please add before sending]` into the
   breaking change announcement template where migration steps would appear.

### Unknown `change_category`
If `change_category` does not match any recognised value:
1. Default to `patch` bump
2. Flag in the output summary:
   `Warning: Unrecognised change_category "{value}". Defaulted to patch bump. Please verify the version bump is correct before tagging.`

### Storybook path not available
If `storybook_path` is not supplied:
1. Construct a best-guess path from the component name:
   `components-{kebab-case-name}--docs`
2. Flag it as unverified in the deployment checklist:
   `Note: Storybook path is estimated. Verify at https://global-design-system.git.tmaws.io/gds/ before posting the announcement.`

---

## Related Skills

- `gds:documentation` — Receives `new_version` and `new_status` from this skill to update frontmatter
- `figma-to-markdown` — Alternative documentation source that may feed into W1 and W3 releases
