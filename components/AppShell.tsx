'use client'

import { usePathname } from 'next/navigation'
import { useAuth } from '@/components/context/AuthContext'
import NavbarWrapper from '@/components/NavbarWrapper'
import Footer from '@/components/Footer'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const pathname = usePathname()

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-gray-50">
        <div className="animate-spin h-10 w-10 border-4 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  const isLoginPage = pathname === '/login'

  if (!user || isLoginPage) {
    return <main className="min-h-[100dvh]">{children}</main>
  }

  return (
    <>
      <NavbarWrapper />
      <main className="min-h-screen pb-16 md:pb-0">{children}</main>
      <Footer />
    </>
  )
}
