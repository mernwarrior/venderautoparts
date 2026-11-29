'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/context/AuthContext'

interface Order {
  _id: string
  items: { productId: string; title: string; stockId: string; quantity: number; price: number }[]
  totalAmount: number
  shippingCharge: number
  grandTotal: number
  status: string
  orderDate: string
  createdAt?: string
}

export default function OrdersPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [fetching, setFetching] = useState(true)

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  useEffect(() => {
    if (!user) return
    fetch('/api/orders').then((res) => res.json()).then((data) => setOrders(data.orders || [])).catch(() => setOrders([])).finally(() => setFetching(false))
  }, [user])

  if (loading || !user) return <div className="container-custom py-16 text-center">Loading orders...</div>
  return <div className="min-h-screen bg-gray-50 py-8 sm:py-12"><div className="container-custom max-w-4xl">
    <h1 className="text-2xl sm:text-3xl font-bold text-primary-dark mb-2">My Orders</h1>
    <p className="text-sm text-gray-500 mb-6">Your order history and item details</p>
    {fetching ? <div className="bg-white rounded-xl p-10 text-center text-gray-500">Loading your orders...</div> : orders.length === 0 ? <div className="bg-white rounded-xl p-10 text-center"><p className="text-lg font-semibold text-gray-700">No orders yet</p><p className="text-sm text-gray-500 mt-2">Your placed orders will appear here.</p></div> : <div className="space-y-4">
      {orders.map((order) => {
        const date = new Date(order.orderDate || order.createdAt || '')
        return <article key={order._id} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <header className="p-4 sm:p-5 bg-gray-50 border-b flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs text-gray-500">Order #{order._id.slice(-8)}</p><p className="text-sm font-medium mt-1">{Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString()}</p></div>
            <span className="capitalize rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-semibold">{order.status}</span>
          </header>
          <div className="p-4 sm:p-5">
            <h2 className="font-semibold text-primary-dark mb-3">Items ({order.items.length})</h2>
            <div className="divide-y">{order.items.map((item, index) => <div key={`${item.productId}-${index}`} className="py-3 first:pt-0 flex justify-between gap-3"><div className="min-w-0"><p className="font-medium text-sm">{item.title}</p><p className="text-xs text-gray-500 mt-1">Stock ID: {item.stockId} · Qty: {item.quantity} · ₹{item.price.toLocaleString('en-IN')} each</p></div><p className="text-sm font-semibold whitespace-nowrap">₹{(item.quantity * item.price).toLocaleString('en-IN')}</p></div>)}</div>
            <div className="border-t pt-3 mt-2 ml-auto max-w-xs space-y-1.5 text-sm"><div className="flex justify-between"><span className="text-gray-500">Items total</span><span>₹{order.totalAmount.toLocaleString('en-IN')}</span></div><div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>₹{(order.shippingCharge || 0).toLocaleString('en-IN')}</span></div><div className="flex justify-between border-t pt-2 font-bold text-base"><span>Order total</span><span className="text-accent">₹{order.grandTotal.toLocaleString('en-IN')}</span></div></div>
          </div>
        </article>
      })}
    </div>}
  </div></div>
}
