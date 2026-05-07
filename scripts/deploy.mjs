#!/usr/bin/env node
/**
 * Deploy automatico su Aruba Hosting Basic Linux via FTP per GDIC.
 *
 * Uso:
 *   npm run deploy
 *   npm run deploy:dry
 */

import 'dotenv/config';
import { config as dotenvConfig } from 'dotenv';
import { Client } from 'basic-ftp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, posix as posixPath } from 'node:path';
import { existsSync, readdirSync, statSync } from 'node:fs';

dotenvConfig({ path: '.env.deploy' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '..');
const distDir = resolve(projectRoot, 'dist');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const required = ['FTP_HOST', 'FTP_USER', 'FTP_PASSWORD'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`\n  X Variabili mancanti in .env.deploy: ${missing.join(', ')}\n`);
  process.exit(1);
}

if (!existsSync(distDir)) {
  console.error(`\n  X La cartella dist/ non esiste. Lancia prima 'npm run build'.\n`);
  process.exit(1);
}

const config = {
  host: process.env.FTP_HOST,
  user: process.env.FTP_USER,
  password: process.env.FTP_PASSWORD,
  port: Number(process.env.FTP_PORT ?? 21),
  secure: process.env.FTP_SECURE === 'true',
  remoteDir: process.env.FTP_REMOTE_DIR ?? '/',
};

function fmtBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

function listLocal(dir, base = '') {
  const out = [];
  for (const item of readdirSync(dir)) {
    const localPath = `${dir}/${item}`;
    const remoteRel = base ? `${base}/${item}` : item;
    const st = statSync(localPath);
    if (st.isDirectory()) {
      out.push({ type: 'dir', remoteRel });
      out.push(...listLocal(localPath, remoteRel));
    } else {
      out.push({ type: 'file', localPath, remoteRel, size: st.size });
    }
  }
  return out;
}

async function tryMkd(client, dir) {
  try {
    await client.send('MKD ' + dir);
  } catch (e) {
    // Ignora se già esiste (550 / 521 / ecc.)
  }
}

async function main() {
  console.log(`\n  GD IC - Deploy Aruba\n`);
  console.log(`  Host:    ${config.host}:${config.port}${config.secure ? ' (FTPS)' : ''}`);
  console.log(`  User:    ${config.user}`);
  console.log(`  Remote:  ${config.remoteDir}`);
  console.log(`  Local:   ${distDir}`);
  if (dryRun) console.log(`  DRY RUN`);
  console.log('');

  const items = listLocal(distDir);
  const dirs = items.filter((i) => i.type === 'dir');
  const files = items.filter((i) => i.type === 'file');
  const totalBytes = files.reduce((a, f) => a + f.size, 0);

  console.log(`  Files: ${files.length}    Dirs: ${dirs.length}    Total: ${fmtBytes(totalBytes)}\n`);

  if (dryRun) {
    console.log('  Solo simulazione.');
    return;
  }

  const client = new Client(60_000);
  client.ftp.verbose = false;
  const start = Date.now();

  try {
    console.log('  -> Connessione FTP...');
    await client.access({
      host: config.host,
      user: config.user,
      password: config.password,
      port: config.port,
      secure: config.secure,
    });
    console.log('  OK Connesso\n');

    // CWD a remoteDir (di solito "/")
    await client.cd(config.remoteDir);

    // Pre-crea tutte le sottocartelle in ordine (parent prima)
    if (dirs.length) {
      console.log(`  -> Creazione struttura cartelle (${dirs.length})...`);
      for (const d of dirs) {
        await tryMkd(client, d.remoteRel);
      }
      console.log('  OK Cartelle pronte\n');
    }

    // Upload file uno per uno
    console.log(`  -> Upload ${files.length} file...`);
    let uploaded = 0;
    for (const f of files) {
      await client.uploadFrom(f.localPath, f.remoteRel);
      uploaded++;
      if (uploaded % 5 === 0 || uploaded === files.length) {
        process.stdout.write(`\r     ${uploaded}/${files.length} `);
      }
    }
    process.stdout.write('\n');

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`\n  OK Deploy completato in ${elapsed}s`);
    console.log(`  File: ${files.length}    Size: ${fmtBytes(totalBytes)}`);
    console.log(`\n  Live su: https://gdiconsulting.it/\n`);
  } catch (err) {
    console.error(`\n  X Errore deploy:`);
    console.error(`    ${err.message}\n`);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

main();
