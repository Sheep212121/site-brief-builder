// Sets the designer PIN. Only its SHA-256 goes into .env.local, never the PIN itself.
// Run: node scripts/set-pin.mjs
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const file = process.env.PIN_ENV_FILE || new URL("../.env.local", import.meta.url);
const rl = createInterface({ input: process.stdin });
process.stdout.write("Type a new designer PIN (8 or more letters or numbers), then press Enter: ");
const { value } = await rl[Symbol.asyncIterator]().next();
rl.close();
const pin = (value || "").trim();
if (pin.length < 8) {
  console.log("Not saved: use 8 or more letters or numbers.");
  process.exit(1);
}
const line = `NEXT_PUBLIC_STUDIO_HASH=${createHash("sha256").update(pin).digest("hex")}`;
const old = existsSync(file) ? readFileSync(file, "utf8") : "";
const next = /^NEXT_PUBLIC_STUDIO_HASH=.*$/m.test(old)
  ? old.replace(/^NEXT_PUBLIC_STUDIO_HASH=[^\r\n]*/m, line)
  : `${old}${old && !old.endsWith("\n") ? "\n" : ""}${line}\n`;
writeFileSync(file, next);
console.log("Saved. Reload the planner and unlock it with the new PIN.");
