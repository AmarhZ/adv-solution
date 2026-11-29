import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';
const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error('Pemakaian: npm run admin -- email@anda.com "kata-sandi-min-10-karakter"'); process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const hash = await bcrypt.hash(password, 12);
await sql`INSERT INTO admins (email, password_hash) VALUES (${email.toLowerCase()}, ${hash})
          ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`;
console.log('Admin siap:', email);
