'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { FaBars, FaTimes, FaPhone, FaEnvelope, FaShoppingCart, FaUser, FaHome, FaStore, FaQrcode, FaClipboardList, FaBox, FaCoins } from 'react-icons/fa';
import { useAuth } from '@/components/context/AuthContext';

interface NavbarProps {
  cartCount: number;
  user?: { name: string; role: string; userType?: string } | null;
}

export default function Navbar({ cartCount, user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const isMechanic = user?.role !== 'admin' && user?.userType === 'mechanic';

  const toggleMenu = () => setIsOpen(!isOpen);
  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    router.push('/');
  };

  return (
    <>
      {/* Top Bar */}
      <div className="bg-primary-dark text-white py-2">
        <div className="container-custom flex justify-between items-center text-xs sm:text-sm">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <a href="tel:+919646667101" className="flex items-center gap-1 sm:gap-2 hover:text-accent whitespace-nowrap">
              <FaPhone className="text-xs flex-shrink-0" />
              <span className="hidden sm:inline">Call Us:</span>
              <span>+91 - 9646667101</span>
            </a>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <FaEnvelope className="text-xs flex-shrink-0" />
            <a href="mailto:k&v-genuineparts@gamil.com" className="hover:text-accent truncate max-w-[120px] sm:max-w-none">
               k&v-genuineparts@gamil.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
  <img
    src="/images/logo.png"
    alt="K&V Genuine Parts Logo"
    className="w-38 h-14 object-contain"
  />

  {/* <div
    className="bg-accent text-white px-4 py-2 font-bold text-2xl"
    style={{
      clipPath: 'polygon(0 0, 100% 0, 90% 100%, 0% 100%)'
    }}
  >
    K&V Genuine Parts
  </div> */}
</Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {!isMechanic && (
                <>
              <Link href="/" className="text-gray-700 hover:text-accent font-semibold transition-colors">
                Home
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-accent font-semibold transition-colors">
                About
              </Link>
              <Link href="/services" className="text-gray-700 hover:text-accent font-semibold transition-colors">
                Services
              </Link>
              
              {/* Products Dropdown */}
              <div className="relative group">
                <button className="text-gray-700 hover:text-accent font-semibold transition-colors flex items-center gap-1">
                  Products
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className="absolute left-0 mt-2 w-48 bg-white shadow-lg rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <Link href="/products" className="block px-4 py-2 hover:bg-gray-100">All Products</Link>
                  <Link href="/products/tvs" className="block px-4 py-2 hover:bg-gray-100">TVS Parts</Link>
                  <Link href="/products/bajaj" className="block px-4 py-2 hover:bg-gray-100">Bajaj Auto Parts</Link>
                </div>
              </div>

              <Link href="/contact" className="text-gray-700 hover:text-accent font-semibold transition-colors">
                Contact
              </Link>
                </>
              )}

              {isMechanic && (
                <Link href="/dashboard/rewards" className="text-gray-700 hover:text-accent font-semibold transition-colors flex items-center gap-2">
                  <FaQrcode /> QR Rewards
                </Link>
              )}

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-gray-700 hover:text-accent font-semibold"
                  >
                    <FaUser />
                    <span className="max-w-[100px] truncate">{user.name}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md py-2"
                      onMouseLeave={() => setUserMenuOpen(false)}>
                      {!isMechanic && <Link href="/dashboard" className="block px-4 py-2 hover:bg-gray-100">Dashboard</Link>}
                      {isMechanic && <Link href="/dashboard/rewards" className="block px-4 py-2 hover:bg-gray-100">QR Rewards / Scan</Link>}
                      {user.role === 'admin' && (
                        <Link href="/admin" className="block px-4 py-2 hover:bg-gray-100">Admin Panel</Link>
                      )}
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100">Logout</button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login" className="text-gray-700 hover:text-accent font-semibold transition-colors">
                  Login
                </Link>
              )}

              {!isMechanic && (
                <Link href="/cart" className="relative">
                  <div className="flex items-center gap-2 text-gray-700 hover:text-accent">
                    <FaShoppingCart className="text-xl" />
                    <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  </div>
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Link href={isMechanic ? '/dashboard/rewards' : user ? '/dashboard' : '/login'} aria-label="Profile" className="md:hidden text-xl text-primary p-2">
              <FaUser />
            </Link>
            <button onClick={toggleMenu} className="hidden text-2xl text-primary">
              {isOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="container-custom py-4 space-y-4">
              <Link href="/" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                Home
              </Link>
              <Link href="/about" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                About
              </Link>
              <Link href="/services" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                Services
              </Link>
              
              <div>
                <button 
                  onClick={() => setProductsOpen(!productsOpen)} 
                  className="w-full text-left text-gray-700 hover:text-accent font-semibold flex justify-between items-center"
                >
                  Products
                  <svg className={`w-4 h-4 transition-transform ${productsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {productsOpen && (
                  <div className="ml-4 mt-2 space-y-2">
                    <Link href="/products" className="block text-gray-600 hover:text-accent" onClick={toggleMenu}>All Products</Link>
                    <Link href="/products/tvs" className="block text-gray-600 hover:text-accent" onClick={toggleMenu}>TVS Parts</Link>
                    <Link href="/products/bajaj" className="block text-gray-600 hover:text-accent" onClick={toggleMenu}>Bajaj Auto Parts</Link>
                  </div>
                )}
              </div>

              <Link href="/contact" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                Contact
              </Link>

              {user ? (
                <>
                  <Link href="/dashboard" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                    Dashboard
                  </Link>
                  {user.userType === 'mechanic' && <Link href="/dashboard/rewards" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>QR Rewards</Link>}
                  {user.role === 'admin' && (
                    <Link href="/admin" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                      Admin Panel
                    </Link>
                  )}
                </>
              ) : (
                <Link href="/login" className="block text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                  Login
                </Link>
              )}

              <Link href="/cart" className="flex items-center gap-3 text-gray-700 hover:text-accent font-semibold" onClick={toggleMenu}>
                <FaShoppingCart />
                Cart ({cartCount})
              </Link>
            </div>
          </div>
        )}
      </nav>
      <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-0 inset-x-0 z-[60] border-t border-gray-200 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(15,23,42,0.08)] safe-area-bottom">
        <div className={`grid h-16 ${user?.userType === 'mechanic' && user?.role !== 'admin' ? 'grid-cols-1' : 'grid-cols-5'}`}>
          {(user?.role === 'admin' ? [
            { href: '/admin', label: 'Home', icon: FaHome },
            { href: '/admin/orders', label: 'Orders', icon: FaClipboardList },
            { href: '/admin/points', label: 'Points', icon: FaCoins },
            { href: '/admin/products', label: 'Products', icon: FaBox },
            { href: '/admin/contacts', label: 'Contact', icon: FaEnvelope },
          ] : user?.userType === 'mechanic' ? [
            { href: '/dashboard/rewards', label: 'Scan', icon: FaQrcode },
          ] : [
            { href: '/', label: 'Home', icon: FaHome },
            { href: '/products', label: 'Shop', icon: FaStore },
            { href: '/cart', label: `Cart${cartCount ? ` (${cartCount})` : ''}`, icon: FaShoppingCart },
            ...(!user ? [{ href: '/contact', label: 'Contact', icon: FaPhone }] : []),
            ...(user ? [{ href: '/dashboard/orders', label: 'Orders', icon: FaClipboardList }] : []),
            { href: user ? '/dashboard' : '/login', label: 'Profile', icon: FaUser },
          ]).map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
            return <Link key={item.label} href={item.href} aria-current={active ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? 'text-accent' : 'text-gray-500'}`}><item.icon className="text-lg" />{item.label}</Link>
          })}
        </div>
      </nav>
    </>
  );
}
