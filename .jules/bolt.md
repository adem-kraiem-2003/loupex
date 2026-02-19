## 2025-05-15 - [SSR Hydration & Direct DB Access]
**Learning:** Moving from client-side fetching to SSR hydration for the Home page significantly improves LCP by eliminating the initial loading skeleton and network waterfalls. Using direct MongoDB access instead of internal fetch calls to API routes reduces network overhead and avoids DNS/HTTP latency on the server.
**Action:** Always prefer server-side data fetching for initial page content. Implement a `normalizeProduct` helper to handle MongoDB-specific types (ObjectId, Date) before passing data to Client Components.

## 2025-05-15 - [ISR for Performance]
**Learning:** Using Incremental Static Regeneration (`revalidate`) on frequently accessed but relatively static pages like Home provides the best of both worlds: ultra-fast response times from the cache and eventual consistency for data updates.
**Action:** Use `export const revalidate = X;` in Server Components for public-facing catalog pages.
