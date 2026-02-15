# Bolt's Performance Journal ⚡

## 2025-05-14 - Optimizing Product List Rendering Stability
**Learning:** Object literals passed as props or options (like in `useIntersectionObserver`) trigger re-renders or re-creations of observers if not properly handled. Custom `memo` comparators using `map().join()` for ID lists are O(n) but have high overhead due to string allocations.
**Action:** Always decompose object options into primitives in `useEffect` dependency arrays. Use loop-based ID comparison in `memo` comparators for high-frequency list components. Stabilize callback references in parent components to enable effective `React.memo` in children.

## 2025-05-14 - ProductCarousel Typo and DOM Management
**Learning:** The component `productcasserool.tsx` (typo for carousel) uses opacity transitions. Unmounting inactive images breaks these transitions.
**Action:** Maintain images in DOM with visibility/opacity toggles for CSS transitions, but use `loading="lazy"` to keep initial load efficient.
