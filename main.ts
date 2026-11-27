// Entry program for makefun-x-reposts-02 (X Reposts 02).
// Copies POSTS.json (the entry: the addresses of the X posts that quote or
// reply to @makefunai pool posts, with the play code in their text) to
// /output/POSTS.json, where the gate reads it.
// Deterministic, no network, no dependencies.
//
// The grader runs `node /bot/main.ts` with no network, on a read-only
// filesystem, with MAKEFUN_OUTPUT_DIR=/output in its environment. Outside
// the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve POSTS.json next to this script, not relative to the working
// directory: the grader runs `node /bot/main.ts` from another cwd, so a
// cwd-relative path does not find the file and the program exits 1.
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(SCRIPT_DIR, 'POSTS.json');
const URL_PATTERN = /^https:\/\/x\.com\/[^/]+\/status\/\d+$/;

function validate(): void {
  // Gate: POSTS.json must be a JSON object with a "posts" array of 1 to 15
  // X post addresses, each in the form x.com/<handle>/status/<id>, no repeats
  // (each of our posts must answer a different pool post).
  const parsed: unknown = JSON.parse(readFileSync(SOURCE, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must be an object with a "posts" array');
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  if (posts.length === 0 || posts.length > 15) {
    throw new Error(`expected 1-15 posts, got ${posts.length}`);
  }
  for (const url of posts) {
    if (typeof url !== 'string' || !URL_PATTERN.test(url)) {
      throw new Error('bad post url: ' + String(url));
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error('duplicate post url in POSTS.json');
  }
}

function main(): void {
  validate();
  // Prefer the grader's output directory when it is set, otherwise the
  // standard /output, with a cwd-relative ./output as a last fallback.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const targets = [resolve(outDir, 'POSTS.json'), resolve('output', 'POSTS.json')];
  let lastError: unknown;
  for (const target of targets) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(SOURCE, target);
      console.log(`wrote ${target}`);
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

main();
