# Bolt's Performance Journal ⚡

## 2025-05-15 - [Search Results Optimization]
**Learning:** The `SearchResultsPage` was performing redundant API calls on every query change and lacked the established performance patterns (metadata pre-calculation, lazy loading) used in `CategoryPage`.
**Action:** Consolidate data fetching to occur once per mount and use `useMemo` for filtering and metadata calculation. Implement `LazyProductCard` for below-the-fold content.
