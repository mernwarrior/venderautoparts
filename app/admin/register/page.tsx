'use client'

import { useState } from 'react'
import { useToast } from '@/components/context/ToastContext'

const inputClass = 'w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent'

export default function AdminRegisterPage() {
  const { showToast } = useToast()
  const [userType, setUserType] = useState<'retailer' | 'mechanic'>('retailer')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', city: '', pincode: '' })
  const [loading, setLoading] = useState(false)

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, userType }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to register user')
      showToast(`${data.user?.name || 'User'} registered successfully`, 'success')
      setForm({ name: '', email: '', password: '', phone: '', address: '', city: '', pincode: '' })
      setUserType('retailer')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to register user', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-primary-dark mb-8">Register User</h1>
      <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="mb-2 block text-sm font-semibold text-gray-700">Account type *</span>
            <div className="flex gap-2">
              {(['retailer', 'mechanic'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setUserType(type)}
                  className={`rounded-md border px-4 py-2 text-sm capitalize ${userType === type ? 'border-accent bg-accent/10 font-semibold text-accent' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
              <input id="name" type="text" value={form.name} onChange={update('name')} required className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
              <input id="email" type="email" value={form.email} onChange={update('email')} required className={inputClass} />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
              <input id="phone" type="tel" value={form.phone} onChange={update('phone')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-2">City</label>
              <input id="city" type="text" value={form.city} onChange={update('city')} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
              <input id="address" type="text" value={form.address} onChange={update('address')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="pincode" className="block text-sm font-semibold text-gray-700 mb-2">Pincode</label>
              <input id="pincode" type="text" value={form.pincode} onChange={update('pincode')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
              <input id="password" type="password" value={form.password} onChange={update('password')} required minLength={6} className={inputClass} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Registering...' : 'Register User'}
          </button>
        </form>
      </div>
    </div>
  )
}
