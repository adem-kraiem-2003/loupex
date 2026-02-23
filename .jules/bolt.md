## 2025-05-23 - [Header Search Optimization & SPA Navigation]
**Learning:** In complex components like Headers that remain mounted across routes, using controlled inputs with useState for search fields causes the entire header (and its subcomponents) to re-render on every keystroke. This increases main thread work during a high-frequency interaction (typing).
**Action:** Use uncontrolled inputs with `useRef` for search fields where the value is only needed on submission. This eliminates typing-induced re-renders.

**Learning:** Standard `<a>` tags for internal navigation in Next.js bypass client-side routing, causing full page reloads. This resets the React state, kills the "SPA feel", and increases TBT/LCP on every navigation.
**Action:** Always prefer Next.js `<Link>` for internal navigation. Standardized `MobileHeader`, `MobileMenu`, and `EmptyCart` to use `<Link>`.
