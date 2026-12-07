import { execSync } from "node:child_process";

const tracked = execSync("git ls-files", { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean);

const forbiddenPatterns = [
  { name: ".env file", test: (f) => /(^|\/)\.env(\.|$)/i.test(f) && !f.endsWith(".env.example") },
  { name: "private key / cert", test: (f) => /\.(pem|key|p12|pfx)$/i.test(f) },
  { name: "node_modules", test: (f) => f.startsWith("node_modules/") },
  { name: "dist build output", test: (f) => f.startsWith("dist/") },
  { name: "screenshot / test-results folder", test: (f) => /^(baseline|after|test-results|playwright-report)\//i.test(f) },
];

const violations = [];
for (const file of tracked) {
  for (const rule of forbiddenPatterns) {
    if (rule.test(file)) {
      violations.push({ file, rule: rule.name });
    }
  }
}

if (violations.length > 0) {
  console.error("[hygiene] Forbidden tracked files detected:");
  for (const v of violations) {
    console.error(`  - ${v.file} (${v.rule})`);
  }
  process.exit(1);
}

console.log(`[hygiene] Passed (${tracked.length} tracked files checked, 0 forbidden files).`);
