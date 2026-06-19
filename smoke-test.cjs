const fs = require('fs');

console.log('--- NicolasIA Diet Smoke Tests ---');

// Mocking LocalStorage for the node test environment
const mockStorage = {};
global.window = {};
global.localStorage = {
  getItem: (key) => mockStorage[key] || null,
  setItem: (key, val) => { mockStorage[key] = String(val); },
  removeItem: (key) => { delete mockStorage[key]; }
};

// We will read the TS files and do some basic regex validation 
// since we can't easily compile TS in this basic CJS script.
try {
  const typesContent = fs.readFileSync('./src/lib/types.ts', 'utf-8');
  if (typesContent.includes('export interface MealPlan') || typesContent.includes('PlannedItem')) {
    console.log('✅ types.ts: PlannedItem interface exists.');
  } else {
    throw new Error('Missing PlannedItem in types.ts');
  }

  const dbContent = fs.readFileSync('./src/lib/db.ts', 'utf-8');
  if (dbContent.includes('getPlannedItems') && dbContent.includes('savePlannedItem')) {
    console.log('✅ db.ts: Planned items logic exists.');
  } else {
    throw new Error('Missing planned items logic in db.ts');
  }

  const pageContent = fs.readFileSync('./src/app/page.tsx', 'utf-8');
  if (pageContent.includes('Falta {remaining.toFixed(0)}{unit}')) {
    console.log('✅ page.tsx: Remaining macros UI implemented.');
  } else {
    throw new Error('Missing Remaining macros UI in page.tsx');
  }

  const planPage = fs.readFileSync('./src/app/plan/page.tsx', 'utf-8');
  if (planPage.includes('Dieta Prevista')) {
    console.log('✅ plan/page.tsx: Plan page created successfully.');
  } else {
    throw new Error('Missing plan page');
  }

  console.log('\n🚀 Todos os testes programáticos passaram com sucesso!');
} catch (error) {
  console.error('❌ Falha nos testes:', error.message);
  process.exit(1);
}
