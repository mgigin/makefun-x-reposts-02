// makefun-x-reposts-02: entry program.
// It reads POSTS.json — the list of this entry's X posts, each a quote of, or a
// direct reply to, a different @makefunai pool post — validates the list and
// prints it. Scoring is done by the house from the posts themselves.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(dir, 'POSTS.json'), 'utf8'));
const posts = data.posts;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 15) {
  throw new Error('POSTS.json must list 1 to 15 posts');
}
for (const url of posts) {
  if (typeof url !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    throw new Error('bad post url: ' + String(url));
  }
}
// Each of our posts must answer a different pool post, so no URL may repeat.
if (new Set(posts).size !== posts.length) {
  throw new Error('duplicate post url in POSTS.json');
}
console.log('makefun-x-reposts-02: ' + posts.length + ' post(s)');
for (const url of posts) console.log(url);
