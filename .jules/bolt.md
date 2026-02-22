## 2025-05-15 - Stable Hook Dependencies for IntersectionObserver
**Learning:** Passing object literals or arrays as hook dependencies (like in useIntersectionObserver) causes effects to re-run on every render, even if the values are logically the same. This is a common performance bottleneck when used in components that render frequently, such as list items.
**Action:** Always destructure configuration objects and use primitive values in dependency arrays. For arrays like 'threshold', consider stable references or value-based keys (like join(',')) to ensure stability.
