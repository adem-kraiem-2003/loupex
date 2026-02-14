## 2025-05-15 - SSR Data Fetching for Home Page
**Learning:** Transitioning from client-side `useEffect` waterfalls to server-side data fetching significantly improves LCP and SEO. Using direct MongoDB access instead of internal `fetch` to API routes reduces network overhead and eliminates the need for `NEXT_PUBLIC_API_URL` during server-side execution.
**Action:** Prefer fetching initial page data in Server Components and passing it to Client Components as `initialData` to improve perceived performance and eliminate loading states.
