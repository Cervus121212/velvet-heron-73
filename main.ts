// Boost-x daily entry: publish the four quote-post URLs for grading.
// Reads POSTS.json next to this file and copies it into the output
// directory the grader provides via MAKEFUN_OUTPUT_DIR.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts: string[] };

if (!Array.isArray(data.posts) || data.posts.length === 0) {
  throw new Error("POSTS.json must list at least one post URL");
}
for (const url of data.posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    throw new Error(`not an X status URL: ${url}`);
  }
}

// The grader's /output is a bind mount: create it if needed, never
// delete it. Writing the same normalized JSON every run keeps the
// output deterministic across repeated executions.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");
mkdirSync(outDir, { recursive: true });
const normalized = { posts: [...new Set(data.posts)] };
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify(normalized, null, 2) + "\n");
console.log(`wrote ${normalized.posts.length} post URLs to ${outDir}`);
