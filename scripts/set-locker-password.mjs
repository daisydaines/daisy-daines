// Sets the writing ("locker room") password without ever writing it down.
// Asks for the password with hidden typing, hashes it the same way lib/locker.ts does,
// and writes only the hash into LOCKER_HASH.
//   node scripts/set-locker-password.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import readline from "node:readline";

const FILE = new URL("../lib/locker.ts", import.meta.url);
const SALT = "daisydaines-locker-v1";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl._writeToOutput = (s) => rl.output.write(s.includes("password") ? s : "*".repeat(s.length ? 1 : 0));
rl.question("locker password: ", (pw) => {
  rl.close();
  process.stdout.write("\n");
  const norm = pw.toLowerCase().replace(/\s+/g, "");
  if (!norm) {
    console.error("empty password, nothing changed");
    process.exit(1);
  }
  const hash = createHash("sha256").update(`${SALT}:${norm}`).digest("hex");
  const src = readFileSync(FILE, "utf8");
  const out = src.replace(/export const LOCKER_HASH: string \| null = [^;]*;/, `export const LOCKER_HASH: string | null = "${hash}";`);
  if (out === src && !src.includes(hash)) {
    console.error("couldn't find LOCKER_HASH in lib/locker.ts");
    process.exit(1);
  }
  writeFileSync(FILE, out);
  console.log(`saved. ${norm.length} characters, hash ${hash.slice(0, 8)}…`);
});
