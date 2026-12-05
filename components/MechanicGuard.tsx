'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/components/context/AuthContext'

const ALLOWED_PATHS = ['/dashboard/rewards']

export default function MechanicGuard() {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (loading || !user) return
    if (user.role === 'admin') return
    if (user.userType !== 'mechanic') return

    const allowed = ALLOWED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
    if (!allowed) router.replace('/dashboard/rewards')
  }, [user, loading, pathname, router])

  return null
}
