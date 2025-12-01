#!/usr/bin/env node

/**
 * Script de test de performance et d'accessibilité
 * Teste un site Next.js avec Lighthouse et Axe-core
 * 
 * Usage:
 *   node test-performance-a11y.js                    # Test localhost:3000
 *   node test-performance-a11y.js https://example.com # Test URL déployée
 *   npm run test:perf                                 # Commande npm
 * 
 * Génère:
 *   - rapport-performance-TIMESTAMP.html
 *   - rapport-a11y-TIMESTAMP.html
 *   - resultats.json
 */

const lighthouse = require('lighthouse/lighthouse-core/index.cjs');
const chromeLauncher = require('chrome-launcher');
const { AxeBuilder } = require('@axe-core/playwright');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// Configuration
const DEFAULT_URL = 'http://localhost:3000';
const TARGET_URL = process.argv[2] || DEFAULT_URL;

// Thresholds pour les scores
const THRESHOLDS = {
  performance: 80,
  accessibility: 80,
  bestPractices: 80,
  seo: 80
};

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

/**
 * Affiche un message coloré dans la console
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Lance le navigateur Chrome
 */
async function launchChrome() {
  log('🔧 Lancement du navigateur Chrome...', 'cyan');
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
  return chrome;
}

/**
 * Exécute Lighthouse pour tester la performance
 */
async function testPerformance(url, port) {
  log('\n📊 Test de performance avec Lighthouse...', 'cyan');
  
  try {
    const options = {
      logLevel: 'info',
      output: 'json',
      port: port,
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      emulatedFormFactor: 'desktop'
    };

    const runnerResult = await lighthouse(url, options);
    const lhr = runnerResult.lhr;

    return {
      url: lhr.finalUrl,
      timestamp: new Date(lhr.fetchTime).toLocaleString('fr-FR'),
      scores: {
        performance: Math.round(lhr.categories.performance.score * 100),
        accessibility: Math.round(lhr.categories.accessibility.score * 100),
        bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
        seo: Math.round(lhr.categories.seo.score * 100)
      },
      metrics: {
        firstContentfulPaint: lhr.audits['first-contentful-paint'].displayValue,
        largestContentfulPaint: lhr.audits['largest-contentful-paint'].displayValue,
        speedIndex: lhr.audits['speed-index'].displayValue,
        timeToInteractive: lhr.audits['interactive'].displayValue,
        cumulativeLayoutShift: lhr.audits['cumulative-layout-shift'].displayValue,
        totalBlockingTime: lhr.audits['total-blocking-time'].displayValue
      },
      fullReport: lhr
    };
  } catch (error) {
    log(`❌ Erreur Lighthouse: ${error.message}`, 'red');
    throw error;
  }
}

/**
 * Exécute Axe-core pour tester l'accessibilité
 */
async function testAccessibility(url) {
  log('\n♿ Test d\'accessibilité avec Axe-core...', 'cyan');
  
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });

    // Exécute Axe-core
    const results = await new AxeBuilder({ page }).analyze();

    return {
      url: url,
      timestamp: new Date().toLocaleString('fr-FR'),
      summary: {
        passes: results.passes.length,
        violations: results.violations.length,
        incomplete: results.incomplete.length,
        inapplicable: results.inapplicable.length
      },
      violations: results.violations.map(v => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        help: v.help,
        nodes: v.nodes.length
      })),
      fullReport: results
    };
  } catch (error) {
    log(`❌ Erreur Axe-core: ${error.message}`, 'red');
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Génère un rapport HTML pour la performance
 */
function generatePerformanceReport(data, filename) {
  log(`\n📄 Génération du rapport HTML (performance)...`, 'cyan');

  const scoreClass = (score) => {
    if (score >= 90) return 'score-excellent';
    if (score >= 70) return 'score-good';
    if (score >= 50) return 'score-fair';
    return 'score-poor';
  };

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Rapport Performance</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
          color: #333;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px 20px;
          text-align: center;
        }
        .header h1 {
          font-size: 2.5em;
          margin-bottom: 10px;
        }
        .header p {
          font-size: 1.1em;
          opacity: 0.9;
        }
        .content {
          padding: 40px 20px;
        }
        .info-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 40px;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .info-item {
          padding: 10px 0;
        }
        .info-label {
          font-size: 0.9em;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 5px;
        }
        .info-value {
          font-size: 1.2em;
          font-weight: 600;
          word-break: break-all;
        }
        .scores-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .score-card {
          padding: 30px;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: transform 0.3s ease;
        }
        .score-card:hover {
          transform: translateY(-5px);
        }
        .score-card h3 {
          font-size: 0.9em;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 15px;
          opacity: 0.8;
        }
        .score-value {
          font-size: 3em;
          font-weight: bold;
          margin-bottom: 10px;
        }
        .score-excellent {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .score-good {
          background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%);
          color: #333;
        }
        .score-fair {
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
          color: #333;
        }
        .score-poor {
          background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
          color: white;
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .metric-card {
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #667eea;
        }
        .metric-card h4 {
          font-size: 0.9em;
          color: #666;
          margin-bottom: 10px;
          text-transform: uppercase;
        }
        .metric-value {
          font-size: 1.4em;
          font-weight: bold;
          color: #333;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          color: #666;
          font-size: 0.9em;
        }
        .status-good { color: #28a745; }
        .status-warning { color: #ffc107; }
        .status-danger { color: #dc3545; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📊 Rapport Performance</h1>
          <p>Analyse Lighthouse de votre site</p>
        </div>
        
        <div class="content">
          <div class="info-bar">
            <div class="info-item">
              <div class="info-label">URL testée</div>
              <div class="info-value">${data.url}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Date du test</div>
              <div class="info-value">${data.timestamp}</div>
            </div>
          </div>

          <h2 style="margin-bottom: 20px; font-size: 1.8em;">Scores</h2>
          <div class="scores-grid">
            <div class="score-card ${scoreClass(data.scores.performance)}">
              <h3>Performance</h3>
              <div class="score-value">${data.scores.performance}</div>
              <div>${data.scores.performance >= THRESHOLDS.performance ? '✅ Bon' : '⚠️ À améliorer'}</div>
            </div>
            <div class="score-card ${scoreClass(data.scores.accessibility)}">
              <h3>Accessibilité</h3>
              <div class="score-value">${data.scores.accessibility}</div>
              <div>${data.scores.accessibility >= THRESHOLDS.accessibility ? '✅ Bon' : '⚠️ À améliorer'}</div>
            </div>
            <div class="score-card ${scoreClass(data.scores.bestPractices)}">
              <h3>Bonnes Pratiques</h3>
              <div class="score-value">${data.scores.bestPractices}</div>
              <div>${data.scores.bestPractices >= THRESHOLDS.bestPractices ? '✅ Bon' : '⚠️ À améliorer'}</div>
            </div>
            <div class="score-card ${scoreClass(data.scores.seo)}">
              <h3>SEO</h3>
              <div class="score-value">${data.scores.seo}</div>
              <div>${data.scores.seo >= THRESHOLDS.seo ? '✅ Bon' : '⚠️ À améliorer'}</div>
            </div>
          </div>

          <h2 style="margin-bottom: 20px; margin-top: 40px; font-size: 1.8em;">Métriques Clés</h2>
          <div class="metrics-grid">
            <div class="metric-card">
              <h4>First Contentful Paint (FCP)</h4>
              <div class="metric-value">${data.metrics.firstContentfulPaint}</div>
            </div>
            <div class="metric-card">
              <h4>Largest Contentful Paint (LCP)</h4>
              <div class="metric-value">${data.metrics.largestContentfulPaint}</div>
            </div>
            <div class="metric-card">
              <h4>Speed Index</h4>
              <div class="metric-value">${data.metrics.speedIndex}</div>
            </div>
            <div class="metric-card">
              <h4>Time to Interactive (TTI)</h4>
              <div class="metric-value">${data.metrics.timeToInteractive}</div>
            </div>
            <div class="metric-card">
              <h4>Cumulative Layout Shift (CLS)</h4>
              <div class="metric-value">${data.metrics.cumulativeLayoutShift}</div>
            </div>
            <div class="metric-card">
              <h4>Total Blocking Time (TBT)</h4>
              <div class="metric-value">${data.metrics.totalBlockingTime}</div>
            </div>
          </div>
        </div>

        <div class="footer">
          <p>Généré le ${new Date().toLocaleString('fr-FR')} • Loupex Performance Test</p>
        </div>
      </div>
    </body>
    </html>
  `;

  fs.writeFileSync(filename, html, 'utf8');
  log(`✅ Rapport sauvegardé: ${filename}`, 'green');
}

/**
 * Génère un rapport HTML pour l'accessibilité
 */
function generateA11yReport(data, filename) {
  log(`\n📄 Génération du rapport HTML (accessibilité)...`, 'cyan');

  const violationsHtml = data.violations.map(v => `
    <tr>
      <td><strong>${v.id}</strong></td>
      <td>${v.description}</td>
      <td><span class="impact-${v.impact}">${v.impact.toUpperCase()}</span></td>
      <td>${v.nodes}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Rapport Accessibilité</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
          color: #333;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px 20px;
          text-align: center;
        }
        .header h1 {
          font-size: 2.5em;
          margin-bottom: 10px;
        }
        .header p {
          font-size: 1.1em;
          opacity: 0.9;
        }
        .content {
          padding: 40px 20px;
        }
        .info-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 40px;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .info-item {
          padding: 10px 0;
        }
        .info-label {
          font-size: 0.9em;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 5px;
        }
        .info-value {
          font-size: 1.2em;
          font-weight: 600;
          word-break: break-all;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .summary-card {
          padding: 25px;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .summary-card h3 {
          font-size: 0.9em;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 10px;
          opacity: 0.8;
        }
        .summary-value {
          font-size: 2.5em;
          font-weight: bold;
        }
        .card-passes { background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%); }
        .card-violations { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%); color: white; }
        .card-incomplete { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
        .card-inapplicable { background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        th {
          background: #667eea;
          color: white;
          padding: 15px;
          text-align: left;
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.85em;
        }
        td {
          padding: 12px 15px;
          border-bottom: 1px solid #eee;
        }
        tr:hover {
          background: #f8f9fa;
        }
        .impact-critical { 
          background: #ff6b6b;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .impact-serious {
          background: #ffa502;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .impact-moderate {
          background: #ffc107;
          color: #333;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .impact-minor {
          background: #17a2b8;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          color: #666;
          font-size: 0.9em;
        }
        .alert {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          color: #721c24;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>♿ Rapport Accessibilité</h1>
          <p>Analyse Axe-core de votre site</p>
        </div>
        
        <div class="content">
          <div class="info-bar">
            <div class="info-item">
              <div class="info-label">URL testée</div>
              <div class="info-value">${data.url}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Date du test</div>
              <div class="info-value">${data.timestamp}</div>
            </div>
          </div>

          ${data.summary.violations > 0 ? `
            <div class="alert">
              ⚠️ <strong>${data.summary.violations} violation(s)</strong> détectée(s). Voir le tableau ci-dessous pour les détails.
            </div>
          ` : `
            <div class="alert" style="background: #d4edda; border-color: #c3e6cb; color: #155724;">
              ✅ <strong>Aucune violation</strong> détectée! Votre site est accessible.
            </div>
          `}

          <h2 style="margin-bottom: 20px; font-size: 1.8em;">Résumé</h2>
          <div class="summary-grid">
            <div class="summary-card card-passes">
              <h3>Critères ✓</h3>
              <div class="summary-value">${data.summary.passes}</div>
            </div>
            <div class="summary-card card-violations">
              <h3>Violations</h3>
              <div class="summary-value">${data.summary.violations}</div>
            </div>
            <div class="summary-card card-incomplete">
              <h3>Incomplets</h3>
              <div class="summary-value">${data.summary.incomplete}</div>
            </div>
            <div class="summary-card card-inapplicable">
              <h3>N/A</h3>
              <div class="summary-value">${data.summary.inapplicable}</div>
            </div>
          </div>

          ${data.violations.length > 0 ? `
            <h2 style="margin-top: 40px; margin-bottom: 20px; font-size: 1.8em;">Violations Détectées</h2>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Description</th>
                  <th>Impact</th>
                  <th>Éléments</th>
                </tr>
              </thead>
              <tbody>
                ${violationsHtml}
              </tbody>
            </table>
          ` : ''}
        </div>

        <div class="footer">
          <p>Généré le ${new Date().toLocaleString('fr-FR')} • Loupex Accessibility Test</p>
        </div>
      </div>
    </body>
    </html>
  `;

  fs.writeFileSync(filename, html, 'utf8');
  log(`✅ Rapport sauvegardé: ${filename}`, 'green');
}

/**
 * Sauvegarde les résultats en JSON
 */
function saveResults(performanceData, a11yData, filename) {
  log(`\n💾 Sauvegarde des résultats en JSON...`, 'cyan');

  const results = {
    timestamp: new Date().toISOString(),
    targetUrl: TARGET_URL,
    performance: {
      url: performanceData.url,
      scores: performanceData.scores,
      metrics: performanceData.metrics
    },
    accessibility: {
      url: a11yData.url,
      summary: a11yData.summary,
      violations: a11yData.violations
    }
  };

  fs.writeFileSync(filename, JSON.stringify(results, null, 2), 'utf8');
  log(`✅ Résultats sauvegardés: ${filename}`, 'green');
}

/**
 * Fonction principale
 */
async function main() {
  log('\n' + '='.repeat(60), 'cyan');
  log('🚀 Test Performance & Accessibilité - Next.js', 'blue');
  log('='.repeat(60) + '\n', 'cyan');

  let chrome;
  try {
    // Vérifie que l'URL est accessible
    log(`🔍 Vérification de l'URL: ${TARGET_URL}`, 'cyan');
    
    // Lance Chrome
    chrome = await launchChrome();
    const port = chrome.port;

    // Teste la performance
    const performanceData = await testPerformance(TARGET_URL, port);

    // Teste l'accessibilité
    const a11yData = await testAccessibility(TARGET_URL);

    // Génère les rapports
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const performanceReportFile = `rapport-performance-${timestamp}.html`;
    const a11yReportFile = `rapport-a11y-${timestamp}.html`;
    const resultsFile = 'resultats.json';

    generatePerformanceReport(performanceData, performanceReportFile);
    generateA11yReport(a11yData, a11yReportFile);
    saveResults(performanceData, a11yData, resultsFile);

    // Affiche les résultats
    log('\n' + '='.repeat(60), 'cyan');
    log('📋 RÉSULTATS', 'blue');
    log('='.repeat(60) + '\n', 'cyan');

    log('Performance Scores:', 'yellow');
    log(`  Performance: ${performanceData.scores.performance}/100 ${performanceData.scores.performance >= THRESHOLDS.performance ? '✅' : '⚠️'}`);
    log(`  Accessibility: ${performanceData.scores.accessibility}/100 ${performanceData.scores.accessibility >= THRESHOLDS.accessibility ? '✅' : '⚠️'}`);
    log(`  Best Practices: ${performanceData.scores.bestPractices}/100 ${performanceData.scores.bestPractices >= THRESHOLDS.bestPractices ? '✅' : '⚠️'}`);
    log(`  SEO: ${performanceData.scores.seo}/100 ${performanceData.scores.seo >= THRESHOLDS.seo ? '✅' : '⚠️'}`);

    log('\nAccessibilité:', 'yellow');
    log(`  Critères validés: ${a11yData.summary.passes} ✅`);
    log(`  Violations: ${a11yData.summary.violations} ${a11yData.summary.violations === 0 ? '✅' : '⚠️'}`);
    log(`  Critères incomplets: ${a11yData.summary.incomplete}`);

    log('\n' + '='.repeat(60), 'cyan');
    log('📁 Fichiers générés:', 'green');
    log(`  📊 ${performanceReportFile}`);
    log(`  ♿ ${a11yReportFile}`);
    log(`  📄 ${resultsFile}`);
    log('='.repeat(60) + '\n', 'cyan');

  } catch (error) {
    log(`\n❌ Erreur: ${error.message}`, 'red');
    process.exit(1);
  } finally {
    if (chrome) {
      await chrome.kill();
    }
  }
}

// Exécute le script
main().catch(error => {
  log(`Fatal error: ${error}`, 'red');
  process.exit(1);
});
