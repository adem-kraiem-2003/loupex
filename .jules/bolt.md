## 2025-05-15 - Home Page Data Fetching Optimization
**Learning:** Client-side data fetching in `useEffect` creates a waterfall that delays content rendering and worsens LCP (Largest Contentful Paint). Moving this to a Server Component allows fetching data during the initial request, delivering populated HTML to the user.
**Action:** Always prefer fetching initial page data in Server Components and passing it to Client Components as `initialData`. Use direct database access (e.g., via `clientPromise`) in Server Components instead of internal API calls to avoid extra HTTP overhead.
