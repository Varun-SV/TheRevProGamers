import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/lib/config.mjs';
import { publicProjects } from '../src/lib/data.mjs';
import { fetchGitHub } from '../src/integrations/github.mjs';

const owner = config.githubUsername;
function repo(name, extra = {}) {
  return {
    name, owner: { login: owner }, full_name: owner + '/' + name,
    html_url: 'https://github.com/' + owner + '/' + name,
    private: false, visibility: 'public', stargazers_count: 3, forks_count: 1,
    ...extra,
  };
}

test('only verified public projects reach listings and totals, even with pins', async (t) => {
  const hidden = [
    repo('secret', { private: true, visibility: 'private' }),
    repo('conflicting', { private: true }),
    repo('internal', { visibility: 'internal' }),
    repo('unknown', { visibility: undefined }),
    repo('disabled', { disabled: true }),
    repo('other', { owner: { login: 'someone-else' } }),
  ];
  const rows = [
    ...hidden, repo(owner), repo('fork', { fork: true }), repo('old', { archived: true }),
    repo('popular', { stargazers_count: 10 }), repo('featured'),
  ];
  t.mock.method(globalThis, 'fetch', async url => Response.json(url.includes('/repos?') ? rows : {}));
  const result = await fetchGitHub({ pinned: [...hidden.map(r => r.name), 'FEATURED'] });
  assert.deepEqual(result.repos.map(r => r.name), ['featured', 'popular']);
  assert.deepEqual(result.totals, { repos: 2, stars: 13, forks: 2 });
  assert.ok(result.repos.every(r => r.visibility === 'public'));
  assert.ok(!JSON.stringify(result).includes('secret'));
  rows.splice(0, rows.length, repo('featured', { private: true, visibility: 'private' }));
  const next = await fetchGitHub({ pinned: ['featured'] });
  assert.deepEqual(next.repos, []);
  assert.equal(next.totals.stars, 0);
});

test('failed, unverified or mismatched snapshots cannot populate the static site', () => {
  const snapshot = { ok: true, username: owner, repos: [{ visibility: 'public' }], totals: { stars: 3 } };
  assert.equal(publicProjects(snapshot), snapshot);
  for (const data of [
    { ...snapshot, ok: false },
    { ...snapshot, username: 'another-owner' },
    { ...snapshot, repos: [{ name: 'legacy' }] },
    { ...snapshot, repos: [...snapshot.repos, { visibility: 'private' }] },
    {},
  ]) {
    assert.deepEqual(publicProjects(data).repos, []);
    assert.deepEqual(publicProjects(data).totals, {});
  }
});
