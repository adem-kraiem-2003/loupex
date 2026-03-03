## 2025-05-14 - Server-Side Hydration for Home Page
**Learning:** Transitioning the Home page from client-side fetching to SSR with direct MongoDB access and `unstable_cache` eliminates the network waterfall and the initial loading spinner. Direct database access is significantly faster than hitting internal API routes via `fetch`.
**Action:** Prefer SSR with hydration for landing pages and critical routes. Use `normalizeProduct` to safely serialize MongoDB documents for Client Components.
