'use client'

import Link from 'next/link'
import { FaFacebookF, FaLinkedinIn, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa'

const linkClass = 'text-gray-300 hover:text-white transition-colors text-sm'

export default function Footer() {
  return <footer className="bg-primary-dark text-white">
    <div className="container-custom py-9 sm:py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-8 sm:gap-10">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="bg-accent text-white px-4 py-2 font-bold text-xl sm:text-2xl inline-block mb-3" style={{ clipPath: 'polygon(0 0, 100% 0, 90% 100%, 0% 100%)' }}>VENDER</Link>
          <p className="text-sm text-gray-300 leading-relaxed max-w-xs">Quality three wheeler spare parts, built with experience and care.</p>
          <div className="flex gap-3 mt-4">
            <a href="https://www.facebook.com/" aria-label="Facebook" className="bg-white/10 text-white p-2.5 rounded-lg hover:bg-accent transition-colors"><FaFacebookF /></a>
            <a href="https://www.linkedin.com/" aria-label="LinkedIn" className="bg-white/10 text-white p-2.5 rounded-lg hover:bg-accent transition-colors"><FaLinkedinIn /></a>
          </div>
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-bold mb-3 sm:mb-4">Quick links</h3>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5">
          <li><Link href="/about" className={linkClass}>About</Link></li><li><Link href="/services" className={linkClass}>Services</Link></li><li><Link href="/contact" className={linkClass}>Contact</Link></li><li><Link href="/privacy-policy" className={linkClass}>Policy</Link></li>
          </ul>
        </div>
        <div className="col-span-2 md:col-span-2">
          <h3 className="text-sm sm:text-base font-bold mb-3 sm:mb-4">Contact us</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-sm text-gray-300">
            <a href="tel:+919266323328" className="flex items-start gap-3 hover:text-white"><FaPhoneAlt className="mt-1 shrink-0 text-accent" /><span>+91 92663 23328</span></a>
            <a href="mailto:venderautoparts@hotmail.com" className="flex items-start gap-3 hover:text-white break-all"><FaEnvelope className="mt-1 shrink-0 text-accent" /><span>venderautoparts@hotmail.com</span></a>
            <p className="sm:col-span-2 flex items-start gap-3 leading-relaxed"><FaMapMarkerAlt className="mt-1 shrink-0 text-accent" /><span>Sidhauli Canal Expressway, in front of International School, Ludhiana (141421), Punjab, India.</span></p>
          </div>
        </div>
      </div>
    </div>
    <div className="bg-primary/80 py-4 mb-16 md:mb-0">
      <div className="container-custom flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left text-xs sm:text-sm text-gray-300">
        <span>© {new Date().getFullYear()} Vender Auto Parts. All rights reserved.</span><span>Quality parts. Reliable service.</span>
      </div>
    </div>
  </footer>
}
