import crypto from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { seedItems, seedSettings } from './seed.js';
import { seedItems2 } from './seed2.js';

let db;

export const query = async (text, params) => (await db.query(text, params)).rows;

export async function initDb() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    // Neon bo'sh turganda ulanishni uzadi: bu serverni yiqitmasligi kerak
    db.on('error', (e) => console.error('db idle error:', e.message));
  } else if (process.env.NODE_ENV === 'production' || process.env.RENDER) {
    throw new Error('DATABASE_URL kiritilmagan');
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    // Loyiha papkasida emas: OneDrive uni "faqat o'qish" qilib qo'yadi va baza qayta ochilmaydi
    db = new PGlite(process.env.PGLITE_DIR || join(homedir(), '.oquv-markaz-data'));
  }

  for (const sql of [
    `create table if not exists settings (key text primary key, value jsonb not null)`,
    `create table if not exists items (
      id serial primary key, type text not null, sort int not null default 0,
      published boolean not null default true, sample boolean not null default false, data jsonb not null)`,
    `create table if not exists leads (
      id serial primary key, name text not null, phone text not null, age int, course text not null default '',
      message text not null default '', level text not null default '', lang text not null,
      status text not null default 'new', note text not null default '', created_at timestamptz not null default now())`,
    `create table if not exists images (id serial primary key, mime text not null, data bytea not null)`,
  ]) await query(sql);

  // Birinchi ishga tushishdagina boshlang'ich kontent yoziladi
  const first = await query(
    `insert into settings values ('secret', $1) on conflict do nothing returning key`,
    [JSON.stringify(crypto.randomBytes(32).toString('hex'))]);
  if (first.length) {
    await query(`insert into settings values ('site', $1) on conflict do nothing`, [JSON.stringify(seedSettings)]);
    await addItems(seedItems);
  }
  // Keyin qo'shilgan to'plam: eski bazaga ham bir marta yoziladi, o'chirilgan yozuvlar qaytmaydi
  if ((await query(`insert into settings values ('seed2', 'true') on conflict do nothing returning key`)).length)
    await addItems(seedItems2);
}

async function addItems(items) {
  for (const [type, list] of Object.entries(items))
    for (const [i, { sample = false, sort = i, ...data }] of list.entries())
      await query('insert into items (type, sort, sample, data) values ($1,$2,$3,$4)', [type, sort, sample, JSON.stringify(data)]);
}

export const getSetting = async (key) => (await query('select value from settings where key=$1', [key]))[0]?.value;
export const setSetting = (key, value) =>
  query('insert into settings values ($1,$2) on conflict (key) do update set value=excluded.value', [key, JSON.stringify(value)]);
export const listItems = (type, all = false) =>
  query(`select * from items where type=$1 ${all ? '' : 'and published'} order by sort, id`, [type]);
