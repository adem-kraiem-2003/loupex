## 2025-05-22 - [Cache Strategy: Bypassing browser cache in hooks]
**Learning:** Explicitly setting `cache: 'no-store'` in client-side `fetch` calls for public data (like products) is a performance anti-pattern when the API already provides proper `Cache-Control` headers. It forces redundant network requests and prevents the browser from optimizing repeat visits.
**Action:** Always check API response headers and prefer browser caching for read-only public data.

## 2025-05-22 - [DOM Optimization vs Transitions]
**Learning:** Attempting to reduce DOM size by unmounting non-visible elements in a carousel breaks CSS `transition-opacity` because the unmounted element cannot fade out and the newly mounted element might flicker.
**Action:** Use `visibility: hidden` or `opacity: 0` for small number of elements to preserve transitions, or use a specialized library for large virtualized lists.
