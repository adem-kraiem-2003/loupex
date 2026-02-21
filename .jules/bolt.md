## 2026-02-21 - [Search Page Optimization]
**Learning:** Fetching all products and filtering client-side in the Search Results page is a massive bottleneck as the catalog grows. The API already supports `search` (regex) and `limit` parameters.
**Action:** Always prefer server-side filtering for search results to reduce bandwidth and client CPU usage.

## 2026-02-21 - [Component Stability]
**Learning:** Even with `React.memo`, components like `ProductCard` will re-render if passed inline arrow functions in props.
**Action:** Use `useCallback` for navigation handlers in parent components to maintain stable references.
