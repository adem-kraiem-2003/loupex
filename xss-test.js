#!/usr/bin/env node

/**
 * Script de test XSS Prevention
 * Teste les vecteurs d'attaque XSS courants
 * Usage: node xss-test.js
 */

const testCases = [
  {
    name: 'Script Tag Injection',
    input: '<script>alert("XSS")</script>',
    type: 'name'
  },
  {
    name: 'Event Handler Injection',
    input: '<img onerror="alert(\'XSS\')" />',
    type: 'description'
  },
  {
    name: 'JavaScript Protocol',
    input: '<a href="javascript:alert(\'XSS\')">Click</a>',
    type: 'description'
  },
  {
    name: 'SVG-based XSS',
    input: '<svg onload="alert(\'XSS\')" />',
    type: 'description'
  },
  {
    name: 'Data URI XSS',
    input: '<object data="data:text/html,<script>alert(\'XSS\')</script>" />',
    type: 'description'
  },
  {
    name: 'Encoded Script Tag',
    input: '&lt;script&gt;alert(\'XSS\')&lt;/script&gt;',
    type: 'name'
  },
  {
    name: 'IFrame Injection',
    input: '<iframe src="javascript:alert(\'XSS\')"></iframe>',
    type: 'description'
  },
  {
    name: 'Embed Tag Injection',
    input: '<embed src="data:text/html,<script>alert(\'XSS\')</script>" />',
    type: 'description'
  },
  {
    name: 'HTML Entity Encoding Bypass',
    input: '&#60;script&#62;alert(\'XSS\')&#60;/script&#62;',
    type: 'name'
  },
  {
    name: 'Event Listener via Attribute',
    input: '<p onmouseover="alert(\'XSS\')">Hover me</p>',
    type: 'description'
  },
  {
    name: 'Style Tag with Expression',
    input: '<style>body{background:url("javascript:alert(\'XSS\')")}</style>',
    type: 'description'
  },
  {
    name: 'Meta Refresh XSS',
    input: '<meta http-equiv="refresh" content="0;url=javascript:alert(\'XSS\')" />',
    type: 'description'
  },
];

async function testXSSPrevention() {
  console.log('🔒 XSS Prevention Test Suite');
  console.log('=====================================\n');

  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    try {
      const response = await fetch('http://localhost:3000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: testCase.type === 'name' ? testCase.input : 'Test Product',
          description: testCase.type === 'description' ? testCase.input : 'Test Description',
          price: 10,
          category: 'Test'
        })
      });

      const data = await response.json();

      // On s'attend à une erreur 400 si XSS est détecté
      if (response.status === 400 && data.error) {
        console.log(`✅ ${testCase.name}`);
        console.log(`   Blocked: "${testCase.input.substring(0, 50)}..."`);
        console.log(`   Error: ${data.error}\n`);
        passed++;
      } else if (response.status === 400) {
        console.log(`✅ ${testCase.name}`);
        console.log(`   Blocked: "${testCase.input.substring(0, 50)}..."\n`);
        passed++;
      } else {
        console.log(`❌ ${testCase.name}`);
        console.log(`   NOT BLOCKED! Status: ${response.status}`);
        console.log(`   Input: "${testCase.input}"\n`);
        failed++;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(`⚠️  ${testCase.name}`);
      console.log(`   Error: ${message}\n`);
    }
  }

  console.log('=====================================');
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log(`Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%\n`);

  if (failed === 0) {
    console.log('✅ All XSS prevention tests passed!');
    process.exit(0);
  } else {
    console.log(`❌ ${failed} test(s) failed!`);
    process.exit(1);
  }
}

// Vérifier que le serveur est accessible
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000');
    if (response.ok) {
      console.log('✅ Server is running\n');
      return true;
    }
  } catch (error) {
    console.log('❌ Server is not accessible at http://localhost:3000');
    console.log('Make sure the Next.js dev server is running with: npm run dev\n');
    process.exit(1);
  }
}

// Main
(async () => {
  await checkServer();
  await testXSSPrevention();
})();
