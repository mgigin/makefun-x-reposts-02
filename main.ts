// Entry program for makefun-x-reposts-02 (X Reposts 02).
// Reads POSTS.json next to this file, validates every post URL, then prints
// the file's contents unchanged on stdout: the list of X posts that quote or
// reply to @makefunai pool posts, with the play code in their text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(dir, 'POSTS.json'), 'utf8');

let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  console.error('POSTS.json is not valid JSON');
  process.exit(1);
}

if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  console.error('POSTS.json must be an object with a "posts" array');
  process.exit(1);
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > 15) {
  console.error(`expected 1-15 posts, got ${posts.length}`);
  process.exit(1);
}

for (const url of posts) {
  if (typeof url !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    console.error('bad post url: ' + String(url));
    process.exit(1);
  }
}

// Each of our posts must answer a different pool post, so no URL may repeat.
if (new Set(posts).size !== posts.length) {
  console.error('duplicate post url in POSTS.json');
  process.exit(1);
}

// Print the post list exactly as stored, byte for byte, nothing else.
process.stdout.write(raw);
