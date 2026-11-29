import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Order from '@/lib/models/Order'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const session = await getSession()

    let orders
    if (session) {
      orders = await Order.find({ userId: session.userId }).sort({ createdAt: -1 })
    } else {
      orders = []
    }

    return Response.json({ orders })
  } catch (error) {
    return Response.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return Response.json({ message: 'Please log in before placing an order' }, { status: 401 })
    const body = await req.json()
    const requiredFields = ['firstName', 'lastName', 'address', 'mobile', 'city', 'pincode']
    if (requiredFields.some((field) => typeof body[field] !== 'string' || !body[field].trim())) {
      return Response.json({ message: 'Complete shipping address is required' }, { status: 400 })
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return Response.json({ message: 'Add at least one product to the order' }, { status: 400 })
    }
    await connectDB()

    const order = await Order.create({
      ...body,
      userId: session.userId,
      userEmail: undefined,
      status: 'pending',
    })

    return Response.json({
      message: 'Order placed successfully',
      data: { orderId: order._id, status: order.status },
    }, { status: 201 })
  } catch (error: any) {
    console.error('Order creation error:', error.message, error.stack)
    return Response.json({ message: error.message || 'Something went wrong', error: error.toString() }, { status: 500 })
  }
}
