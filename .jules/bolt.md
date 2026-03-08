## 2025-03-08 - Rendering Optimization for Lists and Inputs
**Learning:** In high-frequency UI elements like search inputs, `useRef` (uncontrolled) is superior to `useState` to prevent entire-tree re-renders on every keystroke. For lists like `ProductGrid`, custom `memo` comparators using ID loops are more performant than `JSON.stringify` or `.join(',')` on large sets.
**Action:** Prefer `useRef` for search inputs that only need the value on submission. Always pass stable callback references to list items and let the item pass its ID back to the handler.
