#!/usr/bin/env node
// Smoke-test the *built* packages the way a consumer sees them.
//
// For every workspace package, resolve each entry in package.json `exports`
// (plus `main`, `types` and `bin`) and check that:
//   - the target file exists in the package directory, and
//   - every JS entry can actually be imported by plain Node ESM.
// Vitest runs against src/, so this is the only check that catches broken
// dist output (extensionless imports, missing files, wrong rootDir).
//
// Each import runs in its own child process, so a module that executes on
// load (a CLI entry) can't take the whole check down.
//
// Usage: node scripts/check-exports.mjs   (run after `pnpm build`)

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkgsDir = join(root, 'packages');

/** Flatten an `exports` value into [subpath, condition, target] tuples. */
const flatten = (value, subpath = '.', cond = 'default', out = []) => {
  if (typeof value === 'string') out.push([subpath, cond, value]);
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('.')) flatten(v, k, 'default', out);
      else flatten(v, subpath, k, out);
    }
  }
  return out;
};

const isJs = (p) => /\.(m?js|cjs)$/.test(p);
const failures = [];
let checked = 0;

for (const dir of readdirSync(pkgsDir).sort()) {
  const pkgPath = join(pkgsDir, dir, 'package.json');
  if (!existsSync(pkgPath)) continue;
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  if (pkg.private) continue;

  const targets = new Set();
  const bins = new Set();
  if (pkg.exports) for (const [, , t] of flatten(pkg.exports)) targets.add(t);
  if (pkg.main) targets.add(pkg.main);
  if (pkg.types) targets.add(pkg.types);
  const binField = typeof pkg.bin === 'string' ? { [pkg.name]: pkg.bin } : (pkg.bin ?? {});
  for (const b of Object.values(binField)) bins.add(b);

  for (const target of [...targets, ...bins]) {
    const file = join(pkgsDir, dir, target);
    checked++;
    if (!existsSync(file)) {
      failures.push(`${pkg.name}: ${target} does not exist`);
      continue;
    }
    // bins run on load; existence is the contract for them.
    if (!isJs(target) || (bins.has(target) && !targets.has(target))) continue;
    // A target that is both an export and a bin (the CLI) runs on load too:
    // give it `--version` argv (after a placeholder script name, since `-e`
    // has no script slot) so it prints and exits 0 instead of erroring.
    const res = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `await import(${JSON.stringify(pathToFileURL(file).href)})`,
        '--',
        'check-exports',
        '--version',
      ],
      { cwd: root, encoding: 'utf8', timeout: 30_000 },
    );
    const err = `${res.stderr ?? ''}`;
    if (res.status !== 0) {
      const line =
        err.split('\n').find((l) => /Error|Cannot find/.test(l)) ??
        (err.trim() || `exit ${res.status ?? res.signal}`);
      failures.push(
        `${pkg.name}: import ${target} failed: ${line.replaceAll(root + '/', '').trim()}`,
      );
    } else if (res.error) {
      failures.push(`${pkg.name}: import ${target} failed: ${res.error.message}`);
    }
  }
}

if (failures.length) {
  console.error(`check-exports: ${failures.length} problem(s) across ${checked} entries\n`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`check-exports: ${checked} entries OK`);
