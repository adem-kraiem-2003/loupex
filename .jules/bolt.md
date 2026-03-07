## 2025-05-15 - [ProductCard Memoization]
**Learning:** React.memo on ProductCard was partially ineffective because parent components passed inline arrow functions as callbacks (onCardClick, onViewMore), causing new function references on every render.
**Action:** Standardized ProductCard callbacks to accept `id` as an argument. This allows parent components to pass a single stable `useCallback` reference to all cards, ensuring `React.memo` effectively prevents redundant re-renders.

## 2025-05-15 - [SPA Navigation]
**Learning:** Using `window.location.href` in a Next.js app causes full page reloads, losing SPA state and triggering expensive re-fetches and layout shifts.
**Action:** Always prefer `useRouter` from `next/navigation` for internal navigation to leverage Next.js optimizations and improve perceived performance.
