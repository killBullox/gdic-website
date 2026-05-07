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
  const cwd = await c.pwd();
  console.log('PWD:', cwd);
  const list = await c.list();
  console.log('Contents of', cwd + ':');
  for (const f of list) {
    console.log(' ', f.type === 2 ? '[DIR]' : '[FILE]', f.name, f.size);
  }
} catch (e) {
  console.error('ERR:', e.message);
} finally {
  c.close();
}
