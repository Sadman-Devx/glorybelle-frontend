/**
 * TOTP (RFC 6238) for the admin end-to-end specs.
 *
 * The API accepts every one-time code only ONCE per 30-second step (replay protection), so two spec
 * files that log in as the same account inside one step would reject each other. The last used step
 * per secret is therefore kept in a small file shared by all spec files (Playwright runs them in
 * separate module instances, a module-level Map would not be shared).
 */
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const STATE_FILE = join(tmpdir(), 'glorybelle-e2e-totp-steps.json');

function readState(): Record<string, number> {
  try {
    return existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : {};
  } catch {
    return {};
  }
}

export function decodeBase32(secret: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const character of secret.replace(/[\s=-]/g, '').toUpperCase()) {
    const digit = alphabet.indexOf(character);
    if (digit < 0) throw new Error('E2E TOTP secret must be Base32.');
    value = (value << 5) | digit;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** A code for `secret` that has not been used yet (waits for the next 30 s step if needed). */
export async function nextTotpCode(secret: string): Promise<string> {
  const state = readState();
  const previous = state[secret] ?? -1;
  let step = Math.floor(Date.now() / 30_000);
  while (step <= previous) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    step = Math.floor(Date.now() / 30_000);
  }
  state[secret] = step;
  writeFileSync(STATE_FILE, JSON.stringify(state));

  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac('sha1', decodeBase32(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 1_000_000).padStart(6, '0');
}
