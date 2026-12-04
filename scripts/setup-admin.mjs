/**
 * Bootstraps the admin account and the local environment.
 *
 * - fills missing MONGODB_URI / AUTH_SECRET (never prints secrets)
 * - sets ADMIN_EMAIL / ADMIN_PASSWORD from arguments or existing values
 * - upserts that user in MongoDB with a bcrypt hash and an admin role
 *
 * Usage: node --env-file=.env.local scripts/setup-admin.mjs [email] [password]
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const ENV_PATH = ".env.local";
const email = (process.argv[2] || "muhammadibsam63@gmail.com").toLowerCase();
const password = process.argv[3] || "ibsam6447";

const defaults = {
  MONGODB_URI: "mongodb://127.0.0.1:27017/freelancerhub",
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD: password,
  APP_URL: "http://localhost:3000",
  NODE_ENV: "development",
};

const raw = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, "utf8") : "";
const lines = raw.split(/\r?\n/);
const seen = new Set();
const out = [];

for (const line of lines) {
  const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
  if (!m) {
    if (line.trim()) out.push(line);
    continue;
  }
  const key = m[1];
  seen.add(key);
  let value = m[2].trim().replace(/^["']|["']$/g, "");
  if (key === "ADMIN_EMAIL") value = email;
  else if (key === "ADMIN_PASSWORD") value = password;
  else if (key === "AUTH_SECRET" && value.length < 32) value = randomBytes(32).toString("hex");
  else if (!value && key in defaults) value = defaults[key];
  out.push(`${key}=${value}`);
}

for (const [key, value] of Object.entries(defaults)) {
  if (!seen.has(key)) out.push(`${key}=${value}`);
}
if (!seen.has("AUTH_SECRET")) out.push(`AUTH_SECRET=${randomBytes(32).toString("hex")}`);
if (!seen.has("APP_URL")) out.push(`APP_URL=${defaults.APP_URL}`);

writeFileSync(ENV_PATH, out.join("\n").replace(/\n+$/, "") + "\n", "utf8");

// Reload the file we just wrote so this process sees the same values.
const env = Object.fromEntries(
  out
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1)];
    })
);
const uri = env.MONGODB_URI || defaults.MONGODB_URI;

await mongoose.connect(uri);
const users = mongoose.connection.db.collection("users");

const passwordHash = await bcrypt.hash(password, 10);
const now = new Date();
const existing = await users.findOne({ email });

let result;
if (existing) {
  result = await users.updateOne(
    { _id: existing._id },
    { $set: { passwordHash, role: "superadmin", status: "active", emailVerified: true, updatedAt: now } }
  );
  result = { action: "updated", matched: result.matchedCount };
} else {
  const ins = await users.insertOne({
    name: "Muhammad Ibsam",
    email,
    passwordHash,
    role: "superadmin",
    status: "active",
    emailVerified: true,
    createdAt: now,
    updatedAt: now,
  });
  result = { action: "created", id: String(ins.insertedId) };
}

// A suspension created by an earlier test should never lock the owner out.
await users.updateOne({ email }, { $set: { status: "active" } });

console.log(JSON.stringify({ email, role: "superadmin", ...result }));
await mongoose.disconnect();
