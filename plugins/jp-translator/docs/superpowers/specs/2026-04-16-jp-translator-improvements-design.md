# JP Translator Plugin — Improvements Design Spec

**Date:** 2026-04-16
**Branch:** `adding-design-token-guide` (will move to feature branch)
**Approach:** Incremental enhancement of existing single-file architecture

## Overview

Enhance the JP Translator Figma plugin with: undo support, multi-language selection, multiple translation providers, parallel request handling with retry, and UI updates to support these features.

---

## 1. Undo System

### In-Memory Snapshot

- Before translating, `code.ts` stores an array of `{ nodeId, originalText, originalFontName }` for every text node that will be modified.
- Stored in a module-level variable in the sandbox — cleared on plugin close or new translation.
- A "Revert" button in the UI sends a `revert` message to the sandbox, which walks the snapshot to restore original text and fonts.

### Page/Frame Duplicate

- A checkbox "Duplicate before translating" (default: checked) in the UI.
- If scope is a selected frame: duplicates the frame beside it with a " (Original)" suffix.
- If scope is the entire page: duplicates the page.
- Duplication happens in the sandbox via `node.clone()` / `figma.currentPage.clone()` before any text is modified.

---

## 2. Language Selector

- Two `<select>` dropdowns — "From" and "To" — placed above the translate button.
- "From" defaults to English, "To" defaults to Japanese.
- Language list fetched once from MyMemory's supported languages endpoint on plugin open. Falls back to a hardcoded list if the fetch fails: English, Japanese, Korean, Chinese (Simplified), Chinese (Traditional), Spanish, French, German, Portuguese, Italian, Dutch, Russian, Arabic, Hindi, Thai, Vietnamese, Polish, Turkish, Swedish, Danish.
- "From" dropdown includes an "Auto-detect" option at the top (sends empty source language to MyMemory).
- Translate button label updates dynamically: "Translate to {targetLanguage}".
- Last-used source/target pair persisted via `figma.clientStorage` across sessions.

---

## 3. Translation Provider System

### Provider Selector

- A "Settings" section at the bottom of the panel (collapsible, collapsed by default).
- Provider dropdown: MyMemory (default), DeepL, Google Cloud, Claude.
- Conditional API key input appears for providers that require one.

### API Key Storage

- Keys stored via `figma.clientStorage` (per-user, per-plugin, not in code).
- The sandbox manages storage; the UI requests/receives keys via messages.

### Provider Interface

- Each provider is a block in the UI's translation logic with the same signature: takes a string + source/target language codes, returns translated string.
- `translateString` function switches on the selected provider.
- MyMemory works immediately with no key. Premium providers show a "Requires API key" hint until one is entered.

### Provider Details

| Provider | Endpoint | Auth | Notes |
|----------|----------|------|-------|
| MyMemory | `api.mymemory.translated.net/get` | None | Free, default |
| DeepL | `api-free.deepl.com/v2/translate` | `auth_key` header | Free tier 500k chars/month |
| Google Cloud | `translation.googleapis.com/language/translate/v2` | API key param | Free tier 500k chars/month |
| Claude | Anthropic messages API | `x-api-key` header | System prompt for translation |

---

## 4. Parallel Requests with Throttling & Retry

### Parallel Fetching

- Concurrency pool of 3 simultaneous requests.
- Implemented as an async semaphore in the UI's translation logic.
- Progress updates: `"Translating 5/20..."` as each request completes.

### Retry with Backoff

- Failed requests retry up to 3 times with exponential backoff (1s, 2s, 4s).
- If a request fails all retries, it is skipped — original text preserved for that node.
- Warning shown at completion: `"Done — 18/20 translated (2 failed)"`.

### Rate Limiting

- Minimum 200ms delay between request starts (floor enforced by the concurrency pool).
- On 429 (rate limited) response: pause all requests for 5 seconds before resuming.

### Cancel Support

- Translate button becomes "Cancel" during translation.
- Cancelling aborts remaining requests — already-applied translations stay, un-translated nodes keep original text.

---

## 5. UI Layout

Panel width: 320px, height: ~480px. Top to bottom:

1. **Scope** — existing scope indicator, unchanged
2. **Language** — "From" and "To" dropdowns, side by side
3. **Translate button** — dynamic label, doubles as Cancel during translation
4. **Progress/status area** — existing status div
5. **Duplicate checkbox** — "Duplicate before translating", default checked
6. **Revert button** — secondary style (outline), appears after translation completes, disabled when no snapshot
7. **Settings section** — collapsible disclosure triangle, contains provider dropdown + API key input
8. **Footer** — "Powered by {provider}", updates dynamically

### Styling

- Maintains existing Figma-native look: Inter font, `#18A0FB` primary, light greys.
- Settings section collapsed by default to keep UI clean.

---

## Architecture Notes

- **No new files** — all changes within `code.ts` and `ui.html`.
- **Message protocol** additions between UI and sandbox:
  - `translate` message now includes `sourceLang`, `targetLang`, `provider`, `duplicate` fields
  - New `revert` message type (UI → sandbox)
  - New `snapshot-ready` message type (sandbox → UI, enables revert button)
  - New `get-settings` / `settings` messages for loading persisted provider/language/key state
- **Font mapping** — existing Noto Sans JP weight-mapping logic generalises to a CJK font map:
  - Japanese → Noto Sans JP
  - Korean → Noto Sans KR
  - Chinese (Simplified) → Noto Sans SC
  - Chinese (Traditional) → Noto Sans TC
  - All other languages → original fonts preserved (Latin scripts generally work as-is)
