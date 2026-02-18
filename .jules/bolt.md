## 2025-05-15 - SPA Navigation Anti-patterns
**Learning:** Using `window.location.href` or plain `<a>` tags for internal navigation in Next.js causes full page reloads, losing application state and significantly increasing transition time. This is especially impactful in global components like the Header or common views like the Empty Cart.
**Action:** Always prefer `<Link>` from `next/link` or `router.push` from `next/navigation` for internal transitions to leverage SPA features and prefetching.

## 2025-05-15 - Stable Prop References in Lists
**Learning:** Passing inline-calculated arrays (like tags or colors) to memoized components (like `ProductCard`) in a list causes them to re-render even if the underlying data hasn't changed.
**Action:** Use `useMemo` to pre-calculate stable lists of transformed data for mapped components, ensuring that prop references remain identical between renders if the source data hasn't changed.
