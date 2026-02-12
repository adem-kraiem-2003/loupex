# Bolt's Performance Journal

## 2025-05-15 - Stabilizing ProductCard re-renders
**Learning:** In list-heavy pages (Category, Search), `ProductCard` components were re-rendering on every parent update because they received new inline arrow functions as props. Standardizing prop signatures to take `id` allowed parents to pass stable `useCallback` references.
**Action:** Always prefer `(id: string) => void` for callbacks in shared list items to enable effective memoization.

## 2025-05-15 - IntersectionObserver Churn in LazyProductCard
**Learning:** Passing a new options object to `useIntersectionObserver` on every render caused the observer to be destroyed and recreated, impacting scroll performance.
**Action:** Use a stable constant for intersection options outside the component.
