## 2026-02-05 - [Server Component Migration & Direct DB Access]
**Learning:** Fetching from internal API routes (e.g., fetch('http://localhost:3000/api/...')) in Next.js Server Components is an anti-pattern. It adds network overhead and is fragile during build/ISR phases. Direct database access via a shared utility is faster and more reliable.
**Action:** Always prefer direct database access (using a shared client) in Server Components. Consolidate parallel fetching with Promise.all to eliminate waterfalls.
