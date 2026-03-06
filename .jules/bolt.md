## 2025-11-26 - [Server-side search filtering]
**Learning:** Large product catalogs (even if partially cached) should never be filtered on the client if the backend already supports parameterized search. In this codebase, the `/api/products` route already had robust MongoDB regex filtering, making the client-side fetch-all-and-filter pattern a significant performance anti-pattern.
**Action:** Always check `src/app/api/products/route.js` (or similar) for existing query parameters (search, limit, category) before implementing client-side logic.
