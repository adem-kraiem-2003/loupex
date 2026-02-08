## 2025-05-24 - Stable Callback Pattern for Lists
**Learning:** Inline arrow functions passed to memoized children in loops (like ProductCard in ProductGrid) cause unnecessary re-renders because they are recreated on every parent render.
**Action:** Refactor child component props to accept 'id' in callbacks, allowing the parent to pass a single stable memoized function reference to all items in the list.

## 2025-05-24 - Efficient ID Comparison in Memo
**Learning:** Using 'map().join()' for ID comparison in 'memo' custom comparators is O(N) and allocates new strings on every render.
**Action:** Use a manual loop to compare IDs in the array, which is faster and avoids string allocations.
