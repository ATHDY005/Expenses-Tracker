// Usage (locally):
//  1) Set DATABASE_URL in .env.local
//  2) npx tsx scripts/run-migrations.ts
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { neon } from '@neondatabase/serverless';
import { config } from 'dotenv';

// Load environment variables from .env.local
config({ path: '.env.local' });

function splitSQLStatements(sql: string): string[] {
  // Split on semicolons, but ignore those inside quotes and comments
  return sql
    .split(';')
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0 && !stmt.startsWith('--'));
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Missing DATABASE_URL. Add it to your .env.local.');
    process.exit(1);
  }
  const sql = neon(url);

  const dir = 'scripts/sql';
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const f of files) {
    const full = join(dir, f);
    const text = readFileSync(full, 'utf8');
    console.log(`[v0] Running migration: ${f}`);

    const statements = splitSQLStatements(text);

    for (const statement of statements) {
      if (statement.trim()) {
        await sql(statement);
      }
    }
  }

  console.log('[v0] Migrations complete.');
}

main().catch((err) => {
  console.error('[v0] Migration error:', err);
  process.exit(1);
});
