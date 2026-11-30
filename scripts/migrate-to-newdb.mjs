import fs from 'node:fs'
import mongoose from 'mongoose'

for (const line of fs.readFileSync(new URL('../.env', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
}

const LOCAL = 'mongodb://127.0.0.1:27017/Newautoparts'
const NEW = process.env.MONGODB_URI
if (!NEW) throw new Error('MONGODB_URI missing in .env')

const local = await mongoose.createConnection(LOCAL, { serverSelectionTimeoutMS: 15000 }).asPromise()
const target = await mongoose.createConnection(NEW, { serverSelectionTimeoutMS: 15000 }).asPromise()
console.log('Connected to local and new DB\n')

// ── Brand Rewards products ──────────────────────────────────────────
const rewards = await local.db.collection('products').find({ category: 'Brand Rewards' }).toArray()
let rIns = 0
let rSkip = 0
for (const doc of rewards) {
  const key = doc.qrToken ? { qrToken: doc.qrToken } : { _id: doc._id }
  const res = await target.db.collection('products').updateOne(key, { $setOnInsert: doc }, { upsert: true })
  if (res.upsertedCount) rIns++
  else rSkip++
}
console.log(`Brand Rewards: inserted ${rIns}, already present ${rSkip} (of ${rewards.length})`)

// ── Users (incl. admin) ─────────────────────────────────────────────
const users = await local.db.collection('users').find().toArray()
let uIns = 0
let uSkip = 0
for (const doc of users) {
  const key = doc.email ? { email: doc.email } : { _id: doc._id }
  const res = await target.db.collection('users').updateOne(key, { $setOnInsert: doc }, { upsert: true })
  if (res.upsertedCount) uIns++
  else uSkip++
}
console.log(`Users: inserted ${uIns}, already present ${uSkip} (of ${users.length})`)

console.log('\n✅ Migration complete')
await local.close()
await target.close()
