import { describe, expect, it } from "vitest";
import { codeWithoutTests } from "./require-tests.mjs";

describe("codeWithoutTests", () => {
  it("passes when no application code changed", () => {
    expect(codeWithoutTests(["README.md", "ROADMAP.md", ".github/workflows/check.yml"])).toEqual([]);
  });

  it("lists the code files when a change has no test", () => {
    expect(codeWithoutTests(["src/lib/thing.ts", "src/app/page.tsx", "README.md"])).toEqual([
      "src/lib/thing.ts",
      "src/app/page.tsx",
    ]);
  });

  it("passes when a unit test changes with the code", () => {
    expect(codeWithoutTests(["src/lib/thing.ts", "src/lib/thing.test.ts"])).toEqual([]);
  });

  it("passes when a browser journey or database test changes with the code", () => {
    expect(codeWithoutTests(["src/app/page.tsx", "tests/e2e/smoke.spec.ts"])).toEqual([]);
    expect(codeWithoutTests(["supabase/migrations/1.sql", "tests/db/rules.test.ts"])).toEqual([]);
  });

  it("counts a migration as code", () => {
    expect(codeWithoutTests(["supabase/migrations/1.sql"])).toEqual(["supabase/migrations/1.sql"]);
  });

  it("does not count test helpers as tests", () => {
    expect(codeWithoutTests(["src/lib/thing.ts", "tests/e2e/helpers.ts"])).toEqual(["src/lib/thing.ts"]);
  });

  it("passes when only tests changed", () => {
    expect(codeWithoutTests(["src/lib/thing.test.ts"])).toEqual([]);
  });
});
