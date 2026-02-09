# ⚡ Bolt's Performance Journal - Loupex

## 2025-05-22 - Callback Stability for List Rendering
**Learning:** In the Loupex codebase, many product list components (ProductGrid, SimilarProducts, ProductScrollSection) were using inline arrow functions to pass IDs to ProductCard callbacks. This effectively disabled React.memo for all product cards, causing complete list re-renders on any parent update.
**Action:** Refactored ProductCard to accept 'id' as an argument in its callbacks. Updated parent components to pass stable function references (via useCallback or direct props).

## 2025-05-22 - IntersectionObserver Overhead
**Learning:** Defining IntersectionObserver options as an object literal inside a component causes the observer to be recreated on every render if the hook includes the options in its dependency array.
**Action:** Hoist observer options outside the component or use useMemo to ensure reference stability.

## 2025-05-22 - Efficient ID Comparison in memo
**Learning:** Using `map(p => p._id).join(',')` in a custom memo comparator is expensive due to array allocations and string concatenation.
**Action:** Use a simple loop to compare IDs in order, which is O(n) and zero-allocation.

## 2025-05-22 - SPA Navigation for Performance
**Learning:** Some components were using `window.location.href` for navigation, causing full page reloads and losing application state.
**Action:** Prefer `useRouter` from 'next/navigation' for internal links to leverage Next.js SPA navigation and improve perceived performance.
