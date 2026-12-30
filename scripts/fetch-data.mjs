#!/usr/bin/env node
/**
 * Pulls live data from every configured integration into
 * content/data/generated/*.json, which the build then reads.
 *
 * Safe to run with no secrets at all: each integration that lacks credentials
 * is skipped with a note and the build falls back to committed sample data.
 *
 *   npm run fetch
 */

import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { config, enabled } from '../src/lib/config.mjs';
import { GENERATED_DIR, writeDataset } from '../src/lib/data.mjs';
import { fetchYouTube } from '../src/integrations/youtube.mjs';
import { fetchPatreon } from '../src/integrations/patreon.mjs';
import { fetchGitHub } from '../src/integrations/github.mjs';

const PINNED_REPOS = (process.env.PINNED_REPOS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Keep previous video and supporter data on failure. GitHub is different:
// a repository may have become private since the last successful refresh.
async function run(name, label, fn) {
  process.stdout.write(`→ ${label}… `);
  try {
    const result = await fn();
    if (result.ok) {
      writeDataset(name, result);
      console.log('ok');
      return true;
    }
    console.log(`skipped (${result.error || 'not configured'})`);
    return false;
  } catch (err) {
    console.log(`failed (${err.message})`);
    return false;
  }
}

async function main() {
  console.log(`\nFetching integration data for ${config.siteName}\n`);

  rmSync(join(GENERATED_DIR, 'github.json'), { force: true });
  const results = await Promise.all([
    run('youtube', 'YouTube', () => fetchYouTube({ limit: 12 })),
    run('github', 'GitHub projects', () => fetchGitHub({ limit: 24, pinned: PINNED_REPOS })),
    run('patreon', 'Patreon', () => fetchPatreon()),
  ]);

  const okCount = results.filter(Boolean).length;
  console.log(`\n${okCount}/${results.length} integrations returned live data.`);

  if (!enabled.patreon || !enabled.youtube) {
    console.log('\nTip: unset integrations fall back to content/data/fallback/*.json.');
    console.log('     See README.md for the secret names each one needs.\n');
  }
}

main().catch((err) => {
  console.error(err);
  // A data-fetch failure must never fail the deploy — the build uses fallbacks.
  process.exit(0);
});
