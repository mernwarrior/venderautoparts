import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/components/context/CartContext'
import { AuthProvider } from '@/components/context/AuthContext'
import { ToastProvider } from '@/components/context/ToastContext'
import MechanicGuard from '@/components/MechanicGuard'
import AppShell from '@/components/AppShell'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'K&V  Genuine Parts - Quality Three Wheeler Spare Parts',
  description:
    'High quality three wheeler spare parts for TVS and Bajaj auto rickshaws. Genuine parts with warranty.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <MechanicGuard />
              <AppShell>{children}</AppShell>
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
