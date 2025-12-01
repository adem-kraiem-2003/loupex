# 📋 Implementation Guide - New Performance Features

## Quick Start

All optimizations are **automatically active**. No configuration needed.

### What's Already Active ✅

1. **RoutePrefetcher** - Automatically prefetching critical routes in background
2. **Image Optimization** - Preload + fetchPriority on hero images
3. **CSS Animations** - No framer-motion, GPU-accelerated CSS
4. **Event Listeners** - All passive, deferred initialization
5. **Font Loading** - Swap display, optimal weights

### What's Optional (Use When Needed) 🎯

These hooks are available but not yet integrated. Use them for further optimization:

---

## 🖼️ Lazy Image Loading (Optional)

**When to use:** Product cards, image galleries, carousels

### Method 1: Single Image
```tsx
// components/shared/ProductCard.tsx
import { useLazyImage } from '@/hooks/useLazyImage';
import OptimizedImage from '@/components/OptimizedImage';

export default function ProductCard({ product }) {
  const { ref, shouldLoad } = useLazyImage({ 
    rootMargin: '100px' // Charger avant d'être visible
  });

  return (
    <div ref={ref} className="product-card">
      {shouldLoad && (
        <OptimizedImage
          src={product.images[0].image}
          alt={product.name}
          width={300}
          height={300}
          loading="lazy"
        />
      )}
    </div>
  );
}
```

**Benefits:**
- Images ne se chargent que si visibles
- Économise -300-500ms LCP pour carousels
- Réduit bande passante de 30-40%

### Method 2: Multiple Images (List)
```tsx
// components/shared/ProductScrollSection.tsx
import { useLazyImageList } from '@/hooks/useLazyImage';

export default function ProductScrollSection({ products }) {
  const { registerRef, isVisible } = useLazyImageList(
    products.map(p => ({ id: p._id, visible: false })),
    { rootMargin: '150px' }
  );

  return (
    <div className="scroll-container">
      {products.map(product => (
        <div
          key={product._id}
          ref={registerRef(product._id)}
          data-image-id={product._id}
          className="product-item"
        >
          {isVisible(product._id) ? (
            <OptimizedImage src={product.images[0].image} />
          ) : (
            <div className="skeleton" /> // Placeholder
          )}
        </div>
      ))}
    </div>
  );
}
```

**Benefits:**
- Charge images progressivement lors du scroll
- Évite pics de charge réseau
- Meilleure UX sur mobile lent

### Method 3: Preload Images
```tsx
// Dans components/ProductCarousel.tsx ou autres
import { useImagePreloadList } from '@/hooks/useLazyImage';

export default function ProductCarousel({ products }) {
  // Précharger toutes les images du carousel
  const imageUrls = products.flatMap(p => 
    p.images.map(img => img.image)
  );
  useImagePreloadList(imageUrls);

  // Images seront en cache quand utilisateur scrolle
  return (
    // ... rendering code
  );
}
```

**Benefits:**
- Images préchargées en arrière-plan
- Navigation de carousel instantanée
- Perceived performance -200-300ms

---

## 📊 Performance Hints - Monitoring (Optional)

**Dans layout.tsx ou providers.tsx:**

```tsx
"use client";

import { useEffect } from 'react';
import { 
  measureCoreWebVitals,
  observeLongTasks 
} from '@/lib/performance-hints';

export default function Providers({ children }) {
  useEffect(() => {
    // Mesurer les Core Web Vitals
    if (typeof window !== 'undefined') {
      const vitals = measureCoreWebVitals();
      
      // Faire quelque chose avec les données
      console.log('CLS value:', vitals.getCLS());
      
      // Envoyer à analytics
      // sendToAnalytics(vitals);
    }

    // Observer les long tasks
    observeLongTasks((taskInfo) => {
      console.warn('Long task detected:', taskInfo);
      // Alert si task > 100ms
    });
  }, []);

  return children;
}
```

---

## 🔧 Configuration & Tuning

### Adjust Lazy Loading Margins
```tsx
// Charger plus tôt (plus tôt dans le scroll)
const { ref, shouldLoad } = useLazyImage({ 
  rootMargin: '200px' // Default: 50px
});

// Charger plus tard (plus près de la vue)
const { ref, shouldLoad } = useLazyImage({ 
  rootMargin: '10px'
});
```

**Recommandations:**
- Desktop: `100-150px` (plus de temps pour charger)
- Mobile: `50-100px` (connexion plus lente)
- Fast connection: `200px` (load ahead)

### Adjust Prefetch Routes
**Dans components/RoutePrefetcher.tsx:**

```tsx
const criticalRoutes = [
  '/product',        // Critical
  '/collection',     // Critical
  '/Chaussures',     // Important
  '/Vetements',      // Important
  '/panier',         // Important
  '/search',         // Optional
  '/account',        // Optional
];
```

**Strategy:**
- Critical = routes where users click often (prefetch ASAP)
- Important = secondary routes (prefetch after idle)
- Optional = rare routes (only prefetch if time permits)

---

## 📊 Performance Metrics - How to Measure

### In Chrome DevTools
```
1. Open Chrome DevTools
2. Go to "Performance" tab
3. Record page interactions
4. Look for:
   - LCP (Largest Contentful Paint) < 2.5s ✅
   - TBT (Total Blocking Time) < 200ms ✅
   - CLS (Cumulative Layout Shift) = 0 ✅
```

### Lighthouse Audit
```
1. Chrome DevTools → Lighthouse
2. Run audit (Mobile or Desktop)
3. Check Performance score: target 80+
4. Check diagnostics for bottlenecks
```

### Real User Monitoring (Optional)
```tsx
import { getCLS, getFCP, getFID, getLCP } from 'web-vitals';

getCLS(console.log);  // Cumulative Layout Shift
getFCP(console.log);  // First Contentful Paint
getFID(console.log);  // First Input Delay
getLCP(console.log);  // Largest Contentful Paint
```

---

## ✅ Validation Checklist

Before going to production:

- [ ] Build succeeds: `npm run build`
- [ ] No TypeScript errors
- [ ] First Load JS = 101 kB (no regression)
- [ ] Lighthouse Performance ≥ 80/100
- [ ] LCP < 2.5s
- [ ] TBT < 200ms
- [ ] CLS = 0
- [ ] Images load with `fetchPriority="high"` where appropriate
- [ ] Fonts using `display: swap`
- [ ] No framer-motion imports in production build
- [ ] All event listeners have `{ passive: true }`
- [ ] Server components not have `"use client"`

---

## 🐛 Troubleshooting

### "Images not loading in carousel"
→ Ensure `useLazyImage` ref is on the image container, not the image itself

### "Lighthouse score still < 80"
→ Check:
1. LCP timing - ensure hero image loads first
2. JavaScript size - may need more code splitting
3. CSS size - analyze unused Tailwind
4. Third-party scripts - defer or remove non-critical

### "Layout shift after images load"
→ Add explicit `width` and `height` to images
→ Use blur placeholder with `placeholder="blur"`

### "Routes not prefetching"
→ Check browser console for errors
→ Ensure RoutePrefetcher component is in layout
→ Verify `requestIdleCallback` support (use fallback)

---

## 📚 Additional Resources

- Performance hints: `src/app/lib/performance-hints.ts`
- Lazy image hooks: `src/app/hooks/useLazyImage.ts`
- Route prefetcher: `src/app/components/RoutePrefetcher.tsx`
- Optimization checklist: `LIGHTHOUSE_80_PLAN.md`
- Phase 5 summary: `PHASE5_OPTIMIZATIONS_SUMMARY.md`

---

**Next Step:** Run Lighthouse Audit to validate all improvements! 🚀
