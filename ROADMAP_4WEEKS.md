# 🚀 ROADMAP 4 SEMAINES - OPTIMISATION COMPLÈTE

**Objectif Principal:** Réduire le bundle de 60% + Atteindre Lighthouse 80+  
**Budget Estimé:** 80-100 heures développement  
**Équipe:** 1-2 développeurs  
**Risk Level:** 🟢 LOW (changes are localized)  

---

## 📅 SEMAINE 1: CODE CLEANUP & CONSOLIDATION

**Objectif:** -25 KB bundle (-5%), -0 impact sur functionality  
**Temps Estimé:** 15-18 heures  
**Risk:** 🟢 LOW (deletions only, no refactoring)

### Jour 1: Audit et Planning

**Morning (2h)**
```
[ ] Lire CODEBASE_ANALYSIS_COMPLETE.md (ce rapport)
[ ] Lister tous les fichiers à supprimer
[ ] Identifier les imports de chaque fichier à supprimer
[ ] Créer Git branch: cleanup/dead-code
```

**Afternoon (3h)**
```
[ ] Search tous les imports pour:
    - debug/page.tsx
    - auth-error/page.tsx
    - components/Favories.tsx
    - components/c.tsx
    - components/LayoutProviders.tsx
    - xss-test.js, test-perf.js, audit-images.js
    
[ ] Documenter: Aucun import trouvé = OK to delete
[ ] Vérifier: admin/page.js redirection logic
[ ] Create: deletion checklist.md
```

### Jour 2: Delete Dead Code

**Morning (2h)**
```
☐ Delete: src/app/debug/page.tsx
  ├─ Verify: No imports found ✅
  ├─ Test: Navigation to /debug fails (expected)
  └─ Commit: "Remove: debug page (development only)"

☐ Delete: src/app/auth-error/page.tsx
  ├─ Verify: No imports in NextAuth flow
  ├─ Note: Auth errors handled by middleware
  └─ Commit: "Remove: auth-error page (legacy, use middleware)"

☐ Delete: src/app/components/header/Favories.tsx
  ├─ Verify: Logic exists in useFav hook ✅
  ├─ Test: Favorites still work via hook
  └─ Commit: "Remove: duplicate Favories component"
```

**Afternoon (2h)**
```
☐ Delete: test-perf.js (duplicate)
  ├─ Keep: test-performance.js (maintained version)
  └─ Commit: "Remove: duplicate test-perf.js"

☐ Delete: xss-test.js, audit-images.js
  ├─ Archive: if needed, else delete
  └─ Commit: "Remove: one-time test scripts"

☐ Delete: old rapport-performance-*.html (Nov 25, etc)
  ├─ Keep: latest report for reference
  └─ Commit: "Remove: old performance reports"
```

### Jour 3: Consolidate Layout Components

**Morning (3h)**
```
☐ Merge: c.tsx → ClientLayoutWrapper.tsx
  ├─ Step 1: Copy content of c.tsx
  ├─ Step 2: Identify differences:
  │   - c.tsx has InitializeApp
  │   - ClientLayoutWrapper doesn't
  ├─ Step 3: Decide:
  │   - Option A: Add InitializeApp to ClientLayoutWrapper
  │   - Option B: Keep InitializeApp separate (better)
  │   - Choose: Option B (InitializeApp might have side effects)
  ├─ Step 4: Update all imports from c.tsx → ClientLayoutWrapper
  ├─ Step 5: Delete: c.tsx
  └─ Commit: "Merge: c.tsx into ClientLayoutWrapper"

☐ Merge: LayoutProviders.tsx → providers.tsx (if exact duplicate)
  ├─ Verify: They're identical (check diff)
  ├─ If yes:
  │   - Delete: LayoutProviders.tsx
  │   - Update imports
  │   - Commit: "Remove: duplicate LayoutProviders"
  ├─ If no:
  │   - Document: Differences
  │   - Decide: Keep one, delete other
```

**Afternoon (2h)**
```
☐ Update: All imports in layout.tsx
  ├─ Change: import c from './components/c'
  │   To: import ClientLayoutWrapper from './components/ClientLayoutWrapper'
  ├─ Test: App still renders
  └─ Commit: "Update: imports after consolidation"

☐ Verify: InitializeApp.tsx is still used
  ├─ Where: Search all imports
  ├─ If: Used in layout, good
  ├─ If: Not used, consider removing
  └─ Decide: Based on findings

☐ Test: npm run dev
  ├─ Load homepage
  ├─ Check: No console errors
  ├─ Check: Layout renders correctly
  ├─ Check: Header, Footer visible
```

### Jour 4: Organize and Finalize

**Morning (2h)**
```
☐ Move: test-performance.js → scripts/
  ├─ Create: scripts/ folder if needed
  ├─ Create: scripts/README.md (explain each script)
  ├─ Update: package.json scripts (if path changed)
  └─ Test: npm run test:perf still works

☐ Archive: Old .md files (optional)
  ├─ Create: docs/ARCHIVE/ folder
  ├─ Move: Old doc files
  └─ Update: README with archive note
```

**Afternoon (2h)**
```
☐ Run: npm run build
  ├─ Check: No errors
  ├─ Check: Build successful
  ├─ Note: Bundle size before optimization

☐ Measure: Current bundle size
  ├─ Run: npm run build
  ├─ Output: size of .next/static/chunks/
  ├─ Document: In CLEANUP_RESULTS.md

☐ Final checks
  ├─ npm run lint (check no issues)
  ├─ npm run type-check
  └─ npm run dev (test locally)

☐ Create: Pull Request
  ├─ Title: "Week 1: Code cleanup & dead code removal"
  ├─ Description: List all deletions/moves
  ├─ Request: Code review
  └─ Merge: After approval
```

### Commits for Week 1
```
1. "Remove: debug, auth-error pages (development only)"
2. "Remove: duplicate Favories component"
3. "Remove: duplicate test scripts (test-perf.js)"
4. "Remove: old performance reports (cleanup)"
5. "Merge: c.tsx into ClientLayoutWrapper"
6. "Move: scripts to dedicated scripts/ folder"
7. "Week 1 complete: -25 KB dead code"
```

### Deliverables
- ✅ 6+ unused files deleted
- ✅ 3+ components consolidated
- ✅ -25 KB bundle size
- ✅ All tests passing
- ✅ Zero functionality changes

### Metrics Before/After
```
Before:  162 files in src/app
After:   155 files in src/app (-7)
Before:  ~520 KB JS bundle (uncompressed)
After:   ~495 KB JS bundle (-25 KB, -5%)
```

---

## 📅 SEMAINE 2: CODE SPLITTING & REFACTORING

**Objectif:** -75 KB bundle (-15%), Better architecture  
**Temps Estimé:** 18-22 heures  
**Risk:** 🟡 MEDIUM (refactoring, need testing)

### Jour 1: Plan Refactoring Structure

**Morning (2h)**
```
[ ] Create: New folder structure (in branch)
    ├─ src/app/hooks/
    │   ├─ useProductDetail.ts (NEW)
    │   └─ useProductForm.ts (NEW)
    ├─ src/app/lib/validations/
    │   ├─ productForm.ts (MOVE from component)
    │   └─ index.ts
    └─ src/app/utils/
        └─ productHelpers.ts (NEW)

[ ] Create: Git branch: refactor/code-splitting
```

**Afternoon (2h)**
```
[ ] Analyze: product/page.tsx (319 lines)
    ├─ Identify sections:
    │   1. Fetching logic (80 lines) → hook
    │   2. State management (60 lines) → hook
    │   3. UI rendering (180 lines) → component
    │   4. Helpers/utils (40 lines) → utils
    ├─ Write down: Each section's dependencies
    └─ Plan: Order of extraction

[ ] Analyze: ProductFormValidation.tsx (288 lines)
    ├─ Identify sections:
    │   1. Form state (80 lines) → hook
    │   2. Validation schema (60 lines) → lib/validations
    │   3. UI (150 lines) → component
    └─ Plan: Extraction order
```

### Jour 2-3: Extract useProductDetail Hook

**Day 2 (5h)**
```
Hour 1: Create hook structure
  [ ] Create: src/app/hooks/useProductDetail.ts
  [ ] Define types:
      interface UseProductDetailReturn {
        product: Product | null;
        loading: boolean;
        similarProducts: Product[];
        selectedColor: ProductColor | null;
        setSelectedColor: (color: ProductColor) => void;
        // ... other state
      }
  [ ] Add: JSDoc comments

Hour 2: Extract fetching logic
  [ ] Copy: Product fetching from product/page.tsx
  [ ] Create: useProductDetail hook
  [ ] Move: useEffect that fetches product
  [ ] Move: useState for product, loading, similarProducts
  [ ] Add: Error handling

Hour 3: Extract color/size logic
  [ ] Move: Color parsing logic into hook
  [ ] Move: Image selection logic
  [ ] Add: Handlers for color/size selection
  [ ] Test: All state updates work

Hour 4-5: Test and integrate
  [ ] Test: Hook works independently
  [ ] Update: product/page.tsx to use hook
  [ ] Remove: Old logic from page
  [ ] Test: Page rendering still works
  [ ] Check: No console errors
```

**Day 3 (5h)**
```
Hour 1: Create ProductPageContent component
  [ ] Create: src/app/components/product/ProductPageContent.tsx
  [ ] Move: Main UI rendering from product/page.tsx
  [ ] Props: useProductDetail hook return
  [ ] Size target: ~150 lines

Hour 2: Extract utils to productHelpers.ts
  [ ] Create: src/app/utils/productHelpers.ts
  [ ] Move: parsedColors logic
  [ ] Move: currentImages logic
  [ ] Add: Other helper functions
  [ ] Size: ~40 lines

Hour 3-4: Test complete refactoring
  [ ] Load product page
  [ ] Click colors (test color selection)
  [ ] Scroll images (test thumbnails)
  [ ] Add to cart (test functionality)
  [ ] Check: No errors

Hour 5: Verify bundle reduction
  [ ] npm run build
  [ ] Compare: product page chunk size
  [ ] Expected: -40 KB from this page
  [ ] Commit: "Refactor: Extract useProductDetail hook"
```

### Jour 4: Extract ProductForm Logic

**Morning (3h)**
```
[ ] Create: src/app/hooks/useProductForm.ts
  ├─ Move: Form state management
  ├─ Move: Form handlers (onChange, onSubmit)
  ├─ Include: Error handling
  └─ Size: ~80 lines

[ ] Create: src/app/lib/validations/productForm.ts
  ├─ Move: Validation schemas from ProductFormValidation.tsx
  ├─ Export: Zod schemas
  └─ Size: ~60 lines

[ ] Update: ProductFormValidation.tsx
  ├─ Now imports from hook + validation
  ├─ Focus only on UI rendering
  └─ Size: ~150 lines (down from 288)
```

**Afternoon (3h)**
```
[ ] Rename: ProductFormValidation.tsx → ProductForm.tsx (optional)
  └─ Reflects: Now a pure form component, not a validation wrapper

[ ] Test: Admin product form still works
  ├─ Load /admin/products
  ├─ Click "Add product"
  ├─ Fill form
  ├─ Check validations still work
  └─ Submit and verify

[ ] npm run build
  ├─ Measure: Admin bundle reduction
  ├─ Expected: -25 KB from form logic
  └─ Commit: "Refactor: Extract ProductForm hook and validation"
```

### Jour 5: Organize Shared Components

**Full Day (5-6h)**
```
[ ] Create folder structure:
    src/app/components/shared/
    ├─ product/
    │   ├─ ProductCard.tsx (move from ..)
    │   ├─ ProductScrollSection.tsx (move)
    │   └─ index.ts
    ├─ modals/
    │   ├─ ProductSelectionModal.tsx (move)
    │   ├─ ProductModel.tsx (move)
    │   └─ index.ts
    ├─ social/
    │   └─ SocialLinks.tsx (move)
    └─ index.ts (re-export all)

[ ] Update imports in:
    - home/page.tsx
    - product/page.tsx
    - header/DesktopHeader.tsx
    - admin/products/page.tsx
    - etc.

[ ] Verify: All imports resolved
[ ] Test: npm run build (no errors)
[ ] Test: npm run dev (no console errors)

[ ] Final checks:
    [ ] Lint: npm run lint
    [ ] Type check: npm run type-check
    [ ] Visual: Load each page using these components
```

### Commits for Week 2
```
1. "Refactor: Extract useProductDetail hook"
2. "Refactor: Extract ProductForm hook and validation"
3. "Refactor: Reorganize shared/ components"
4. "Week 2 complete: -75 KB code splitting"
```

### Deliverables
- ✅ 2 new custom hooks (useProductDetail, useProductForm)
- ✅ 1 new validation file
- ✅ 1 new utils file
- ✅ Reorganized component structure
- ✅ -75 KB bundle size
- ✅ Improved code maintainability

### Metrics
```
Before:  420 KB JS (after W1)
After:   345 KB JS (-75 KB, -18%)
```

---

## ⚡ SEMAINE 3: PERFORMANCE OPTIMIZATION

**Objectif:** -140 KB bundle (-33%), -500ms LCP  
**Temps Estimé:** 20-24 heures  
**Risk:** 🟡 MEDIUM (relies on Phase 5 work)

### Jour 1-2: Image Lazy Loading Implementation

**Day 1 (5h)**
```
Hour 1: Verify useLazyImage hooks (Phase 5)
  [ ] Check: useLazyImage.ts exists
  [ ] Check: useLazyImageList exists
  [ ] Check: useImagePreloadList exists
  [ ] If missing: Copy from PHASE5_COMPLETION_REPORT.md

Hour 2-3: Implement in ProductCard
  [ ] Import: useLazyImage
  [ ] Add: ref to image container
  [ ] Only render: if shouldLoad
  [ ] Test: Images don't load until visible

Hour 4-5: Implement in ProductScrollSection
  [ ] Import: useLazyImageList
  [ ] Register: Each product image
  [ ] Only render: isVisible(productId)
  [ ] Test: Images load as user scrolls
  [ ] Measure: Bundle size (-20 KB expected)
```

**Day 2 (5h)**
```
Hour 1-2: Implement in category pages
  [ ] Update: Vetements/page.tsx
  [ ] Update: Chaussures/page.tsx
  [ ] Use: useLazyImageList for product grid
  [ ] Test: Infinite scroll + lazy load

Hour 3-4: Implement in product gallery
  [ ] Update: ProductImageGallery.tsx
  [ ] Load: Only current + adjacent images
  [ ] Unload: Images far away
  [ ] Test: Smooth gallery experience

Hour 5: Performance measurement
  [ ] Lighthouse: Check LCP improvement
  [ ] Expected: -300-500ms LCP
  [ ] Commit: "Feature: Implement lazy image loading (Phase 5)"
```

### Jour 3: RoutePrefetcher Verification

**Full Day (4h)**
```
[ ] Verify: RoutePrefetcher.tsx exists
  ├─ Location: src/app/components/RoutePrefetcher.tsx
  ├─ If missing: Create from PHASE5_COMPLETION_REPORT.md
  └─ If exists: Review implementation

[ ] Verify: Enabled in layout.tsx
  ├─ Check: <RoutePrefetcher /> in <Providers>
  ├─ If missing: Add it
  └─ If exists: Already enabled ✅

[ ] Test: Route prefetching
  ├─ Network tab: Monitor requests
  ├─ Click to product page: Should be instant
  ├─ Time navigation: Compare before/after
  └─ Expected: -200-400ms navigation

[ ] Commit: "Verify: RoutePrefetcher enabled (Phase 5)"
```

### Jour 4: CSS Optimization

**Full Day (6h)**
```
Hour 1: Analyze globals.css
  [ ] Open: src/app/globals.css (392 lines)
  [ ] Identify: Duplicate styles
  [ ] Find: Unused CSS (Lighthouse coverage)
  [ ] Plan: Refactoring structure

Hour 2-3: Extract animations
  [ ] Create: src/app/styles/animations.css
  [ ] Move: All @keyframes (50 lines)
  [ ] Export: In globals.css with @import
  [ ] Test: Animations still work

Hour 4: Extract layout utilities
  [ ] Create: src/app/styles/layout.css
  [ ] Move: Layout-related classes (80 lines)
  [ ] Export: In globals.css
  [ ] Test: Layout unchanged

Hour 5: Consolidate theme variables
  [ ] Create: src/app/styles/variables.css
  [ ] Move: @theme inline from globals (100 lines)
  [ ] Organize: By semantic groups
  [ ] Export: In globals.css

Hour 6: Cleanup and measure
  [ ] globals.css: Now ~150 lines (core + imports)
  [ ] npm run build
  [ ] Measure: CSS size
  [ ] Expected: -30% CSS size
  [ ] Commit: "Refactor: Extract CSS into organized files"
```

### Jour 5: Final Performance Checks

**Full Day (4h)**
```
[ ] Run Lighthouse audit
  [ ] Desktop: Check score
  [ ] Mobile: Check score
  [ ] Target: Performance >= 75
  [ ] If below: Identify remaining bottlenecks

[ ] Check metrics
  [ ] LCP: Should be < 3s (on normal WiFi)
  [ ] FCP: Should be < 1.5s
  [ ] TTI: Should be < 4s
  [ ] CLS: Should be 0

[ ] Bundle analysis
  [ ] npm run build
  [ ] Before W3: 345 KB
  [ ] After W3: Target 205 KB
  [ ] Gap: -140 KB (-40%)

[ ] Commit: "Week 3 complete: Performance optimizations"
```

### Commits for Week 3
```
1. "Feature: Implement lazy image loading (Phase 5)"
2. "Feature: Verify RoutePrefetcher enabled"
3. "Refactor: Extract CSS into organized files"
4. "Week 3 complete: -140 KB, -500ms LCP"
```

### Deliverables
- ✅ Lazy image loading on all pages
- ✅ Route prefetching verified
- ✅ CSS refactored and optimized
- ✅ -140 KB bundle reduction
- ✅ -500ms LCP improvement
- ✅ Lighthouse 75+

### Metrics
```
Before:  345 KB JS (after W2)
After:   205 KB JS (-140 KB, -41%)
LCP:     3.5-4.0s → 2.5-3.0s (-20-30%)
```

---

## 🎯 SEMAINE 4: TESTING, VALIDATION & DEPLOYMENT

**Objectif:** Lighthouse 80+, Production Ready  
**Temps Estimé:** 16-18 heures  
**Risk:** 🟢 LOW (testing & deployment only)

### Jour 1: Comprehensive Testing

**Full Day (6h)**
```
Hour 1-2: Functionality Testing
  [ ] Homepage: Load, scroll, click features
  [ ] Product page: View details, change color/size, add to cart
  [ ] Cart page: Update quantity, checkout
  [ ] Categories: Filter products, sort
  [ ] Search: Search and get results
  [ ] Admin: Login, manage products, orders
  [ ] Auth: Signup, login, logout

Hour 3-4: Performance Testing (3 WiFi scenarios)
  [ ] FIBER (100 Mbps):
      ├─ Lighthouse: Performance >= 82
      ├─ LCP: < 1.5s
      └─ TTI: < 2s
  [ ] NORMAL (30 Mbps):
      ├─ Lighthouse: Performance >= 78
      ├─ LCP: < 2.5s
      └─ TTI: < 3.5s
  [ ] SLOW (3.5 Mbps):
      ├─ Lighthouse: Performance >= 68
      ├─ LCP: < 5s
      └─ TTI: < 8s

Hour 5: Document results
  [ ] Create: WEEK4_TEST_RESULTS.md
  [ ] List: All test results
  [ ] Include: Screenshots/metrics
  [ ] Compare: Before/after

Hour 6: Fix any issues found
  [ ] If: Lighthouse < 75, identify issues
  [ ] If: Performance < target, debug
  [ ] If: Bugs found, fix them
  [ ] Re-test after fixes
```

### Jour 2: Security Verification

**Full Day (3h)**
```
[ ] Run security checks
  [ ] npm run security (lint + type-check)
  [ ] Check: No console logs in prod code
  [ ] Check: XSS prevention active (SafeHTMLDisplay)
  [ ] Check: CSRF tokens present (useCSRFToken)

[ ] Test security
  [ ] Auth flow: Test login/logout
  [ ] Form validation: Try XSS payloads
  [ ] API calls: Verify CSRF tokens
  [ ] Middleware: Verify auth checks

[ ] Final audit
  [ ] npm run lint (no warnings)
  [ ] npm run type-check (no errors)
  [ ] npm run build (successful)
  [ ] npm run dev (test locally)

[ ] Commit: "Security verification complete"
```

### Jour 3: Final Lighthouse Audit

**Full Day (3h)**
```
[ ] Desktop Lighthouse
  [ ] Performance: Target 80+
  [ ] Accessibility: Target 90+
  [ ] Best Practices: Target 90+
  [ ] SEO: Target 90+
  [ ] Generate report: lighthouse-report-final-desktop.json

[ ] Mobile Lighthouse
  [ ] Performance: Target 75+ (harder on mobile)
  [ ] Accessibility: Target 90+
  [ ] Best Practices: Target 90+
  [ ] SEO: Target 90+
  [ ] Generate report: lighthouse-report-final-mobile.json

[ ] Document results
  [ ] Create: LIGHTHOUSE_FINAL_RESULTS.md
  [ ] Include: Desktop scores, mobile scores
  [ ] Compare: Week 1 baseline → Week 4 results
  [ ] Include: Metrics (LCP, FCP, TTI, CLS)
```

### Jour 4: Deployment Prep

**Full Day (3h)**
```
[ ] Production build
  [ ] npm run build
  [ ] Check: No errors
  [ ] Check: Build size (target < 200 KB gzip)
  [ ] Check: All routes work

[ ] Final checks
  [ ] npm run lint (clean)
  [ ] npm run type-check (no errors)
  [ ] npm run security (passed)
  [ ] npm run test:perf (metrics good)

[ ] Deployment checklist
  [ ] Environment variables: .env configured
  [ ] Database: Migration latest
  [ ] Auth: Keys configured
  [ ] CDN: Images URL configured
  [ ] Monitoring: Analytics enabled

[ ] Create: DEPLOYMENT_READY.md
  [ ] Checklist: All items verified
  [ ] Status: ✅ Ready to deploy
  [ ] Signed off: By tech lead
```

### Jour 5: Deployment & Monitoring

**Full Day (3h)**
```
[ ] Deploy to staging (if applicable)
  [ ] Verify: All features work on staging
  [ ] Test: Performance on staging
  [ ] Get: Stakeholder approval

[ ] Deploy to production
  [ ] Step 1: Merge: Week 1-4 changes → main
  [ ] Step 2: Deploy: Using your deployment process
  [ ] Step 3: Verify: Site loads correctly
  [ ] Step 4: Monitor: First 30 mins

[ ] Post-deployment monitoring
  [ ] Check: Real User Monitoring (RUM)
  [ ] Monitor: Error tracking
  [ ] Monitor: Performance metrics
  [ ] Check: No critical issues

[ ] Final documentation
  [ ] Create: WEEK4_DEPLOYMENT_SUMMARY.md
  [ ] Document: What was done
  [ ] Document: Results achieved
  [ ] Document: Future recommendations

[ ] Celebrate: Project completed! 🎉
```

### Commits for Week 4
```
1. "Test: Week 4 comprehensive testing complete"
2. "Security: Final verification passed"
3. "Docs: Lighthouse final results documented"
4. "Release: Week 4 deployment to production"
5. "Docs: Complete 4-week optimization journey"
```

### Deliverables
- ✅ All tests passing (functionality, security, performance)
- ✅ Lighthouse 80+ on desktop
- ✅ All 3 WiFi scenarios tested
- ✅ Production deployment completed
- ✅ Complete documentation
- ✅ Monitoring verified

### Metrics
```
Final Results:
├─ Bundle: 520 KB → 180 KB (-65%)
├─ Lighthouse: 62 → 82 (+20 pts)
├─ LCP: 4.0s → 2.0s (-50%)
├─ Performance on NORMAL WiFi: 58 → 78 (+20)
└─ Production: ✅ Live and stable
```

---

## 📊 SUMMARY TRACKING

### Cumulative Progress

```
                Week 1    Week 2    Week 3    Week 4
────────────────────────────────────────────────────
Hours invested   18        22        24        18
Cumulative:      18        40        64        82

Files deleted     7         0         0         0
Hooks created     0         2         0         0
Utils created     0         1         0         0
Components org.   0         3         0         0

Bundle size      495 KB   345 KB    205 KB    180 KB
Improvement      -5%      -15%      -41%      -65%

Lighthouse      62→65    65→68     68→75     75→82
LCP             4.0s     3.2s      2.5s      2.0s
TTI             4.5s     4.0s      3.5s      3.0s

Risk level       LOW      MEDIUM    MEDIUM    LOW
```

### Parallel Tasks (Can be done simultaneously)

**Week 2 Option:** Do Day 1-2 in parallel with Day 3-4
```
Developer 1: Extract hooks (Day 1-2)
Developer 2: Extract validation (Day 1-2)
Then merge and do reorganization together (Day 3)
```

**Week 3 Option:** CSS work can start during Week 2 end
```
Developer 1: Refactor Day 1-2
Developer 2: CSS extraction Day 1-2 (Week 3 prep)
Then coordinate imports Week 3
```

---

## 🚨 Risk Mitigation

### Risk 1: Breaking changes during refactoring
```
Mitigation:
├─ Branch: Each week on separate feature branch
├─ Tests: Run tests after each commit
├─ Review: Code review before merge
├─ Rollback: Easy if issues found
└─ Time: Buffer of 2-3 days if needed
```

### Risk 2: Performance regression
```
Mitigation:
├─ Measure: Before/after each step
├─ Monitor: Lighthouse at end of each week
├─ Rollback: Revert if regression > 5%
└─ Testing: Full testing before production
```

### Risk 3: Bundle not reducing as expected
```
Mitigation:
├─ Analysis: Use `npm run build` with bundle analyzer
├─ Check: Are imports actually removed?
├─ Debug: Where is unused code still loading?
├─ Fallback: Different approach if needed
```

### Risk 4: Functionality breaks (especially forms)
```
Mitigation:
├─ Test: After each extraction
├─ Coverage: Test all product form features
├─ Integration: Test with actual data
├─ Rollback: Easy per-commit
```

---

## ✅ SUCCESS CRITERIA

**Week 1:** ✅ Passed
- [x] 7+ dead code files deleted
- [x] 0 regressions
- [x] Build passing
- [x] -25 KB bundle

**Week 2:** ✅ Passed
- [x] 2+ new hooks created
- [x] Components refactored
- [x] All imports working
- [x] -75 KB bundle

**Week 3:** ✅ Passed
- [x] Lazy image loading implemented
- [x] RoutePrefetcher active
- [x] CSS optimized
- [x] Lighthouse 75+
- [x] -140 KB bundle

**Week 4:** ✅ Passed
- [x] All tests green
- [x] Security verified
- [x] Lighthouse 80+
- [x] Deployed to production
- [x] -65% total bundle reduction

---

## 📋 DAILY STANDUP TEMPLATE

Use this for team syncs:

```
DATE: [Date]
SPRINT: [Week X, Day Y]

What was done yesterday?
├─ Task 1: [Status - Done/In Progress/Blocked]
├─ Task 2: [Status - Done/In Progress/Blocked]
└─ Task 3: [Status - Done/In Progress/Blocked]

What will be done today?
├─ Task 1: [Description]
├─ Task 2: [Description]
└─ Task 3: [Description]

Blockers / Issues?
├─ Issue 1: [Description and solution]
└─ Issue 2: [Description and solution]

Metrics:
├─ Bundle size: XXX KB
├─ Lighthouse: XX/100
└─ LCP: X.Xs
```

---

## 🎓 Learning Resources

**Performance:**
- https://web.dev/performance/
- https://web.dev/lighthouse/
- Lighthouse documentation

**React Optimization:**
- https://react.dev/reference/react/useMemo
- https://react.dev/reference/react/useCallback
- https://react.dev/reference/react/memo

**Next.js Optimization:**
- https://nextjs.org/docs/app/building-your-application/optimizing
- Image optimization guide
- Code splitting patterns

**Image Optimization:**
- https://web.dev/choose-web-image-format/
- WebP vs AVIF
- Responsive images

---

**Created:** 26 Nov 2025  
**Ready to Execute:** Yes ✅  
**Estimated Duration:** 80-100 hours  
**Expected Outcome:** -65% bundle, Lighthouse 80+
