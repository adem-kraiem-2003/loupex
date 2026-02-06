# Bolt's Performance Journal - Loupex

## 2025-05-22 - Optimizing Product Grid Rendering Pipeline

**Learning:**
In large lists like product grids, the "re-render ripple effect" is often caused by non-memoized callbacks (closures) being passed as props. Standard `React.memo` (shallow comparison) fails here because these closures have new references on every render of the parent.

Additionally, using `.map().join(',')` for ID comparison in `React.memo` custom comparators creates unnecessary string allocations and garbage collection pressure on every render attempt.

**Action:**
1. Use `useCallback` for navigation and action handlers in parent components.
2. Implement custom `React.memo` comparators in leaf components that intentionally ignore function props (callbacks) if they are known to be stable in their functional behavior.
3. Use simple `for` loops for array ID comparisons in mémorised components to avoid string allocation overhead.
4. Extract constant objects (like IntersectionObserver options) outside components to prevent hook dependencies from triggering on every render.
