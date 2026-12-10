// Shared-password gate for /writing ("the locker room").
// The password lives only in the WRITING_PASSWORD env var. The cookie holds a SHA-256 of
// password + salt, so changing the password logs everyone out.

export const LOCKER_COOKIE = "locker";
const SALT = "daisydaines-locker-v1";

export async function lockerToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`${SALT}:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function expectedToken(): Promise<string | null> {
  const pw = process.env.WRITING_PASSWORD;
  return pw ? lockerToken(pw) : null;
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
