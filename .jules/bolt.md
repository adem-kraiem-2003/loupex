## 2026-03-09 - [IntersectionObserver optimization]
**Learning:** `IntersectionObserver` was being recreated on every render because the `options` object was defined inline in `useIntersectionObserver` call.
**Action:** Use primitive values (like stringified threshold or individual properties) in the `useEffect` dependency array of the hook, and define static options outside components.

## 2026-03-09 - [Product metadata pre-calculation]
**Learning:** Repetitively calling utility functions like `generateProductTags` inside a `.map()` during render can be expensive for large lists.
**Action:** Use `useMemo` to pre-calculate all necessary metadata for the list once when the data changes.

## 2026-03-09 - [Stable callback references]
**Learning:** Passing inline arrow functions as callbacks to memoized components (like `ProductCard`) breaks memoization.
**Action:** Standardize callbacks to accept `id` as an argument, allowing parent components to pass a single stable function reference (wrapped in `useCallback`).
