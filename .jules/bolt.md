# Bolt's Performance Journal ⚡

## 2025-05-22 - [SSR Hydration Strategy for Home Page]
**Learning:** Initial page load was hindered by a client-side data waterfall (fetch in useEffect). Implementing SSR with direct MongoDB access and passing `initialData` to client hooks significantly improves LCP and eliminates the initial loading state ("loading flash").
**Action:** Always prefer pre-fetching data in Server Components and passing it to client-side hydrated hooks.

## 2025-05-22 - [Direct MongoDB Access vs Internal API]
**Learning:** Using `fetch('/api/...')` within Server Components (or server functions) is an anti-pattern in Next.js. It adds HTTP overhead and redundant JSON serialization.
**Action:** Use direct database access (e.g., via `clientPromise`) in server functions for maximum efficiency.

## 2025-05-22 - [MongoDB Serialization for Client Components]
**Learning:** MongoDB `ObjectId` and `Date` objects are not JSON-serializable and cause errors when passed from Server to Client Components.
**Action:** Use a `normalizeProduct` utility to convert these fields to `string` and `ISOString` before returning data from server functions.
