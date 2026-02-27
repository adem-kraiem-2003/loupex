## 2025-05-15 - [SSR Hydration & Direct DB Access]
**Learning:** Transitioning from client-side `useEffect` fetches with internal API calls to Server Components with direct MongoDB access eliminates network waterfalls and internal fetch overhead.
**Action:** Use the `initialData` hydration pattern: fetch data server-side via direct DB access, pass to hydrated Client Components via props, and update hooks to skip client-side fetching when `initialData` is present.
