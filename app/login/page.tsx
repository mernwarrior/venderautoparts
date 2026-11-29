'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { login, user } = useAuth()

  const getPostLoginPath = (role?: string) => {
    if (role === 'admin') return '/admin'
    const returnTo = new URLSearchParams(window.location.search).get('returnTo')
    return returnTo?.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/dashboard'
  }

  useEffect(() => {
    if (user) router.replace(getPostLoginPath(user.role))
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      const res = await fetch('/api/auth/me')
      const data = await res.json()
      router.replace(getPostLoginPath(data.user.role))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (user) return null

  return (
    <div className="min-h-[calc(100dvh-7.25rem)] flex items-center justify-center bg-gray-50 px-4 py-6 sm:py-10">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-md sm:p-8">
        <h1 className="text-3xl font-bold text-primary-dark text-center mb-8">Login</h1>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-md px-4 py-2 text-sm mb-6">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <button type="submit" disabled={loading}
            className="btn-primary w-full disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-gray-600 mt-6">
          Don&apos;t have an account? <Link href="/register" className="text-accent hover:underline font-semibold">Register</Link>
        </p>
      </div>
    </div>
  )
}
