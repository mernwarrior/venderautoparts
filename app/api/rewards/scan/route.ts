import { connectDB } from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/lib/models/User'
import Product from '@/lib/models/Product'

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) return Response.json({ message: 'Please log in' }, { status: 401 })
    await connectDB()
    const user = await User.findById(session.userId)
    if (!user || user.userType !== 'mechanic') return Response.json({ message: 'Mechanic account required' }, { status: 403 })
    const { code: rawCode } = await req.json()
    if (typeof rawCode !== 'string' || !rawCode.trim()) return Response.json({ message: 'Invalid QR code' }, { status: 400 })
    let code = rawCode.trim()
    try {
      const parsed = new URL(code)
      code = new URLSearchParams(parsed.search).get('text')?.trim().split(/\s+/).pop() || code
    } catch { /* BarTender may encode the code directly */ }
    code = code.replace(/^Reward\s+Claim\s+Code:\s*/i, '').trim().toUpperCase()
    const product = await Product.findOneAndUpdate({ qrToken: code, qrStatus: 'Unused' }, { $set: { redeemedBy: user._id, redeemedAt: new Date(), redeemedByPhone: user.phone, qrStatus: 'Redeemed' } }, { new: true })
    if (!product) return Response.json({ message: 'This code is invalid, void, or already redeemed' }, { status: 409 })
    await User.updateOne({ _id: user._id }, { $inc: { points: product.rewardAmount, availableBalance: product.rewardAmount, totalEarned: product.rewardAmount } })
    return Response.json({ message: 'Reward points added', rewardAmount: product.rewardAmount })
  } catch (error: any) {
    return Response.json({ message: error.message || 'Could not redeem QR' }, { status: 500 })
  }
}
