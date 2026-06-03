#!/usr/bin/env node

/**
 * Checking if all translation are added correctly to the german and english locale files very time-consuming.
 * You also might want to delete keys, that are no longer used.
 * 
 * This script prints the missing and unused i18n keys. (In code they have to be used like this t('i18n.key') to be found)
 * It is AI generated, but not used in frontend, runtime or anywhere else, just as a help in development. Looks ok and seems to work.
 * run with cd frontend -> node check-i18n.js
 */

import fs from 'fs';
import path from 'path';

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, text) {
  console.log(`${COLORS[color]}${text}${COLORS.reset}`);
}

/**
 * Recursively extract all i18n keys from TypeScript/TSX files
 * Matches patterns like: t('key.path'), t("key.path"), t(`key.path`)
 */
function extractI18nKeys(dir) {
  const keys = new Map(); // key -> { file, line }

  function walk(currentPath) {
    const entries = fs.readdirSync(currentPath);

    for (const entry of entries) {
      // Skip common exclusions
      if (['.git', 'node_modules', '.next', 'dist', 'build', '__pycache__'].includes(entry)) {
        continue;
      }

      const fullPath = path.join(currentPath, entry);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (/\.(ts|tsx|js|jsx)$/.test(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        const lines = content.split('\n');

        // Match t('key'), t("key"), t(`key`)
        const keyRegex = /\bt\(['"`]([^'"`]+)['"`]/g;
        let match;

        while ((match = keyRegex.exec(content)) !== null) {
          const key = match[1];
          const lineNum = content.substring(0, match.index).split('\n').length;

          if (!keys.has(key)) {
            keys.set(key, []);
          }
          keys.get(key).push({
            file: fullPath.replace(process.cwd(), '.'),
            line: lineNum,
          });
        }
      }
    }
  }

  walk(dir);
  return keys;
}

/**
 * Recursively extract all keys from a nested object (JSON structure)
 */
function extractJsonKeys(obj, prefix = '') {
  const keys = new Set();

  function traverse(current, path) {
    if (typeof current === 'object' && current !== null) {
      for (const [key, value] of Object.entries(current)) {
        const newPath = path ? `${path}.${key}` : key;
        // Only add leaf keys (non-objects) so container dictionaries like "common"
        // are not flagged as unused. Arrays are treated as leaf values.
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          traverse(value, newPath);
        } else {
          keys.add(newPath);
        }
      }
    }
  }

  traverse(obj, prefix);
  return keys;
}

/**
 * Load and parse JSON files
 */
function loadLocales(localeDir) {
  const deFile = path.join(localeDir, 'de.json');
  const enFile = path.join(localeDir, 'en.json');

  const de = JSON.parse(fs.readFileSync(deFile, 'utf8'));
  const en = JSON.parse(fs.readFileSync(enFile, 'utf8'));

  // Extract keys from the 'translation' object
  const deKeys = extractJsonKeys(de.translation);
  const enKeys = extractJsonKeys(en.translation);

  return { deKeys, enKeys };
}

function main() {
  const root = path.dirname(new URL(import.meta.url).pathname);
  const srcDir = path.join(root, 'src');
  const localeDir = path.join(root, 'src', 'locale');

  log('cyan', '\n📋 Checking i18n keys...\n');

  // Extract keys from code
  const codeKeys = extractI18nKeys(srcDir);
  log('blue', `Found ${codeKeys.size} unique i18n keys in code\n`);

  // Load locale files
  const { deKeys, enKeys } = loadLocales(localeDir);
  log('blue', `Found ${deKeys.size} keys in de.json`);
  log('blue', `Found ${enKeys.size} keys in en.json\n`);

  // Check for missing keys
  const missingInDe = [];
  const missingInEn = [];
  const missingInBoth = [];

  for (const [key] of codeKeys) {
    const inDe = deKeys.has(key);
    const inEn = enKeys.has(key);

    if (!inDe && !inEn) {
      missingInBoth.push(key);
    } else if (!inDe) {
      missingInDe.push(key);
    } else if (!inEn) {
      missingInEn.push(key);
    }
  }

  // Print results
  let hasIssues = false;

  if (missingInBoth.length > 0) {
    hasIssues = true;
    log('red', `❌ Missing in BOTH de.json and en.json (${missingInBoth.length}):`);
    for (const key of missingInBoth) {
      const locations = codeKeys.get(key);
      log('red', `   • ${key}`);
      for (const loc of locations) {
        log('red', `     at ${loc.file}:${loc.line}`);
      }
    }
    console.log();
  }

  if (missingInDe.length > 0) {
    hasIssues = true;
    log('yellow', `⚠️  Missing in de.json only (${missingInDe.length}):`);
    for (const key of missingInDe) {
      const locations = codeKeys.get(key);
      log('yellow', `   • ${key}`);
      for (const loc of locations.slice(0, 1)) {
        log('yellow', `     at ${loc.file}:${loc.line}`);
      }
    }
    console.log();
  }

  if (missingInEn.length > 0) {
    hasIssues = true;
    log('yellow', `⚠️  Missing in en.json only (${missingInEn.length}):`);
    for (const key of missingInEn) {
      const locations = codeKeys.get(key);
      log('yellow', `   • ${key}`);
      for (const loc of locations.slice(0, 1)) {
        log('yellow', `     at ${loc.file}:${loc.line}`);
      }
    }
    console.log();
  }

  // Unused keys in locale files
  const unusedInDe = [...deKeys].filter((k) => !codeKeys.has(k));
  const unusedInEn = [...enKeys].filter((k) => !codeKeys.has(k));

  if (unusedInDe.length > 0) {
    log('cyan', `💡 Unused in de.json (${unusedInDe.length}):`);
    for (const key of unusedInDe) {
      log('cyan', `   • ${key}`);
    }
    console.log();
  }

  if (unusedInEn.length > 0) {
    log('cyan', `💡 Unused in en.json (${unusedInEn.length}):`);
    for (const key of unusedInEn) {
      log('cyan', `   • ${key}`);
    }
    console.log();
  }

  if (!hasIssues) {
    log('green', '✅ All i18n keys are properly translated!\n');
  } else {
    process.exit(1);
  }
}

main();
