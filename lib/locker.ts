// Shared-password gate for /writing ("the locker room").
// The repo is public, so the password itself is never in the code: only LOCKER_HASH, the SHA-256 of
// salt + password. Guesses are lowercased and stripped of spaces before hashing, so "Bears 30" = "bears30".
// WRITING_PASSWORD in the environment, if set, overrides it. The cookie holds the hash, so changing the
// password logs everyone out.

export const LOCKER_COOKIE = "locker";
const SALT = "daisydaines-locker-v1";

// sha256(SALT + ":" + normalized password). Set or change it with: node scripts/set-locker-password.mjs
export const LOCKER_HASH: string | null = "944058d912b19c1babc53e16eedbf8fab2ce63e12a98bd02c6ab3530ecff536e";
export const LOCKER_HINT = [`esther's color`, `"tell me more"`, `my favorite basketball player's nickname`];
export const LOCKER_HINT_NOTE = "all one word. all lowercase.";

export const normalize = (pw: string) => pw.toLowerCase().replace(/\s+/g, "");

export async function lockerToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`${SALT}:${normalize(password)}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function expectedToken(): Promise<string | null> {
  const pw = process.env.WRITING_PASSWORD;
  return pw ? lockerToken(pw) : LOCKER_HASH;
}

// constant-time string compare
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// only allow redirects back into the writing section
export function safeNext(next: string | null | undefined): string {
  return next && /^\/writing(\/[a-z0-9-]*)?$/i.test(next) ? next : "/writing";
}
