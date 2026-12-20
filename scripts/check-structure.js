#!/usr/bin/env node
/**
 * Repository structure validation for OpsVault.
 *
 * Checks that the required directories and files from the repository
 * foundation exist, that JSON files parse, and that no real .env files are
 * tracked. It does not test application behavior.
 *
 * Run from any directory: node scripts/check-structure.js
 * Exit code 0 = all checks passed. Exit code 1 = one or more checks failed.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_DIRS = [
  'client',
  'client/public',
  'client/src',
  'client/src/app',
  'client/src/components',
  'client/src/features',
  'client/src/features/auth',
  'client/src/features/incidents',
  'client/src/features/services',
  'client/src/features/runbooks',
  'client/src/features/analytics',
  'client/src/hooks',
  'client/src/lib',
  'client/src/services',
  'client/src/types',
  'server',
  'server/src',
  'server/src/config',
  'server/src/modules',
  'server/src/modules/auth',
  'server/src/modules/incidents',
  'server/src/modules/services',
  'server/src/modules/runbooks',
  'server/src/modules/analytics',
  'server/src/middleware',
  'server/src/utils',
  'docs',
  'docs/01-business',
  'docs/02-requirements',
  'docs/03-architecture',
  'docs/04-design',
  'docs/05-security-quality',
  'docs/06-implementation',
  'docs/07-validation',
  'docs/ADR',
  'docs/templates',
  'scripts',
  '.github',
  '.github/ISSUE_TEMPLATE',
  '.github/workflows',
];

const REQUIRED_FILES = [
  '.editorconfig',
  '.env.example',
  '.gitattributes',
  '.gitignore',
  '.nvmrc',
  'CONTRIBUTING.md',
  'LICENSE',
  'README.md',
  'SECURITY.md',
  'package.json',
  'client/README.md',
  'server/README.md',
  'server/src/app.js',
  'server/src/server.js',
  'docs/INDEX.md',
  'docs/README.md',
  'docs/ADR/README.md',
  'docs/ADR/ADR-0001-modular-monolith.md',
  'docs/ADR/ADR-0002-mern-stack.md',
  'docs/templates/adr-template.md',
  'docs/templates/api-template.md',
  'docs/templates/requirement-template.md',
  'docs/templates/test-case-template.md',
  'scripts/README.md',
  'scripts/check-structure.js',
  '.github/CODEOWNERS',
  '.github/pull_request_template.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/ISSUE_TEMPLATE/feature_request.md',
  '.github/workflows/ci.yml',
];

const REQUIRED_SCRIPTS = ['check:structure'];

const IGNORED_DIRS = new Set(['.git', 'node_modules', '.freebuff', 'dist', 'build', 'coverage']);

const failures = [];
const passes = [];

function checkDir(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full) || !statSync(full).isDirectory()) {
    failures.push(`Missing directory: ${relPath}`);
    return;
  }
  const entries = readdirSync(full);
  if (entries.length === 0) {
    failures.push(`Directory is empty (add a file or .gitkeep): ${relPath}`);
    return;
  }
  passes.push(`Directory exists: ${relPath}`);
}

function checkFile(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full) || !statSync(full).isFile()) {
    failures.push(`Missing file: ${relPath}`);
    return;
  }
  passes.push(`File exists: ${relPath}`);
}

function checkJson(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) return;
  try {
    JSON.parse(readFileSync(full, 'utf8'));
    passes.push(`Valid JSON: ${relPath}`);
  } catch (error) {
    failures.push(`Invalid JSON in ${relPath}: ${error.message}`);
  }
}

function checkRootPackageScripts() {
  const full = join(ROOT, 'package.json');
  if (!existsSync(full)) return;
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(full, 'utf8'));
  } catch {
    return; // Reported by checkJson.
  }
  const scripts = pkg.scripts ?? {};
  for (const name of REQUIRED_SCRIPTS) {
    if (typeof scripts[name] !== 'string' || scripts[name].trim() === '') {
      failures.push(`Missing script "scripts.${name}" in root package.json`);
    } else {
      passes.push(`Root package.json defines script: ${name}`);
    }
  }
}

function walk(dir, onFile) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walk(join(dir, entry.name), onFile);
    } else if (entry.isFile()) {
      onFile(join(dir, entry.name));
    }
  }
}

function checkNoEnvFiles() {
  const found = [];
  walk(ROOT, (full) => {
    const base = full.split(/[\\/]/).pop();
    if (base === '.env' || (base.startsWith('.env.') && base !== '.env.example')) {
      found.push(relative(ROOT, full).replaceAll('\\', '/'));
    }
  });
  if (found.length > 0) {
    failures.push(`Real environment files found (remove them): ${found.join(', ')}`);
  } else {
    passes.push('No .env files found in the working tree');
  }
}

for (const dir of REQUIRED_DIRS) checkDir(dir);
for (const file of REQUIRED_FILES) checkFile(file);

const jsonFiles = ['package.json'];
walk(ROOT, (full) => {
  const rel = relative(ROOT, full).replaceAll('\\', '/');
  if (rel.endsWith('package.json') && rel !== 'package.json') {
    jsonFiles.push(rel);
  }
});
for (const file of jsonFiles) checkJson(file);

checkRootPackageScripts();
checkNoEnvFiles();

for (const line of passes) console.log(`PASS  ${line}`);

if (failures.length > 0) {
  console.error('');
  for (const line of failures) console.error(`FAIL  ${line}`);
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}

console.log(`\nAll ${passes.length} structure checks passed.`);
