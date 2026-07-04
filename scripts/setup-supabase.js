

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  console.log('\n🥬 Food Mart – Supabase Setup\n');
  console.log('Get these from: Supabase Dashboard → Project Settings → API\n');

  const url = (await ask('Project URL: ')).trim();
  const key = (await ask('anon public key: ')).trim();

  if (!url.startsWith('https://') || !url.includes('supabase.co')) {
    console.error('\n❌ That does not look like a valid Supabase URL.');
    process.exit(1);
  }

  if (!key.startsWith('eyJ')) {
    console.error('\n❌ That does not look like a valid anon key (should start with eyJ).');
    process.exit(1);
  }

  const filePath = path.join(__dirname, '..', 'js', 'supabase.js');
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace("const SUPABASE_URL = 'YOUR_SUPABASE_URL';", `const SUPABASE_URL = '${url}';`);
  content = content.replace("const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';", `const SUPABASE_ANON_KEY = '${key}';`);

  fs.writeFileSync(filePath, content);

  console.log('\n✅ js/supabase.js updated!');
  console.log('\nNext: run the SQL in supabase/schema.sql via Supabase SQL Editor.');
  console.log('Then: npm run dev\n');

  rl.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
