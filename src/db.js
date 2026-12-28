import crypto from 'node:crypto';
import { rm } from 'node:fs/promises';
import { seedItems, seedSettings } from './seed.js';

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
    const dir = process.env.PGLITE_DIR || '.data';
    // Server keskin to'xtasa, qulf fayli qoladi va mahalliy baza qayta ochilmaydi
    await rm(`${dir}/postmaster.pid`, { force: true });
    db = new PGlite(dir);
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
    for (const [type, list] of Object.entries(seedItems))
      for (const [i, { sample = false, ...data }] of list.entries())
        await query('insert into items (type, sort, sample, data) values ($1,$2,$3,$4)', [type, i, sample, JSON.stringify(data)]);
  }
}

export const getSetting = async (key) => (await query('select value from settings where key=$1', [key]))[0]?.value;
export const setSetting = (key, value) =>
  query('insert into settings values ($1,$2) on conflict (key) do update set value=excluded.value', [key, JSON.stringify(value)]);
export const listItems = (type, all = false) =>
  query(`select * from items where type=$1 ${all ? '' : 'and published'} order by sort, id`, [type]);
