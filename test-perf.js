#!/usr/bin/env node

/**
 * Script simplifié de test de performance
 * Utilise Lighthouse en CLI plutôt que l'API
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const util = require('util');

const execPromise = util.promisify(exec);

// Couleurs
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

const DEFAULT_URL = 'http://localhost:3000';
const TARGET_URL = process.argv[2] || DEFAULT_URL;

async function runLighthouse() {
  try {
    log('\n' + '='.repeat(70), 'cyan');
    log('🚀 TEST DE PERFORMANCE & ACCESSIBILITÉ - Next.js', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    log(`🔍 Vérification de l'URL: ${TARGET_URL}`, 'cyan');

    // Attendre que le serveur soit prêt
    log('⏳ Attente du serveur...', 'yellow');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outputFile = `lighthouse-report-${timestamp}.json`;
    const htmlFile = `rapport-performance-${timestamp}.html`;

    log(`📊 Lancement de Lighthouse pour: ${TARGET_URL}`, 'cyan');

    // Lancer Lighthouse en CLI avec rapport JSON et HTML
    const command = `npx lighthouse "${TARGET_URL}" --output=json --output=html --output-path="${outputFile}" --chrome-flags="--headless=new" --view`;

    const { stdout, stderr } = await execPromise(command, { 
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024
    });

    if (stderr && !stderr.includes('Warning')) {
      log(`\n⚠️  Avertissements:\n${stderr}`, 'yellow');
    }

    // Lire le rapport JSON
    const reportPath = outputFile.replace('.json', '');
    const jsonReportPath = `${reportPath}.json`;
    
    if (fs.existsSync(jsonReportPath)) {
      const report = JSON.parse(fs.readFileSync(jsonReportPath, 'utf8'));
      const scores = report.categories;

      log('\n' + '='.repeat(70), 'cyan');
      log('📊 RÉSULTATS LIGHTHOUSE', 'blue');
      log('='.repeat(70) + '\n', 'cyan');

      const metrics = [
        ['Performance', scores.performance?.score * 100],
        ['Accessibility', scores.accessibility?.score * 100],
        ['Best Practices', scores['best-practices']?.score * 100],
        ['SEO', scores.seo?.score * 100]
      ];

      metrics.forEach(([name, score]) => {
        const color = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';
        const icon = score >= 80 ? '✅' : score >= 50 ? '⚠️ ' : '❌';
        log(`${icon} ${name.padEnd(20)} ${Math.round(score)}/100`, color);
      });

      // Métriques de performance détaillées
      if (report.audits) {
        log('\n📈 Métriques de performance:', 'cyan');
        
        const metricKeys = [
          { key: 'first-contentful-paint', name: 'First Contentful Paint (FCP)' },
          { key: 'largest-contentful-paint', name: 'Largest Contentful Paint (LCP)' },
          { key: 'cumulative-layout-shift', name: 'Cumulative Layout Shift (CLS)' },
          { key: 'total-blocking-time', name: 'Total Blocking Time (TBT)' }
        ];

        metricKeys.forEach(({ key, name }) => {
          const audit = report.audits[key];
          if (audit) {
            log(`  • ${name}: ${audit.displayValue || 'N/A'}`, 'gray');
          }
        });
      }

      log('\n' + '='.repeat(70), 'cyan');
      log(`✅ Rapport généré: ${jsonReportPath}`, 'green');
      log(`✅ Rapport HTML: ${reportPath}.html`, 'green');
      log('='.repeat(70) + '\n', 'cyan');

    } else {
      log('\n❌ Impossible de lire le rapport Lighthouse', 'red');
    }

  } catch (error) {
    log(`\n❌ Erreur: ${error.message}`, 'red');
    
    if (error.message.includes('ECONNREFUSED')) {
      log('\n💡 Le serveur Next.js ne semble pas actif.', 'yellow');
      log('   Lancez-le avec: npm run dev', 'yellow');
    }
    
    process.exit(1);
  }
}

// Lancer le test
runLighthouse();
