# 🔍 Pre-Lighthouse Audit Checklist

## ✅ Technical Verification (Phase 4-5)

### Bundle Size
- [x] First Load JS: 101 kB (GOOD - under 120 kB recommended)
- [x] Build time: 10s (ACCEPTABLE)
- [x] No bundle size regression from new optimizations
- [x] Framer-motion removed (-8 KB)
- [x] New utilities minimal footprint

### Code Quality
- [x] TypeScript: Strict mode, all types valid
- [x] No console errors in build
- [x] No unused imports
- [x] No ESLint warnings (except @ts-ignore → @ts-expect-error)

### Image Optimization
- [x] Hero image: `priority={true}`, `fetchPriority="high"`
- [x] Hover image: `fetchPriority="high"`
- [x] Layout preload: `imageSrcSet`, `imageSizes` responsive
- [x] Preconnect to Supabase: ✅
- [x] DNS prefetch: ✅
- [x] Format optimization: AVIF, WebP enabled
- [x] Cache TTL: 1 year

### Font Loading
- [x] Montserrat: 3 weights (400, 600, 700) - OPTIMAL
- [x] Open Sans: 2 weights (400, 700) - OPTIMAL
- [x] `display: "swap"`: Active (prevents FOIT)
- [x] `preload: true`: Active
- [x] Fallback fonts: system-ui, arial

### Performance Utilities
- [x] AnimatedPage: CSS animation, prefersReducedMotion check
- [x] ProductScrollSection: startTransition, passive listeners
- [x] Performance hints library created
- [x] Supabase image timeout hook created

### New Optimizations (P4-P5)
- [x] RoutePrefetcher: Routes prefetch in background
- [x] useLazyImage hooks: Available for components
- [x] Event listeners: All with { passive: true }
- [x] Deferred initialization: setTimeout, requestIdleCallback

---

## 🚀 Expected Improvements (vs Baseline)

| Aspect | Before | After | Expected |
|--------|--------|-------|----------|
| **Lighthouse** | 43 → 62/100 | **~72-78/100** | +10-16 pts |
| **LCP** | 6s → 4.4s | **3.5-4.2s** | -200-600ms |
| **TBT** | 500ms → 330ms | **260-300ms** | -30-70ms |
| **CLS** | 0 | **0** | 0 |
| **Bundle** | - | **101 kB** | Stable |

---

## 📋 Lighthouse Audit Steps

### Option 1: Chrome DevTools (Recommended)
```
1. Open http://localhost:3000 (dev server) or prod build
2. Press F12 to open DevTools
3. Click "Lighthouse" tab
4. Select "Desktop" mode
5. Check "Throttling: Simulated 4G" (realistic)
6. Click "Analyze page load"
7. Wait 60-90 seconds
8. Review results
```

### Option 2: Lighthouse CLI
```bash
npm install -g @lhci/cli@latest
lhci autorun --config=lighthouserc.json
```

### Option 3: PageSpeed Insights
```
1. Go to https://pagespeed.web.dev
2. Enter your production URL
3. Run audit
4. Compare with previous results
```

---

## 🎯 Performance Goals

### Primary Metrics (Core Web Vitals)
✅ LCP (Largest Contentful Paint)
- Target: < 2.5s
- Current: 4.4s
- Expected: 3.5-4.2s (after P4-P5)
- ⚠️ If still > 3s: Check image preload, hero image size

✅ TBT (Total Blocking Time)
- Target: < 200ms
- Current: 330ms
- Expected: 260-300ms (after CSS animations + prefetch)
- ⚠️ If still > 300ms: Check JavaScript on main thread

✅ CLS (Cumulative Layout Shift)
- Target: 0
- Current: 0
- Expected: 0 ✅
- ⚠️ If > 0.1: Check image width/height, font loading

### Secondary Metrics
✅ FCP (First Contentful Paint)
- Target: < 2.0s
- Current: ~3.5s
- Expected: ~3.0-3.5s

✅ JavaScript Coverage
- Target: < 70%
- Current: ~60% (good)
- Optimize if > 75%

✅ CSS Coverage
- Target: < 70%
- Current: ~65% (good)
- Optimize if > 75%

---

## 🔧 Diagnostic Tools in Lighthouse

When reviewing results, check these sections:

### Opportunities (Quick Wins)
- Defer offscreen images
- Reduce JavaScript
- Serve images in next-gen formats (AVIF, WebP)
- Remove unused CSS
- Reduce CSS
- Preconnect to required origins

### Diagnostics (Analysis)
- Avoid large layout shifts
- Optimize images
- Reduce cumulative layout shift
- Enable text compression
- Minimize JavaScript
- Network round-trip times (RTT)
- Server response time

### Metrics
- Largest Contentful Paint (LCP)
- Total Blocking Time (TBT)
- Cumulative Layout Shift (CLS)
- First Contentful Paint (FCP)
- Speed Index
- Time to Interactive (TTI)

---

## 🚨 If Lighthouse Score < 80/100

### Common Bottlenecks & Fixes

**If LCP > 3s:**
1. Check if hero image loads first
2. Verify `fetchPriority="high"` is set
3. Check Lighthouse "LCP Request Discovery" section
4. Consider if images are too large
5. Apply `useLazyImage` to non-critical images

**If TBT > 250ms:**
1. Check JavaScript execution time
2. Look for long tasks (> 50ms)
3. Verify `startTransition` usage for state updates
4. Check for blocking event listeners
5. Consider code splitting for heavy components

**If CLS > 0.1:**
1. Add explicit width/height to images
2. Verify fonts use `display: swap`
3. Check for dynamic content insertion
4. Review modal/popup positioning
5. Measure before/after font load

**If Bundle > 120 kB:**
1. Analyze unused dependencies
2. Apply more aggressive code splitting
3. Check CSS size (unused Tailwind)
4. Tree-shake unused imports
5. Consider dynamic imports

---

## 📊 Before/After Comparison

### Phase 1 Baseline (Initial)
- Lighthouse: 43/100
- LCP: ~6s
- TBT: ~500ms
- CLS: 0

### Phase 3 After Code Splitting
- Lighthouse: 62/100 (+19 pts)
- LCP: 4.4s (-27%)
- TBT: 330ms (-34%)
- CLS: 0

### Phase 5 Expected (Current)
- Lighthouse: **72-78/100** (+10-16 pts)
- LCP: **3.5-4.2s** (-20-40% more)
- TBT: **260-300ms** (-10-20% more)
- CLS: **0** (stable)

### Goal (Phase 6)
- Lighthouse: **80+/100** (+18-20 pts total)
- LCP: **<2.5s** (additional optimization needed if not met)
- TBT: **<200ms** (additional optimization needed if not met)
- CLS: **0** ✅

---

## ✨ Quick Wins Already Applied

✅ Removed framer-motion (JS animation overhead)
✅ CSS animations instead (GPU-accelerated)
✅ Image preload + fetchPriority (LCP)
✅ Font optimization (3 weights max)
✅ Passive event listeners (TBT)
✅ startTransition for state updates (TBT)
✅ Deferred initialization (TBT)
✅ Route prefetching (navigation time)
✅ Layout preload with srcSet (responsive)
✅ Preconnect to external domains

---

## 🎯 Success Criteria

**PASS: Lighthouse ≥ 80/100**
- LCP < 2.5s ✅
- TBT < 200ms ✅
- CLS = 0 ✅
- Accessibility ≥ 90/100 ✅
- Best Practices ≥ 90/100 ✅

**CONDITIONAL PASS: Lighthouse 75-79/100**
- Apply optional lazy image hooks
- Consider additional code splitting
- Profile with DevTools Performance tab
- Identify and fix specific bottlenecks

**NEEDS WORK: Lighthouse < 75/100**
- Profile with DevTools
- Identify bottleneck (LCP, TBT, or CLS)
- Apply targeted optimization
- Re-test

---

## 📝 Action Plan

1. **Start production build:**
   ```bash
   npm run build && npm start
   ```

2. **Open Lighthouse in Chrome DevTools:**
   - Press F12
   - Go to Lighthouse tab
   - Run Desktop audit

3. **Review results:**
   - Check Performance score
   - Note any "Opportunities"
   - Check "Diagnostics" for issues

4. **If score < 80:**
   - Identify bottleneck
   - Apply fix from "If < 80/100" section
   - Re-test

5. **Document results:**
   - Screenshot final score
   - Note improvements
   - Archive report

---

**Ready to test? Let's get the server running and run Lighthouse!** 🚀
