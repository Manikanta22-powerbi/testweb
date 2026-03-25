# Abstract Search & Details Feature — Enhancement Plan

Add abstract ID search to the existing PMT Tools portal. When a user searches for an abstract ID, the hero section displays abstract-level details. No rebuild — extend and integrate into the current codebase.

## Proposed Changes

### New Files

---

#### [NEW] `js/mockdata.js` — Mock Data Layer

Generate ~40 abstract records with realistic linked data across 5 datasets:
- `ABSTRACT_DATA` — 40 records with Abstract ID, Draft ID, Project ID, title, description, health status, dates, PM info, S1 tickets
- `DRAFT_DATA` — Draft records linked by Draft ID
- `PROJECT_MASTER` — Project master linked by Project ID
- `STATUS_HISTORY` — Change log entries per abstract (most recent change, health transitions)
- `TOOL_LINKS` — Tool-specific URL configs

Normalized lookup: `getAbstractById(id)` returns one clean object.

---

#### [NEW] `js/config.js` — Configuration Objects

| Config | Purpose |
|--------|---------|
| `displayFieldsConfig` | Field labels, order, visibility, formatting for hero details |
| `toolLinkConfig` | Deep link support per tool (base URL, supports deep link, ID pattern) |
| `statusColorConfig` | Health badge colors: Red, Amber, Green, Blue |
| `searchSourceConfig` | Searchable datasets + primary key mapping |

---

#### [NEW] `js/abstractSearch.js` — Search & Lookup

- Normalized `getAbstractById(id)` — returns single flat abstract object
- `searchAbstracts(query)` — returns matching abstracts for autosuggest
- `getLatestChange(abstractId)` — returns most recent status_history entry
- `buildDeepLink(toolConfig, abstractId)` — returns context-aware URL

---

#### [NEW] `js/heroManager.js` — Hero State Manager

Manages 3 states of the hero section:
1. **Default** — original welcome content
2. **Result** — abstract details in description-style layout
3. **No Result** — clean "not found" message with clear button

Uses `displayFieldsConfig` for rendering fields, `statusColorConfig` for health badges.

---

### Modified Files

---

#### [MODIFY] [js/quicklinks.js](file:///Users/girisaimanikantadara/Desktop/PMT%20folder/js/quicklinks.js)

- Import `toolLinkConfig` to support deep linking
- When an abstract is active (stored in global state), clicking a tool card opens `baseUrl + abstractId` if deep link is supported
- Falls back to normal base URL otherwise

---

#### [MODIFY] [js/app.js](file:///Users/girisaimanikantadara/Desktop/PMT%20folder/js/app.js)

- Wire search bar to abstract search (on Enter key or input)
- Add clear search button handler
- Add autosuggest dropdown logic
- Track current abstract context in app state
- Store recent searches in localStorage

---

#### [MODIFY] [css/styles.css](file:///Users/girisaimanikantadara/Desktop/PMT%20folder/css/styles.css)

Add styles for:
- Abstract details layout (label-value pairs)
- Health status badges (Red/Amber/Green/Blue)
- No-result hero state
- Autosuggest dropdown
- Clear search button
- Last-updated subtle text
- Recent searches dropdown

---

#### [MODIFY] [index.html](file:///Users/girisaimanikantadara/Desktop/PMT%20folder/index.html)

- Add search clear button icon next to search input
- Add autosuggest dropdown container below search bar
- Update hero section with containers for all 3 states
- Add last-updated text element in hero

---

## Script Load Order

```html
<script src="js/auth.js"></script>
<script src="js/config.js"></script>
<script src="js/mockdata.js"></script>
<script src="js/abstractSearch.js"></script>
<script src="js/heroManager.js"></script>
<script src="js/quicklinks.js"></script>
<script src="js/mylinks.js"></script>
<script src="js/notes.js"></script>
<script src="js/reminders.js"></script>
<script src="js/notifications.js"></script>
<script src="js/app.js"></script>
```

## Verification Plan

1. Load dashboard — verify default welcome hero appears
2. Search for valid Abstract ID (e.g. `ABS-001`) — verify hero switches to details view
3. Verify all configured fields appear with correct labels and values
4. Verify health status badge shows correct color
5. Verify "Last updated" text appears at bottom-right of hero
6. Clear search — verify hero returns to default welcome
7. Search invalid ID — verify "No results found" state appears
8. Click Jira while abstract is open — verify deep link URL includes abstract ID
9. Click a tool without deep link support — verify normal URL opens
10. Test autosuggest dropdown with partial ID
11. Verify all existing features still work (tabs, My Links, Notes, dark mode)
