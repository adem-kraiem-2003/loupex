## 2025-05-14 - SSR Hydration with Direct Database Access for Home Page

**Learning:** Transitioning from client-side `useEffect` fetching to SSR hydration significantly improves perceived performance and SEO. By using direct MongoDB access (via `clientPromise`) in Server Components and wrapping the fetch logic in `unstable_cache`, we eliminate internal API network overhead and leverage Next.js caching more effectively.

**Action:** When optimizing page load times, prioritize SSR data fetching for above-the-fold content. Ensure Client Hooks (like `useHomeData`) support an `initialData` parameter to populate state immediately during hydration, avoiding redundant client-side requests and preventing "flash of loading state".
