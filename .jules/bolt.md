## 2025-05-15 - [React Hook Dependency Churn]
**Learning:** Passing object literals as dependencies to hooks (like `useIntersectionObserver`) or as props to memoized components causes unnecessary re-renders or effect re-runs because a new object reference is created on every render.
**Action:** Hoist static configuration objects outside of the component or use `useMemo`. Wrap navigation callbacks in `useCallback` when they are passed to memoized children.
