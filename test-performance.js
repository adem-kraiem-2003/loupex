#!/usr/bin/env node

/**
 * Script de test de performance avec Lighthouse
 * Version fonctionnelle utilisant l'API Lighthouse correctement
 */

const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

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

/**
 * Lance Chrome en headless et retourne une instance
 */
async function launchChrome() {
  try {
    return await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  } catch (error) {
    log(`\n❌ Erreur lors du lancement de Chrome: ${error.message}`, 'red');
    throw error;
  }
}

/**
 * Teste la performance avec Lighthouse via le protocole CDP
 */
async function testPerformance(url, port) {
  try {
    // Importation dynamique de lighthouse
    const lighthouse = (await import('lighthouse')).default;

    log(`\n📊 Test de performance: ${url}`, 'cyan');
    
    const options = {
      port: port,
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    };

    const runnerResult = await lighthouse(url, options);

    if (runnerResult && runnerResult.lhr) {
      return {
        scores: {
          performance: Math.round(runnerResult.lhr.categories.performance.score * 100),
          accessibility: Math.round(runnerResult.lhr.categories.accessibility.score * 100),
          bestPractices: Math.round(runnerResult.lhr.categories['best-practices'].score * 100),
          seo: Math.round(runnerResult.lhr.categories.seo.score * 100),
        },
        metrics: runnerResult.lhr.audits,
        fullReport: runnerResult.lhr
      };
    }

    throw new Error('Aucun rapport Lighthouse généré');
  } catch (error) {
    log(`\n❌ Erreur Lighthouse: ${error.message}`, 'red');
    throw error;
  }
}

/**
 * Teste l'accessibilité avec Axe-core
 */
async function testAccessibility(url) {
  try {
    log(`\n♿ Test d'accessibilité: ${url}`, 'cyan');

    try {
      const { chromium } = require('playwright');
      const { AxeBuilder } = require('@axe-core/playwright');

      const browser = await chromium.launch();
      const page = await browser.newPage();
      
      await page.goto(url, { waitUntil: 'networkidle' });

      const results = await new AxeBuilder({ page }).analyze();
      await browser.close();

      return {
        violations: results.violations,
        passes: results.passes,
        summary: {
          totalViolations: results.violations.length,
          critical: results.violations.filter(v => v.impact === 'critical').length,
          serious: results.violations.filter(v => v.impact === 'serious').length,
        }
      };
    } catch (playwrightError) {
      log(`⚠️  Axe-core non disponible (Playwright en cours d'installation)`, 'yellow');
      return null;
    }
  } catch (error) {
    log(`\n⚠️  Test d'accessibilité non disponible: ${error.message}`, 'yellow');
    return null;
  }
}

/**
 * Génère un rapport HTML pour la performance
 */
function generatePerformanceReport(data) {
  const { scores, metrics } = data;
  const timestamp = new Date().toLocaleString('fr-FR');

  const getColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const metricCards = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin: 20px 0;">
      ${Object.entries(scores).map(([key, value]) => {
        const color = getColor(value);
        return `
          <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="font-size: 14px; color: #666; text-transform: capitalize; margin-bottom: 10px;">${key.replace(/([A-Z])/g, ' $1').trim()}</div>
            <div style="font-size: 48px; font-weight: bold; color: ${color};">${value}</div>
            <div style="font-size: 12px; color: #999; margin-top: 5px;">/ 100</div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rapport de Performance</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      text-align: center;
    }
    .header h1 { font-size: 32px; margin-bottom: 10px; }
    .header p { font-size: 14px; opacity: 0.9; }
    .content { padding: 40px; }
    .metric-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
      margin: 20px 0;
    }
    .metric-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      text-align: center;
    }
    .metric-label { font-size: 14px; color: #666; text-transform: capitalize; margin-bottom: 10px; }
    .metric-value { font-size: 48px; font-weight: bold; }
    .metric-unit { font-size: 12px; color: #999; margin-top: 5px; }
    .timestamp { color: #999; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Rapport de Performance Lighthouse</h1>
      <p>Test du site: ${TARGET_URL}</p>
    </div>
    <div class="content">
      <div class="metric-grid">
        ${Object.entries(scores).map(([key, value]) => {
          let color = '#10b981';
          if (value < 80) color = '#f59e0b';
          if (value < 50) color = '#ef4444';
          return `
            <div class="metric-card">
              <div class="metric-label">${key.replace(/([A-Z])/g, ' $1').trim()}</div>
              <div class="metric-value" style="color: ${color};">${value}</div>
              <div class="metric-unit">/ 100</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="timestamp">Généré le: ${timestamp}</div>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Génère un rapport HTML pour l'accessibilité
 */
function generateA11yReport(data) {
  const timestamp = new Date().toLocaleString('fr-FR');

  if (!data || !data.violations) {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rapport d'Accessibilité</title>
  <style>
    body { font-family: sans-serif; background: #f5f5f5; padding: 20px; }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>♿ Rapport d'Accessibilité</h1>
    <p>Test non disponible - Axe-core non démarré</p>
  </div>
</body>
</html>
    `;
  }

  const { violations, summary } = data;

  const violationRows = violations.slice(0, 20).map(v => `
    <tr>
      <td>${v.id}</td>
      <td><span style="background: ${v.impact === 'critical' ? '#ef4444' : v.impact === 'serious' ? '#f59e0b' : '#60a5fa'}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${v.impact}</span></td>
      <td>${v.nodes.length}</td>
      <td>${v.description}</td>
    </tr>
  `).join('');

  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rapport d'Accessibilité</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      text-align: center;
    }
    .content { padding: 40px; }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin: 20px 0;
    }
    .summary-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      text-align: center;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    th {
      background: #f5f5f5;
      font-weight: 600;
    }
    .timestamp { color: #999; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>♿ Rapport d'Accessibilité Axe-core</h1>
      <p>Test du site: ${TARGET_URL}</p>
    </div>
    <div class="content">
      <div class="summary-grid">
        <div class="summary-card">
          <div style="font-size: 14px; color: #666;">Violations Totales</div>
          <div style="font-size: 32px; font-weight: bold; color: #ef4444;">${summary.totalViolations}</div>
        </div>
        <div class="summary-card">
          <div style="font-size: 14px; color: #666;">Critiques</div>
          <div style="font-size: 32px; font-weight: bold; color: #ef4444;">${summary.critical}</div>
        </div>
        <div class="summary-card">
          <div style="font-size: 14px; color: #666;">Sérieuses</div>
          <div style="font-size: 32px; font-weight: bold; color: #f59e0b;">${summary.serious}</div>
        </div>
      </div>
      ${violations.length > 0 ? `
        <h2 style="margin-top: 40px; margin-bottom: 20px;">Violations Détectées</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Sévérité</th>
              <th>Éléments</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${violationRows}
          </tbody>
        </table>
      ` : '<p style="margin-top: 20px; color: #10b981; font-weight: 500;">✅ Aucune violation détectée!</p>'}
      <div class="timestamp">Généré le: ${timestamp}</div>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Fonction principale
 */
async function main() {
  let chrome = null;

  try {
    log('\n' + '='.repeat(70), 'cyan');
    log('🚀 TEST DE PERFORMANCE & ACCESSIBILITÉ - Next.js', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    log(`🔍 Vérification de l'URL: ${TARGET_URL}`, 'cyan');
    log('🔧 Lancement du navigateur Chrome...', 'cyan');

    // Lancer Chrome
    chrome = await launchChrome();
    const port = chrome.port;

    log(`✅ Chrome lancé sur le port ${port}`, 'green');

    // Tests
    const perfResults = await testPerformance(TARGET_URL, port);
    const a11yResults = await testAccessibility(TARGET_URL);

    // Afficher les résultats
    log('\n' + '='.repeat(70), 'cyan');
    log('📊 RÉSULTATS LIGHTHOUSE', 'blue');
    log('='.repeat(70) + '\n', 'cyan');

    const thresholds = { performance: 80, accessibility: 80 };
    
    Object.entries(perfResults.scores).forEach(([key, score]) => {
      const threshold = key === 'performance' || key === 'accessibility' ? 80 : 50;
      const color = score >= threshold ? 'green' : score >= 50 ? 'yellow' : 'red';
      const icon = score >= threshold ? '✅' : score >= 50 ? '⚠️ ' : '❌';
      log(`${icon} ${key.padEnd(20)}: ${score}/100`, color);
    });

    if (a11yResults) {
      log('\n' + '='.repeat(70), 'cyan');
      log('♿ RÉSULTATS ACCESSIBILITÉ', 'blue');
      log('='.repeat(70) + '\n', 'cyan');

      const icon = a11yResults.summary.totalViolations === 0 ? '✅' : '❌';
      const color = a11yResults.summary.totalViolations === 0 ? 'green' : 'yellow';
      
      log(`${icon} Violations totales: ${a11yResults.summary.totalViolations}`, color);
      log(`   Critiques: ${a11yResults.summary.critical}`, a11yResults.summary.critical > 0 ? 'red' : 'green');
      log(`   Sérieuses: ${a11yResults.summary.serious}`, a11yResults.summary.serious > 0 ? 'yellow' : 'green');
    }

    // Générer les rapports
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('Z')[0];
    const perfReportPath = `rapport-performance-${timestamp}.html`;
    const a11yReportPath = `rapport-a11y-${timestamp}.html`;

    fs.writeFileSync(perfReportPath, generatePerformanceReport(perfResults));
    log(`\n✅ Rapport performance généré: ${perfReportPath}`, 'green');

    if (a11yResults) {
      fs.writeFileSync(a11yReportPath, generateA11yReport(a11yResults));
      log(`✅ Rapport accessibilité généré: ${a11yReportPath}`, 'green');
    }

    log('\n' + '='.repeat(70), 'cyan');
    log('✅ Tests complétés!', 'green');
    log('='.repeat(70) + '\n', 'cyan');

  } catch (error) {
    log(`\n❌ Erreur: ${error.message}`, 'red');
    if (error.message.includes('ECONNREFUSED')) {
      log('\n💡 Le serveur Next.js ne semble pas actif.', 'yellow');
      log('   Lancez-le avec: npm run dev', 'yellow');
    }
  } finally {
    if (chrome) {
      await chrome.kill();
    }
  }
}

main().catch(error => {
  log(`\n❌ Erreur fatale: ${error.message}`, 'red');
  process.exit(1);
});
