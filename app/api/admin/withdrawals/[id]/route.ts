import mongoose from 'mongoose'
import { connectDB } from '@/lib/mongodb'
import { requireAdmin } from '@/lib/auth'
import User from '@/lib/models/User'
import Withdrawal from '@/lib/models/Withdrawal'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    if (!mongoose.isValidObjectId(id)) return Response.json({ message: 'Invalid request' }, { status: 400 })
    const { decision } = await req.json()
    if (!['approved', 'rejected'].includes(decision)) return Response.json({ message: 'Invalid decision' }, { status: 400 })
    await connectDB()
    const withdrawal = await Withdrawal.findOneAndUpdate({ _id: id, status: 'pending' }, { $set: { status: decision } }, { new: true })
    if (!withdrawal) return Response.json({ message: 'Request already handled or not found' }, { status: 404 })
    if (decision === 'approved') {
      await User.updateOne({ _id: withdrawal.userId }, { $inc: { points: -withdrawal.amount, totalWithdrawn: withdrawal.amount } })
    } else {
      await User.updateOne({ _id: withdrawal.userId }, { $inc: { availableBalance: withdrawal.amount } })
    }
    return Response.json({ withdrawal })
  } catch (error: any) {
    const status = error.message === 'Unauthorized' ? 401 : error.message === 'Forbidden' ? 403 : 500
    return Response.json({ message: error.message }, { status })
  }
}
