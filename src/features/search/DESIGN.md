# Feature Design Spec: Global Search (`src/features/search/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for typography, tables and feedback states. The search field itself is described in `src/components/layouts/DESIGN.md`.

## 1. What Is Searched
- Issues (ID, title, description) and projects (key, name, description) in the active workspace.
- A result contains every word entered, in any order. Upper and lower case are the same.
- An exact ID comes first, then matches in the ID or title, then those that need the description. Issues are otherwise newest first.

## 2. Search Page (`/search?q=...`)
- The search is kept in the address, so it can be shared, reloaded and returned to.
- **Header:** `Search` and the number of results, announced to screen readers when it changes.
- **Projects**, then **Issues**, in the same tables as their own pages (`ProjectTable`, `IssueTable`). A section without results is left out.
- Choosing an issue opens its drawer on top of the results.
- Switching workspace repeats the search there.

## 3. States
- **No search yet:** Centered `Search` icon and what can be searched.
- **Loading:** Skeletons. Never claim there are no results before they are known.
- **No results:** Centered `SearchX` icon with advice.
- **Error:** `Try again`.

## 4. Backend Notes
- `searchService.search` becomes one API request. PostgreSQL full-text search can replace the word matching.
- Add paging or a limit there, since a workspace can have thousands of issues.
