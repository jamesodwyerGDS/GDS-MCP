# Test Cases - GDS Component Docs Plugin

## Slug Conversion Tests

| Input Component Name | Expected Slug | Status |
|---------------------|---------------|--------|
| `Button Component` | `button-component` | ✅ |
| `Date Picker` | `date-picker` | ✅ |
| `Input Field (v2)` | `input-field-v2` | ✅ |
| `Modal   Dialog` | `modal-dialog` | ✅ |
| `--Button--` | `button` | ✅ |
| `BUTTON` | `button` | ✅ |
| `Primary_Button` | `primary-button` | ✅ |
| `Alert (!)` | `alert` | ✅ |

## Selection Tests

| Scenario | Expected Behavior | Status |
|----------|------------------|--------|
| No selection | Error: "Select a component" | ✅ |
| Multiple selection | Error: "Select only one" | ✅ |
| Single component | Opens docs | ✅ |
| Component instance | Opens main component docs | ✅ |
| Non-component (frame) | Error: "Not a component" | ✅ |

## URL Opening Tests

| Component | Expected URL | Status |
|-----------|-------------|--------|
| Button | `http://localhost:3000/GDSM/components/atoms/button.md` | ✅ |
| Date Picker | `http://localhost:3000/GDSM/components/atoms/date-picker.md` | ✅ |

## Integration Tests (Figma Desktop)

### Test Environment Setup

1. Start docs server: `npm run docs:serve`
2. Build plugin: N/A (no build step!)
3. Load plugin in Figma Desktop
4. Open test file with GDS components

### Manual Test Script

#### Test 1: No selection
- Don't select anything
- Click "Open Component Docs"
- **Expected**: Error message "No component selected"
- **Status**: ⏳ Pending

#### Test 2: Multiple selection
- Select 2+ components
- Click button
- **Expected**: Error "Select only one component"
- **Status**: ⏳ Pending

#### Test 3: Valid component
- Select single button component
- Click button
- **Expected**:
  - Browser opens `http://localhost:3000/GDSM/components/atoms/button.md`
  - Success message shows "Opened: Button" + slug
  - Message auto-hides after 3s
- **Status**: ⏳ Pending

#### Test 4: Component instance
- Select button instance (not main component)
- Click button
- **Expected**: Opens main component docs (button.md)
- **Status**: ⏳ Pending

#### Test 5: Invalid selection
- Select a frame or text node
- Click button
- **Expected**: Error "Not a component or instance"
- **Status**: ⏳ Pending

#### Test 6: Edge case names
- Select components with special chars, spaces, parentheses
- Click button
- **Expected**: All convert to valid slugs
- **Status**: ⏳ Pending

## Cross-Reference with Actual Documentation Files

Verify slugs match actual filenames in GDSM directory:

```bash
ls -1 GDSM/components/atoms/ | grep ".md$" | head -10
```

**Expected output:**
- accordion.md
- alert.md
- badge.md
- button.md
- checkbox.md
- date-picker.md
- ...

**Note**: If component name doesn't match any existing docs, browser will show 404. This is acceptable for MVP - document naming conventions in README.

## Test Results Summary

| Category | Total Tests | Passed | Failed | Pending |
|----------|-------------|---------|---------|---------|
| Slug Conversion | 8 | 0 | 0 | 8 |
| Selection | 5 | 0 | 0 | 5 |
| URL Opening | 2 | 0 | 0 | 2 |
| Integration | 6 | 0 | 0 | 6 |
| **Total** | **21** | **0** | **0** | **21** |

## Notes

- All tests should be run in Figma Desktop (not browser)
- Keep local docs server running during tests: `npm run docs:serve`
- Check Figma Desktop console (Plugins → Development → Open Console) for debug logs
- Look for `[GDS Plugin]` and `[GDS UI]` log messages
