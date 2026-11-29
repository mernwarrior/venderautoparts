import { connectDB } from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/lib/models/User'
import Withdrawal from '@/lib/models/Withdrawal'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return Response.json({ message: 'Please log in' }, { status: 401 })
    await connectDB()
    if (session.role === 'admin') {
      const withdrawals = await Withdrawal.find().populate('userId', 'name email phone address city pincode').sort({ createdAt: -1 })
      return Response.json({ withdrawals })
    }
    const withdrawals = await Withdrawal.find({ userId: session.userId }).sort({ createdAt: -1 })
    return Response.json({ withdrawals })
  } catch (error: any) { return Response.json({ message: error.message }, { status: 500 }) }
}

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'user') return Response.json({ message: 'Mechanic login required' }, { status: 401 })
    await connectDB()
    const user = await User.findById(session.userId)
    const { amount } = await req.json()
    if (!user || user.userType !== 'mechanic' || !Number.isFinite(amount) || amount <= 0) return Response.json({ message: 'Invalid withdrawal request' }, { status: 400 })
    const reserved = await User.updateOne({ _id: user._id, availableBalance: { $gte: amount } }, { $inc: { availableBalance: -amount } })
    if (!reserved.modifiedCount) return Response.json({ message: 'Insufficient available balance' }, { status: 400 })
    const withdrawal = await Withdrawal.create({ userId: user._id, amount })
    return Response.json({ withdrawal }, { status: 201 })
  } catch (error: any) { return Response.json({ message: error.message }, { status: 500 }) }
}
