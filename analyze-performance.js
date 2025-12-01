#!/usr/bin/env node

/**
 * Script d'analyse détaillée de performance Lighthouse
 * Affiche les problèmes spécifiques causant le mauvais score
 */

const chromeLauncher = require('chrome-launcher');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

const DEFAULT_URL = 'http://localhost:3000';
const TARGET_URL = process.argv[2] || DEFAULT_URL;

async function analyzePerformance() {
  let chrome = null;

  try {
    log('\n' + '='.repeat(70), 'cyan');
    log('🔍 ANALYSE DÉTAILLÉE DE PERFORMANCE LIGHTHOUSE', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    log(`URL analysée: ${TARGET_URL}`, 'cyan');
    log('🔧 Lancement de Chrome...', 'cyan');

    // Importer lighthouse
    const lighthouse = (await import('lighthouse')).default;

    // Lancer Chrome
    chrome = await chromeLauncher.launch({ 
      chromeFlags: ['--headless=new', '--no-sandbox'] 
    });

    const options = {
      port: chrome.port,
      output: 'json',
      onlyCategories: ['performance'],
    };

    log('⏳ Exécution des tests Lighthouse...', 'yellow');
    const runnerResult = await lighthouse(TARGET_URL, options);

    if (!runnerResult || !runnerResult.lhr) {
      throw new Error('Aucun rapport généré');
    }

    const report = runnerResult.lhr;
    const performance = report.categories.performance;

    log('\n' + '='.repeat(70), 'cyan');
    log('📊 SCORE GLOBAL', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const score = Math.round(performance.score * 100);
    const scoreColor = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';
    log(`Performance Score: ${score}/100`, scoreColor);

    // Métriques principales
    log('\n' + '='.repeat(70), 'cyan');
    log('⏱️  MÉTRIQUES CRITIQUES', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const metrics = [
      { key: 'first-contentful-paint', name: 'First Contentful Paint (FCP)', threshold: 1800 },
      { key: 'largest-contentful-paint', name: 'Largest Contentful Paint (LCP)', threshold: 2500 },
      { key: 'first-input-delay', name: 'First Input Delay (FID)', threshold: 100 },
      { key: 'cumulative-layout-shift', name: 'Cumulative Layout Shift (CLS)', threshold: 0.1 },
      { key: 'total-blocking-time', name: 'Total Blocking Time (TBT)', threshold: 200 },
      { key: 'speed-index', name: 'Speed Index', threshold: 3400 }
    ];

    metrics.forEach(({ key, name, threshold }) => {
      const audit = report.audits[key];
      if (audit) {
        const value = audit.displayValue || audit.numericValue || 'N/A';
        let color = 'green';
        if (audit.numericValue && audit.numericValue > threshold) {
          color = 'red';
        }
        log(`${name.padEnd(35)}: ${value.toString().padEnd(15)} (idéal < ${threshold})`, color);
      }
    });

    // Opportunités d'optimisation (les trucs qui coûtent le plus)
    log('\n' + '='.repeat(70), 'cyan');
    log('💡 OPPORTUNITÉS D\'OPTIMISATION (Par Impact)', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const opportunities = report.categories.performance.auditRefs
      .filter(ref => report.audits[ref.id].details?.type === 'opportunity')
      .map(ref => ({
        id: ref.id,
        title: report.audits[ref.id].title,
        description: report.audits[ref.id].description,
        savings: report.audits[ref.id].metricSavings || {},
        score: report.audits[ref.id].score,
        displayValue: report.audits[ref.id].displayValue,
        details: report.audits[ref.id].details
      }))
      .filter(opp => opp.score !== null && opp.score !== 1)
      .sort((a, b) => (b.savings.ms || 0) - (a.savings.ms || 0));

    opportunities.slice(0, 10).forEach((opp, idx) => {
      const savings = opp.savings.ms || 0;
      log(`\n${idx + 1}. ${opp.title}`, 'yellow');
      log(`   Impact: ${Math.round(savings)}ms`, 'red');
      log(`   ${opp.displayValue || opp.description}`, 'gray');

      // Détails spécifiques
      if (opp.details && opp.details.items) {
        opp.details.items.slice(0, 3).forEach(item => {
          if (item.url) {
            log(`   • ${item.url}`, 'gray');
          } else if (item.transfer) {
            log(`   • ${item.transfer}`, 'gray');
          }
        });
      }
    });

    // Diagnostics (problèmes détectés)
    log('\n' + '='.repeat(70), 'cyan');
    log('🐛 DIAGNOSTICS (Problèmes Détectés)', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const diagnostics = report.categories.performance.auditRefs
      .filter(ref => report.audits[ref.id].details?.type === 'diagnostic')
      .map(ref => ({
        id: ref.id,
        title: report.audits[ref.id].title,
        score: report.audits[ref.id].score,
        displayValue: report.audits[ref.id].displayValue,
        description: report.audits[ref.id].description
      }))
      .filter(diag => diag.score !== null && diag.score !== 1);

    if (diagnostics.length === 0) {
      log('✅ Aucun diagnostic d\'erreur détecté!', 'green');
    } else {
      diagnostics.forEach((diag, idx) => {
        log(`\n${idx + 1}. ${diag.title}`, 'yellow');
        log(`   ${diag.displayValue || diag.description}`, 'gray');
      });
    }

    // Ressources non utilisées
    log('\n' + '='.repeat(70), 'cyan');
    log('♻️  RESSOURCES NON UTILISÉES', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const unusedAudits = [
      'unused-css-rules',
      'unused-javascript',
      'unminified-css',
      'unminified-javascript'
    ];

    unusedAudits.forEach(auditId => {
      const audit = report.audits[auditId];
      if (audit && audit.score !== null && audit.score !== 1) {
        log(`\n⚠️  ${audit.title}`, 'yellow');
        log(`   ${audit.displayValue || audit.description}`, 'gray');
      }
    });

    // Temps de chargement des ressources
    log('\n' + '='.repeat(70), 'cyan');
    log('📦 RESSOURCES PRINCIPALES', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const resourceAudits = [
      'modern-image-formats',
      'offscreen-images',
      'render-blocking-resources',
      'third-party-summary',
      'font-display'
    ];

    resourceAudits.forEach(auditId => {
      const audit = report.audits[auditId];
      if (audit && audit.score !== null) {
        const color = audit.score === 1 ? 'green' : 'yellow';
        const icon = audit.score === 1 ? '✅' : '⚠️ ';
        log(`${icon} ${audit.title}`, color);
        if (audit.displayValue) {
          log(`   ${audit.displayValue}`, 'gray');
        }
      }
    });

    // Recommandations
    log('\n' + '='.repeat(70), 'cyan');
    log('✨ TOP 5 RECOMMANDATIONS D\'OPTIMISATION', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const recommendations = [
      {
        priority: 1,
        title: 'Optimiser les images',
        description: 'Convertir en WebP, réduire taille, lazy loading',
        impact: 'Moyen-Élevé'
      },
      {
        priority: 2,
        title: 'Code splitting & Lazy loading',
        description: 'Diviser les bundles JS, charger routes à la demande',
        impact: 'Élevé'
      },
      {
        priority: 3,
        title: 'Réduire CSS/JS non utilisé',
        description: 'Tree-shaking, purger CSS inutilisé',
        impact: 'Moyen'
      },
      {
        priority: 4,
        title: 'Minification et compression',
        description: 'Gzip, Brotli, uglify JS/CSS',
        impact: 'Moyen'
      },
      {
        priority: 5,
        title: 'Defer scripts tiers',
        description: 'Analytics, ads, tracking avec stratégie async/defer',
        impact: 'Moyen'
      }
    ];

    recommendations.forEach(rec => {
      log(`\n${rec.priority}. ${rec.title}`, 'cyan');
      log(`   Description: ${rec.description}`, 'gray');
      log(`   Impact estimé: ${rec.impact}`, 'yellow');
    });

    // Résumé
    log('\n' + '='.repeat(70), 'cyan');
    log('📋 RÉSUMÉ', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    log(`Score actuel: ${score}/100`, scoreColor);
    log(`Opportunités détectées: ${opportunities.length}`, 'yellow');
    log(`Problèmes diagnostiqués: ${diagnostics.length}`, 'yellow');
    log(`Impact total potentiel: ${opportunities.reduce((acc, o) => acc + (o.savings.ms || 0), 0)}ms`, 'cyan');

    log('\n✅ Rapport généré avec succès!\n', 'green');

  } catch (error) {
    log(`\n❌ Erreur: ${error.message}`, 'red');
    if (error.message.includes('ECONNREFUSED')) {
      log('\n💡 Le serveur Next.js n\'est pas actif.', 'yellow');
      log('   Lancez-le avec: npm run dev', 'yellow');
    }
    process.exit(1);
  } finally {
    if (chrome) {
      await chrome.kill();
    }
  }
}

analyzePerformance();
