## 2025-05-15 - [Home Page SSR Hydration]
**Learning:** Moving data fetching from a client-side `useEffect` hook to a Server Component using direct MongoDB access significantly reduces LCP and eliminates the initial loading spinner. By passing `initialData` to a hydrated Client Component, we maintain interactivity without redundant network calls.
**Action:** Use the pattern of Server Component (fetch) -> Client Component (props) -> Custom Hook (hydration) for all main landing pages to optimize performance and SEO.
