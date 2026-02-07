## 2025-05-22 - [Optimizing the Product Grid rendering pipeline]
**Learning:** Documented performance optimizations in e-commerce apps often claim to be implemented but might be missing or regressed. Always verify 'claimed' optimizations in files like `PERFORMANCE_OPTIMIZATIONS_APPLIED.md` against the actual code.
**Action:** Before starting new optimizations, perform a quick 'audit' of existing performance-critical components (Cards, Grids, Carousels) to ensure their memoization and reference stabilization logic is intact.

## 2025-05-22 - [Reference stabilization in IntersectionObservers]
**Learning:** Passing inline objects to hooks that use them in dependency arrays (like `useIntersectionObserver`) causes constant recreation of expensive browser objects (observers).
**Action:** Always move static configuration objects outside the component or wrap them in `useMemo`.
