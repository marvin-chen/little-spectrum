#!/usr/bin/env node
// Fails a pull request that changes application code without adding or changing a test.
// Usage: node scripts/require-tests.mjs [base ref], run from the app directory.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const isTest = (file) => /^tests\/.*\.(spec|test)\.ts$/.test(file) || /^src\/.*\.test\.tsx?$/.test(file);
const isCode = (file) => (/^src\/.*\.tsx?$/.test(file) || file.startsWith("supabase/migrations/")) && !isTest(file);

/** Returns the changed code files when none of the changes is a test, otherwise an empty list. */
export function codeWithoutTests(files) {
  return files.some(isCode) && !files.some(isTest) ? files.filter(isCode) : [];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.argv[2] ?? "origin/main";
  const files = execFileSync("git", ["diff", "--name-only", "--relative", "--diff-filter=ACMR", `${base}...HEAD`], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean);
  const untested = codeWithoutTests(files);
  if (untested.length > 0) {
    console.error("This change touches application code but adds or changes no test:");
    for (const file of untested) console.error(`  ${file}`);
    console.error(
      "\nAdd a unit test (src/**/*.test.ts), a database test (tests/db), or a browser journey (tests/e2e).",
    );
    console.error("If the change cannot affect behavior, add the `no-tests-needed` label to the pull request.");
    process.exit(1);
  }
  console.log("Tests check passed.");
}
