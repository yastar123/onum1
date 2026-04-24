import pg from "pg";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function ensure() {
  await pool.query(`
    INSERT INTO pricing_rules (id, global_margin_percent, service_margins, country_margins, rub_to_idr_rate)
    VALUES (1, 100, '[]'::jsonb, '[]'::jsonb, 180)
    ON CONFLICT (id) DO NOTHING;
  `);

  const email = "admin@onum.id";
  const exists = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (exists.rows.length === 0) {
    const hash = await bcrypt.hash("Admin12345!", 10);
    const apiKey = `onum_${randomBytes(24).toString("hex")}`;
    const ref = randomBytes(4).toString("hex").toUpperCase();
    const r = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, api_key, referral_code)
       VALUES ($1, $2, $3, 'admin', $4, $5) RETURNING id`,
      ["ONum Admin", email, hash, apiKey, ref],
    );
    const id = r.rows[0].id;
    await pool.query(
      `INSERT INTO wallets (user_id, balance) VALUES ($1, '0')`,
      [id],
    );
    console.log(`Created admin: ${email} / Admin12345!`);
  } else {
    console.log(`Admin exists: ${email}`);
  }

  const demoEmail = "demo@onum.id";
  const demoExists = await pool.query("SELECT id FROM users WHERE email = $1", [demoEmail]);
  if (demoExists.rows.length === 0) {
    const hash = await bcrypt.hash("Demo12345!", 10);
    const apiKey = `onum_${randomBytes(24).toString("hex")}`;
    const ref = randomBytes(4).toString("hex").toUpperCase();
    const r = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, api_key, referral_code)
       VALUES ($1, $2, $3, 'user', $4, $5) RETURNING id`,
      ["Demo User", demoEmail, hash, apiKey, ref],
    );
    const id = r.rows[0].id;
    await pool.query(
      `INSERT INTO wallets (user_id, balance) VALUES ($1, '50000')`,
      [id],
    );
    console.log(`Created demo: ${demoEmail} / Demo12345! (Rp 50.000)`);
  } else {
    console.log(`Demo exists: ${demoEmail}`);
  }
}

ensure()
  .then(() => pool.end())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
