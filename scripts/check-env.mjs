#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';

const { loadEnvConfig } = nextEnv;

const envLocalPath = path.resolve(process.cwd(), '.env.local');

/**
 * Literal values exactly as written in .env.local (quotes stripped, no expansion).
 * Needed to prove that loading did not silently rewrite a secret: `@next/env`
 * expands `$...`, so a password with `$` is truncated at load time while the file
 * still looks complete. This script used to load values by hand and therefore
 * reported a healthy 38-char password that the server never accepted.
 */
function readLiteralEnv(filePath) {
  const literal = {};
  if (!fs.existsSync(filePath)) return literal;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const eqIdx = trimmed.indexOf('=');
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    literal[key] = val;
  }
  return literal;
}

// Load through Next's own loader, exactly like `next build` / `next start` do.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');

let errors = 0;
let warnings = 0;

console.log('--- Checking Environment Variables ---');

// 0. Literal vs loaded: catches real `$VAR` expansion.
//    `\X` is a deliberate escape and Next unescapes it (`\$` -> `$`), so compare
//    against the unescaped literal — otherwise every correctly escaped secret
//    reports a false failure.
const literalEnv = readLiteralEnv(envLocalPath);
const secretKeys = ['SESSION_SECRET', 'ADMIN_PASSWORD', 'ADMIN_PASSWORD_HASH'];
for (const [key, literalValue] of Object.entries(literalEnv)) {
  const loadedValue = process.env[key];
  if (loadedValue === undefined) continue;
  const unescapedLiteral = literalValue.replace(/\\(.)/g, '$1');
  if (loadedValue === unescapedLiteral) continue;
  if (secretKeys.includes(key)) {
    console.error(
      `❌ ${key}: differs from .env.local after loading (written ${literalValue.length} chars, effective ${loadedValue.length} chars). ` +
        'Cause: an unescaped "$" is expanded as an environment variable. Escape it as \\$ or move the secret to the host environment.',
    );
    errors++;
  } else {
    console.warn(
      `⚠️  ${key}: value changed during env loading (written ${literalValue.length}, effective ${loadedValue.length} chars).`,
    );
  }
}

// 1. SESSION_SECRET
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.error('❌ SESSION_SECRET: Missing!');
  errors++;
} else if (sessionSecret.length < 32) {
  console.error(`❌ SESSION_SECRET: Length is ${sessionSecret.length} chars (must be >= 32)!`);
  errors++;
} else {
  console.log(`✅ SESSION_SECRET: Configured (${sessionSecret.length} chars)`);
}

// 2. ADMIN_EMAILS
const adminEmails = process.env.ADMIN_EMAILS;
if (!adminEmails || adminEmails.trim().length === 0) {
  console.error('❌ ADMIN_EMAILS: Missing or empty!');
  errors++;
} else {
  const count = adminEmails
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean).length;
  if (count === 0) {
    console.error('❌ ADMIN_EMAILS: No valid emails found in list!');
    errors++;
  } else {
    console.log(`✅ ADMIN_EMAILS: Configured (${count} email(s))`);
  }
}

// 3. ADMIN_PASSWORD_HASH or ADMIN_PASSWORD
const adminHash = process.env.ADMIN_PASSWORD_HASH;
const adminPassword = process.env.ADMIN_PASSWORD;

if (adminHash) {
  const parts = adminHash.split(':');
  if (parts.length === 2 && parts[0].length === 32 && parts[1].length === 128) {
    console.log('✅ ADMIN_PASSWORD_HASH: Configured and valid (scrypt salt:hex format)');
  } else {
    console.error('❌ ADMIN_PASSWORD_HASH: Invalid format! Must be salt:derivedKey hex.');
    errors++;
  }
} else if (adminPassword) {
  if (adminPassword.length >= 12) {
    console.log(
      `✅ ADMIN_PASSWORD: Configured (${adminPassword.length} effective chars) [Tip: prefer ADMIN_PASSWORD_HASH]`,
    );
  } else {
    console.error(`❌ ADMIN_PASSWORD: Too short (${adminPassword.length} chars, must be >= 12)!`);
    errors++;
  }
} else {
  console.error('❌ Neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set!');
  errors++;
}

// 4. Production warnings
if (process.env.NODE_ENV === 'production' && fs.existsSync(envLocalPath)) {
  console.warn('⚠️  Warning: .env.local file exists in production environment.');
  warnings++;
}

console.log('---------------------------------------');
if (errors > 0) {
  console.error(`Environment check failed with ${errors} error(s).`);
  process.exit(1);
} else {
  console.log('Environment configuration is valid.');
  process.exit(0);
}
