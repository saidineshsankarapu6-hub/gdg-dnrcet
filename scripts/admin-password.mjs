// Makes the server settings for the one admin account.
//   node scripts/admin-password.mjs            -> picks a strong random password
//   node scripts/admin-password.mjs "my pass"  -> uses your password
// Copy the printed lines into Vercel (Settings -> Environment Variables) and into .env.local.
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2] || randomBytes(12).toString("base64url");
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);

console.log(`Password (keep it safe, it is not stored anywhere): ${password}\n`);
console.log(`ADMIN_PASSWORD_HASH=${salt.toString("hex")}:${hash.toString("hex")}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
