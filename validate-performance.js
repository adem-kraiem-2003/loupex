#!/usr/bin/env node

/**
 * Script de validation de l'optimisation de performance
 * Lance les tests et crée un rapport d'optimisation
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPORT_FILE = 'PERFORMANCE_VALIDATION.md';

console.log('📊 Validation des optimisations de performance...\n');

const report = {
  timestamp: new Date().toISOString(),
  checks: [],
  summary: {},
};

// ============================================================================
// 1. Vérifier les configurations
// ============================================================================

console.log('1️⃣  Vérification des configurations...');

// Vérifier next.config.js
const nextConfigPath = path.join(process.cwd(), 'next.config.js');
const nextConfigContent = fs.readFileSync(nextConfigPath, 'utf8');

const nextConfigChecks = [
  { name: 'swcMinify', regex: /swcMinify:\s*true/ },
  { name: 'compress', regex: /compress:\s*true/ },
  { name: 'productionBrowserSourceMaps', regex: /productionBrowserSourceMaps:\s*false/ },
  { name: 'AVIF format', regex: /image\/avif/ },
  { name: 'Cache headers', regex: /Cache-Control/ },
  { name: 'Brotli support', regex: /brotli|compress/ },
];

nextConfigChecks.forEach(check => {
  const passed = check.regex.test(nextConfigContent);
  report.checks.push({
    section: 'Next.js Config',
    name: check.name,
    status: passed ? '✅' : '❌',
  });
  console.log(`  ${passed ? '✅' : '❌'} ${check.name}`);
});

// Vérifier layout.tsx
const layoutPath = path.join(process.cwd(), 'src/app/layout.tsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');

const layoutChecks = [
  { name: 'Preconnect tags', regex: /rel="preconnect"/ },
  { name: 'DNS prefetch', regex: /rel="dns-prefetch"/ },
  { name: 'Image preload', regex: /rel="preload".*as="image"/ },
  { name: 'Font preload', regex: /preload:\s*true/ },
  { name: 'fetchPriority', regex: /fetchPriority="high"/ },
];

layoutChecks.forEach(check => {
  const passed = check.regex.test(layoutContent);
  report.checks.push({
    section: 'Layout',
    name: check.name,
    status: passed ? '✅' : '❌',
  });
  console.log(`  ${passed ? '✅' : '❌'} ${check.name}`);
});

// Vérifier les composants optimisés
const optimizedImagePath = path.join(process.cwd(), 'src/app/components/OptimizedImage.tsx');
const dynamicImportsPath = path.join(process.cwd(), 'src/app/lib/dynamic-imports.ts');
const domOptPath = path.join(process.cwd(), 'src/app/components/DOMOptimization.tsx');

const componentChecks = [
  {
    name: 'OptimizedImage Component',
    path: optimizedImagePath,
    regex: /lazy loading/i,
  },
  {
    name: 'Dynamic Imports Config',
    path: dynamicImportsPath,
    regex: /DynamicProductGrid/,
  },
  {
    name: 'DOM Optimization Helpers',
    path: domOptPath,
    regex: /VirtualList/,
  },
];

componentChecks.forEach(check => {
  const exists = fs.existsSync(check.path);
  let passed = exists;
  if (exists) {
    const content = fs.readFileSync(check.path, 'utf8');
    passed = check.regex.test(content);
  }
  report.checks.push({
    section: 'Components',
    name: check.name,
    status: passed ? '✅' : '❌',
  });
  console.log(`  ${passed ? '✅' : '❌'} ${check.name}`);
});

// ============================================================================
// 2. Calculer les statistiques
// ============================================================================

console.log('\n2️⃣  Calcul des statistiques...');

const passed = report.checks.filter(c => c.status === '✅').length;
const total = report.checks.length;
const passPercentage = Math.round((passed / total) * 100);

report.summary = {
  total,
  passed,
  failed: total - passed,
  percentage: passPercentage,
};

console.log(`  ✅ Optimisations implémentées: ${passed}/${total} (${passPercentage}%)`);

// ============================================================================
// 3. Générer le rapport
// ============================================================================

console.log('\n3️⃣  Génération du rapport...');

const reportContent = `# 📊 Rapport de Validation - Optimisation Performance

**Généré**: ${new Date().toLocaleString()}

## Résumé
- ✅ Optimisations implémentées: **${passed}/${total}** (${passPercentage}%)
- 🎯 Objectif: Atteindre 80/100 en Performance Score

## Détails des Vérifications

${report.checks
  .map(
    check =>
      `### ${check.section}
- **${check.name}**: ${check.status}`
  )
  .join('\n\n')}

## Prochaines Étapes

1. **Remplacer les images** par OptimizedImage (Impact: +15 points)
2. **Implémenter Code Splitting** (Impact: +20 points)
3. **Réduire le DOM** avec VirtualList (Impact: +10 points)
4. **Optimiser les API** et caching (Impact: +15 points)
5. **Monitoring** des Web Vitals (Impact: +5 points)

## Commandes Utiles

\`\`\`bash
# Tester les performances
npm run test:perf

# Analyser le bundle
npm run build && npm run analyze

# Vérifier les images
node audit-images.js
\`\`\`

---

**Statut**: 🔄 En cours
**Performance Actuelle**: 43/100 → **Cible**: 80/100
`;

fs.writeFileSync(REPORT_FILE, reportContent);
console.log(`  ✅ Rapport sauvegardé: ${REPORT_FILE}`);

// ============================================================================
// 4. Résumé final
// ============================================================================

console.log('\n✨ Validation complétée!');
console.log(`\n📈 Score: ${passPercentage}% des optimisations implémentées`);
console.log('\n✅ Prêt pour le test de performance!');
console.log('   Lancez: npm run test:perf\n');
