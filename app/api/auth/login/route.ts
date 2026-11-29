import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import User from '@/lib/models/User'
import { createSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return Response.json({ message: 'Email and password are required' }, { status: 400 })
    }

    await connectDB()

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return Response.json({ message: 'Invalid email or password' }, { status: 401 })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return Response.json({ message: 'Invalid email or password' }, { status: 401 })
    }

    const role = user.role.toLowerCase() as 'user' | 'admin'
    await createSession(user._id.toString(), role)

    return Response.json({
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role,
        userType: user.userType,
        points: user.points,
        availableBalance: user.availableBalance,
        totalEarned: user.totalEarned,
        totalWithdrawn: user.totalWithdrawn,
      },
    })
  } catch (error) {
    return Response.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
