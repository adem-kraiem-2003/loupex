#!/usr/bin/env node

/**
 * Script d'installation des dépendances pour le test de performance
 * Installe les packages nécessaires pour Lighthouse, Axe-core et Playwright
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

const packages = [
  'lighthouse',
  'chrome-launcher',
  '@axe-core/playwright',
  'playwright'
];

log('\n' + '='.repeat(60), 'cyan');
log('📦 Installation des dépendances pour les tests', 'blue');
log('='.repeat(60) + '\n', 'cyan');

log('Les packages suivants vont être installés:', 'yellow');
packages.forEach(pkg => log(`  • ${pkg}`));

log('\nInstallation en cours...', 'cyan');

const npm = spawn('npm', ['install', '--save-dev', ...packages], {
  stdio: 'inherit',
  shell: true
});

npm.on('close', (code) => {
  if (code === 0) {
    log('\n' + '='.repeat(60), 'cyan');
    log('✅ Installation réussie!', 'green');
    log('='.repeat(60) + '\n', 'cyan');

    log('Vous pouvez maintenant utiliser:', 'green');
    log('  node test-performance-a11y.js                    # Test localhost:3000', 'cyan');
    log('  node test-performance-a11y.js https://example.com # Test URL déployée', 'cyan');
    log('  npm run test:perf                                 # Via npm (voir package.json)\n', 'cyan');

    log('Commandes npm recommandées à ajouter dans package.json:', 'yellow');
    log(`
  "scripts": {
    "test:perf": "node test-performance-a11y.js",
    "test:perf:prod": "node test-performance-a11y.js https://votre-domaine.com"
  }
    `, 'reset');
  } else {
    log(`\n❌ Installation échouée (code: ${code})`, 'red');
    process.exit(1);
  }
});
