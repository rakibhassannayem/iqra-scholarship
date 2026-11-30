// Creates the first superadmin user so you can log in at /admin/login.
//
// Usage:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='secret123' npm run db:seed-admin
//
// Variables can also be set in .env.local:
//   ADMIN_NAME      (optional, default "Super Admin")
//   ADMIN_EMAIL     (required)
//   ADMIN_PASSWORD  (required, at least 8 characters)
//
// If the email already exists the script does nothing. Pass --reset to
// overwrite that user's name, password and role instead:
//   npm run db:seed-admin -- --reset

import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config({ path: ".env.local", quiet: true });

const name = (process.env.ADMIN_NAME ?? "Super Admin").trim();
// Login lowercases the email it receives, so store it lowercased too.
const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";
const reset = process.argv.includes("--reset");

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

if (!process.env.DATABASE_URL) fail("DATABASE_URL is not set (check .env.local).");
if (!email) fail("ADMIN_EMAIL is required.");
if (password.length < 8) fail("ADMIN_PASSWORD must be at least 8 characters.");
if (!name) fail("ADMIN_NAME must not be empty.");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();

  const existing = await client.query("SELECT id FROM users WHERE email = $1", [email]);

  if (existing.rowCount > 0 && !reset) {
    console.log(`User ${email} already exists, nothing changed. Use --reset to overwrite it.`);
  } else {
    const hash = await bcrypt.hash(password, 12);

    if (existing.rowCount > 0) {
      await client.query(
        "UPDATE users SET name = $1, password = $2, role = 'superadmin' WHERE email = $3",
        [name, hash, email],
      );
      console.log(`Reset superadmin ${email}.`);
    } else {
      await client.query(
        "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'superadmin')",
        [name, email, hash],
      );
      console.log(`Created superadmin ${email}.`);
    }
  }
} catch (error) {
  fail(error.message);
} finally {
  await client.end().catch(() => {});
}
