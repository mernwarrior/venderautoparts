import fs from 'node:fs'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const envFile = new URL('../.env', import.meta.url)
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').replace(/\s+#.*$/, '')
  }
}

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is missing from .env')
const email = 'admin@autoparts.test'
const password = 'Admin@12345'

await mongoose.connect(uri)
const users = mongoose.connection.collection('users')
const passwordHash = await bcrypt.hash(password, 10)
await users.updateOne(
  { email },
  { $set: { name: 'Admin', email, password: passwordHash, role: 'admin', userType: 'retailer' }, $setOnInsert: { points: 0, availableBalance: 0, totalEarned: 0, totalWithdrawn: 0, createdAt: new Date() }, $currentDate: { updatedAt: true } },
  { upsert: true },
)
console.log(`Admin account ready: ${email}`)
await mongoose.disconnect()
