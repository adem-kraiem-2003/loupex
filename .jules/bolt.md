## 2025-05-22 - [Optimized Home Page SSR & Direct DB Access]
**Learning:** Migrating from client-side useEffect fetching to Server Components with direct MongoDB access significantly improves LCP by eliminating the API waterfall and internal network overhead. Using unstable_cache with revalidate tags allows for high performance while maintaining data freshness.
**Action:** Always prefer Server Components for initial data fetching. Use normalizeProduct helpers to ensure MongoDB documents are JSON-serializable for Client Components.
