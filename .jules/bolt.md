## 2025-11-26 - Home Page SSR Hydration with Direct DB Access
**Learning:** Transitioning from client-side `useEffect` fetching to Server Component SSR with direct MongoDB access significantly improves performance by eliminating internal API network overhead and reducing Total Blocking Time (TBT).
**Action:** Always prefer direct DB access in Server Components for public data fetching, and use the `initialData` pattern in client hooks to enable immediate hydration.

## 2025-11-26 - MongoDB Serialization for Client Components
**Learning:** MongoDB documents (ObjectIds and Dates) must be normalized to plain JSON-serializable objects (strings) before being passed from Server Components to Client Components to avoid Next.js serialization errors.
**Action:** Use a `normalizeProduct` helper in the data access layer to handle these conversions.
