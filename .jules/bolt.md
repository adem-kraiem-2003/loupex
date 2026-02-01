## 2025-05-14 - [Product Grid & Carousel Optimizations]
**Learning:** Rendering all images in a product carousel for every card in a large grid is a major DOM bottleneck. Also, using `map().join()` for ID comparison in `React.memo` is inefficient due to string allocations.
**Action:** Use conditional rendering in carousels to only show the active image when not hovering. Use loop-based comparisons for stable ID checks in memoized components. Always ensure callbacks passed to memoized components are wrapped in `useCallback`.
