## 2025-05-22 - [Optimizing custom memo comparators]
**Learning:** Using `map().join(',')` for ID comparison in a custom `memo` comparator is an anti-pattern. While it correctly identifies if the list content changed, it is O(N) in time and space due to string and array creation, which can be slow for large lists.
**Action:** Use a simple length check followed by a loop to compare IDs individually. This is O(N) in time but O(1) in space and avoids object allocation.

## 2025-05-22 - [Stabilizing callback references]
**Learning:** Wrapping a component in `React.memo` is ineffective if parent components pass inline arrow functions as callbacks, as these are recreated on every render.
**Action:** Update child component prop signatures to accept an identifier (e.g., `id`) in their callbacks. This allows parents to pass a single, stable `useCallback` reference that is shared across all instances in a list, effectively enabling memoization.
