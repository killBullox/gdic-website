import 'dotenv/config';
import { config as dotenvConfig } from 'dotenv';
import { Client } from 'basic-ftp';
dotenvConfig({ path: '.env.deploy' });

const c = new Client(30_000);
try {
  await c.access({
    host: process.env.FTP_HOST,
    user: process.env.FTP_USER,
    password: process.env.FTP_PASSWORD,
    port: 21,
    secure: false,
  });
  await c.cd('/www.gdiconsulting.it');
  for (const f of ['index.php', 'ver.php']) {
    try { await c.remove(f); console.log('Deleted', f); }
    catch (e) { console.log('Skip', f, '-', e.message); }
  }
} catch (e) { console.error('ERR:', e.message); } finally { c.close(); }
