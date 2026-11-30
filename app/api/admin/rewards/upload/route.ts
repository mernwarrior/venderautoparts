import { NextRequest } from 'next/server'
import * as XLSX from 'xlsx'
import { connectDB } from '@/lib/mongodb'
import Product from '@/lib/models/Product'
import { requireAdmin } from '@/lib/auth'

export const runtime = 'nodejs'

const normHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')

const FIELD_ALIASES: Record<string, string[]> = {
  code: ['code', 'qrcode', 'qr', 'token', 'qrtoken', 'claimcode'],
  points: ['points', 'point', 'reward', 'rewardamount', 'rewardpoints', 'amount', 'value'],
  status: ['status', 'qrstatus'],
  phone: ['phone', 'mobile', 'phoneno', 'mobileno', 'redeemedbyphone', 'redeemedphone'],
  redeemedAt: ['redeemedat', 'redeemeddate', 'date', 'redeemedon'],
}

function pick(row: Record<string, unknown>, field: string) {
  for (const alias of FIELD_ALIASES[field]) {
    if (row[alias] !== undefined && row[alias] !== null && row[alias] !== '') return row[alias]
  }
  return undefined
}

function parseRows(buffer: Buffer, fileName: string) {
  const name = fileName.toLowerCase()
  const workbook = name.endsWith('.csv') || name.endsWith('.txt')
    ? XLSX.read(buffer.toString('utf8'), { type: 'string' })
    : XLSX.read(buffer, { type: 'buffer' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!sheet) return []
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: false })
  return raw.map((row) => {
    const normalized: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(row)) normalized[normHeader(key)] = value
    return normalized
  })
}

function normalizeStatus(value: unknown) {
  const s = String(value ?? '').trim().toLowerCase()
  if (!s) return undefined
  if (s.startsWith('redeem') || s === 'used') return 'Redeemed'
  if (s.startsWith('void') || s === 'cancel' || s === 'cancelled' || s === 'canceled') return 'Void'
  return 'Unused'
}

async function deleteByCodes(rows: Record<string, unknown>[]) {
  const codes = new Set<string>()
  for (const row of rows) {
    const code = String(pick(row, 'code') ?? '').trim().toUpperCase()
    if (code) codes.add(code)
  }
  const list = [...codes]
  if (!list.length) {
    return Response.json({ message: 'No "code" column or values found in file' }, { status: 400 })
  }
  const del = await Product.deleteMany({ category: 'Brand Rewards', qrToken: { $in: list } })
  return Response.json({
    message: 'QR codes deleted successfully',
    total: rows.length,
    requested: list.length,
    deleted: del.deletedCount || 0,
  })
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    await connectDB()

    const formData = await req.formData()
    const action = String(formData.get('action') || 'upsert')

    if (action === 'deleteAll') {
      const del = await Product.deleteMany({ category: 'Brand Rewards' })
      return Response.json({
        message: 'All reward QR codes deleted',
        deleted: del.deletedCount || 0,
      })
    }

    const file = formData.get('file') as File | null
    const replace = String(formData.get('replace') || '') === 'true'

    if (!file) return Response.json({ message: 'No file provided' }, { status: 400 })
    const name = file.name.toLowerCase()
    if (!/\.(xlsx|xls|csv|txt)$/.test(name)) {
      return Response.json({ message: 'Please upload an .xlsx, .xls or .csv file' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const rows = parseRows(buffer, file.name)
    if (!rows.length) return Response.json({ message: 'File has no rows' }, { status: 400 })

    if (action === 'delete') return await deleteByCodes(rows)

    const codes = new Set<string>()
    const errors: string[] = []
    let inserted = 0
    let updated = 0
    let skipped = 0

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const rawCode = pick(row, 'code')
      const code = String(rawCode ?? '').trim().toUpperCase()
      if (!code) { skipped++; continue }
      if (codes.has(code)) { skipped++; continue }
      codes.add(code)

      const pointsRaw = pick(row, 'points')
      const pointsNum = Number(String(pointsRaw ?? '').replace(/[^\d.-]/g, ''))
      const rewardAmount = Number.isFinite(pointsNum) && pointsNum > 0 ? pointsNum : 0

      const qrStatus = normalizeStatus(pick(row, 'status'))
      const phoneRaw = pick(row, 'phone')
      const phone = phoneRaw === undefined ? undefined : String(phoneRaw).trim()
      const redeemedAtRaw = pick(row, 'redeemedAt')
      const redeemedAt = redeemedAtRaw ? new Date(String(redeemedAtRaw)) : undefined

      const set: Record<string, unknown> = {
        category: 'Brand Rewards',
        subCategory: 'QR Reward',
        title: `Reward QR ${code}`,
        description: 'Brand reward QR code',
        stockId: code,
        amount: 0,
        saleAmount: 0,
        image: '',
        brandTitle: 'Brand Reward',
        urlSlug: `reward-${code.toLowerCase()}`,
        qrToken: code,
        rewardAmount,
      }
      const unset: Record<string, ''> = {}

      if (qrStatus) {
        set.qrStatus = qrStatus
        if (qrStatus === 'Redeemed') {
          if (phone) set.redeemedByPhone = phone
          if (redeemedAt && !Number.isNaN(redeemedAt.getTime())) set.redeemedAt = redeemedAt
        } else {
          unset.redeemedBy = ''
          unset.redeemedAt = ''
          unset.redeemedByPhone = ''
        }
      }

      try {
        const result = await Product.updateOne(
          { qrToken: code },
          { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
          { upsert: true },
        )
        if (result.upsertedCount) inserted++
        else if (result.matchedCount) updated++
        else skipped++
      } catch (err) {
        const e = err as { code?: number; message?: string }
        if (e?.code === 11000) {
          errors.push(`${code}: duplicate value conflict`)
          skipped++
        } else {
          errors.push(`${code}: ${e?.message || 'failed'}`)
        }
      }
    }

    let removed = 0
    if (replace) {
      const list = [...codes]
      const del = await Product.deleteMany({ category: 'Brand Rewards', qrToken: { $nin: list } })
      removed = del.deletedCount || 0
    }

    return Response.json({
      message: 'QR list uploaded successfully',
      total: rows.length,
      inserted,
      updated,
      skipped,
      removed,
      errors: errors.slice(0, 20),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed'
    const status = message === 'Unauthorized' ? 401 : message === 'Forbidden' ? 403 : 500
    return Response.json({ message }, { status })
  }
}
