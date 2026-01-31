## 2025-01-31 - [Server-side data fetching for Home Page]
**Learning:** Migrating from client-side `useEffect` waterfalls to Server Component parallel fetching significantly reduces TBT and LCP. In Next.js, use `Promise.all` in async Server Components to fetch all necessary data upfront and pass it as props to Client Components to avoid redundant hydration fetches.
**Action:** Always check for `useEffect` fetch patterns on high-traffic pages and replace them with Server-side data fetching + ISR where possible.
