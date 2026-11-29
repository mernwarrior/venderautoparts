import fs from 'node:fs'
import mongoose from 'mongoose'

const envFile = new URL('../.env', import.meta.url)
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').replace(/\s+#.*$/, '')
  }
}
const uri = process.env.MONGODB_URI
if (!uri) throw new Error('Set MONGODB_URI before importing QR codes')
const rows = JSON.parse(fs.readFileSync(new URL('../data/brand-qr-codes.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''))
await mongoose.connect(uri)
const collection = mongoose.connection.collection('products')
for (const row of rows) {
  await collection.updateOne(
    { qrToken: row.code },
    { $setOnInsert: {
      category: 'Brand Rewards', subCategory: 'QR Reward', title: `Reward QR ${row.code}`,
      description: 'BarTender brand reward QR code', stockId: row.code,
      amount: 0, saleAmount: 0, image: '', brandTitle: 'Brand Reward',
      urlSlug: `reward-${row.code.toLowerCase()}`, qrToken: row.code,
      rewardAmount: row.points, qrStatus: row.status,
      ...(row.status === 'Redeemed' ? { redeemedByPhone: row.phone, redeemedAt: row.redeemedAt ? new Date(row.redeemedAt) : undefined } : {}),
    } },
    { upsert: true },
  )
}
console.log(`Imported ${rows.length} QR reward codes (${rows.filter((row) => row.status === 'Unused').length} unused).`)
await mongoose.disconnect()
