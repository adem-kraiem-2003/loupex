#!/usr/bin/env node

/**
 * Script de diagnostic des images manquant priority
 * Scanne tous les composants et identifie les optimisations manquantes
 */

const fs = require('fs');
const path = require('path');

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

function findFiles(dir, pattern, fileList = []) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.next') {
        findFiles(filePath, pattern, fileList);
      }
    } else if (pattern.test(file)) {
      fileList.push(filePath);
    }
  });
  return fileList;
}

function analyzeImageUsage() {
  log('\n' + '='.repeat(70), 'cyan');
  log('📸 AUDIT DES IMAGES - Diagnostic d\'optimisation', 'blue');
  log('='.repeat(70) + '\n', 'cyan');

  const srcPath = path.join(process.cwd(), 'src');
  const tsxFiles = findFiles(srcPath, /\.tsx?$/);

  const issues = [];
  const optimized = [];
  const needsAttention = [];

  tsxFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    
    // Trouver tous les Image components
    const imageRegex = /<Image\s+([^>]*?)\/>/gs;
    let match;

    while ((match = imageRegex.exec(content)) !== null) {
      const props = match[1];
      const relPath = path.relative(srcPath, file);
      
      const imageInfo = {
        file: relPath,
        line: content.substring(0, match.index).split('\n').length,
        props: props.substring(0, 100) // Premier 100 chars
      };

      // Vérifier optimisations
      const hasPriority = /priority\s*=\s*(true|{true})/i.test(props);
      const hasSizes = /sizes\s*=/i.test(props);
      const hasQuality = /quality\s*=/i.test(props);
      const hasLoading = /loading\s*=/i.test(props);
      const hasAlt = /alt\s*=/i.test(props);

      const score = [hasPriority, hasSizes, hasQuality, hasLoading, hasAlt].filter(Boolean).length;

      if (score === 5) {
        optimized.push(imageInfo);
      } else {
        const missing = [];
        if (!hasSizes) missing.push('sizes');
        if (!hasQuality) missing.push('quality');
        if (!hasLoading) missing.push('loading');
        if (!hasPriority && hasSizes && hasQuality) missing.push('priority');
        if (!hasAlt) missing.push('alt');

        needsAttention.push({
          ...imageInfo,
          missing,
          score
        });
      }
    }
  });

  // Rapport
  log(`📊 Résumé du scan:`, 'cyan');
  log(`   Total images trouvées: ${optimized.length + needsAttention.length}`, 'gray');
  log(`   ✅ Complètement optimisées: ${optimized.length}`, 'green');
  log(`   ⚠️  À améliorer: ${needsAttention.length}`, 'yellow');

  if (needsAttention.length > 0) {
    log('\n' + '='.repeat(70), 'cyan');
    log('⚠️  IMAGES À OPTIMISER (Priorité par impact)', 'yellow');
    log('='.repeat(70) + '\n', 'cyan');

    // Trier par criticité (priority manquante = plus critique)
    needsAttention
      .sort((a, b) => {
        if (a.missing.includes('priority')) return -1;
        if (b.missing.includes('priority')) return 1;
        return b.score - a.score;
      })
      .forEach((img, idx) => {
        if (idx < 15) {  // Afficher top 15
          log(`\n${idx + 1}. ${img.file}:${img.line}`, 'yellow');
          log(`   Score optimisation: ${img.score}/5`, img.score >= 3 ? 'green' : 'red');
          log(`   À ajouter: ${img.missing.join(', ')}`, 'red');
        }
      });

    log(`\n... et ${Math.max(0, needsAttention.length - 15)} autres fichiers`, 'gray');
  }

  // Détails critiques - Images sans priority dans hero/banners
  const criticalImages = needsAttention.filter(img => 
    img.file.includes('hero') || 
    img.file.includes('banner') || 
    img.file.includes('header') ||
    img.file.includes('carousel')
  );

  if (criticalImages.length > 0) {
    log('\n' + '='.repeat(70), 'cyan');
    log('🔴 IMAGES CRITIQUES (Non optimisées)', 'red');
    log('='.repeat(70) + '\n', 'cyan');

    criticalImages.slice(0, 5).forEach((img, idx) => {
      log(`${idx + 1}. ${img.file}:${img.line}`, 'red');
      log(`   Manque: ${img.missing.join(', ')}`, 'red');
      log(`   Props: ${img.props}`, 'gray');
    });
  }

  // Recommandations
  log('\n' + '='.repeat(70), 'cyan');
  log('💡 RECOMMANDATIONS D\'OPTIMISATION', 'blue');
  log('='.repeat(70) + '\n', 'cyan');

  const priorityCount = needsAttention.filter(img => img.missing.includes('priority')).length;
  const sizesCount = needsAttention.filter(img => img.missing.includes('sizes')).length;
  const qualityCount = needsAttention.filter(img => img.missing.includes('quality')).length;

  if (priorityCount > 0) {
    log(`\n1. Ajouter 'priority={true}' à ${priorityCount} images`, 'yellow');
    log('   Impact: +10 points performance (LCP amélioration)', 'cyan');
    log('   Priorité: Images hero, headers, carrousels', 'gray');
  }

  if (sizesCount > 0) {
    log(`\n2. Ajouter 'sizes' à ${sizesCount} images`, 'yellow');
    log('   Impact: +5 points (meilleur responsive)', 'cyan');
  }

  if (qualityCount > 0) {
    log(`\n3. Optimiser 'quality' à ${qualityCount} images`, 'yellow');
    log('   Impact: +8 points (réduction taille)', 'cyan');
  }

  if (optimized.length === 0 && needsAttention.length > 0) {
    log('\n🎯 Action immédiate recommandée:', 'cyan');
    log('   1. Commencer par les images CRITIQUES (hero, header)', 'yellow');
    log('   2. Ajouter priority={true} aux LCP images', 'yellow');
    log('   3. Vérifier que SmartImage est utilisé partout', 'yellow');
  }

  // Export JSON
  const report = {
    timestamp: new Date().toISOString(),
    total: optimized.length + needsAttention.length,
    optimized: optimized.length,
    needsAttention: needsAttention.length,
    issues: needsAttention,
    recommendations: {
      priority: priorityCount,
      sizes: sizesCount,
      quality: qualityCount
    }
  };

  const reportPath = 'image-audit.json';
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  log(`\n✅ Rapport JSON généré: ${reportPath}`, 'green');
  log('\n' + '='.repeat(70) + '\n', 'cyan');
}

analyzeImageUsage();
