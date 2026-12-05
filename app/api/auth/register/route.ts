import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import User from '@/lib/models/User'
import { requireAdmin } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    try {
      await requireAdmin()
    } catch {
      return Response.json({ message: 'Only admins can register users' }, { status: 403 })
    }

    const { name, email, password, phone, address, city, pincode, userType } = await req.json()

    if (!name || !email || !password) {
      return Response.json({ message: 'All fields are required' }, { status: 400 })
    }

    if (password.length < 6) {
      return Response.json({ message: 'Password must be at least 6 characters' }, { status: 400 })
    }
    if (userType && !['retailer', 'mechanic'].includes(userType)) {
      return Response.json({ message: 'Invalid account type' }, { status: 400 })
    }

    await connectDB()

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return Response.json({ message: 'Email already registered' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || undefined,
      address: address || undefined,
      city: city || undefined,
      pincode: pincode || undefined,
      role: 'user',
      userType: userType || 'retailer',
    })

    return Response.json({
      message: 'Registration successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        pincode: user.pincode,
        role: user.role,
        userType: user.userType,
        points: user.points,
        availableBalance: user.availableBalance,
        totalEarned: user.totalEarned,
        totalWithdrawn: user.totalWithdrawn,
      },
    }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Something went wrong'
    console.error('Register error:', message, error instanceof Error ? error.stack : undefined)
    return Response.json({ message }, { status: 500 })
  }
}
