'use client'

import Link from 'next/link'

export default function Hero() {
  return (
    <div className="relative min-h-[390px] sm:min-h-[440px] lg:min-h-[520px] flex items-center bg-primary-dark text-white overflow-hidden">

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-[url('/images/hero-1.jpg')] bg-cover bg-[center_60%] lg:hidden" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/90 via-primary-dark/70 to-primary-dark/45 z-0" />

      {/* Background Images */}
      <div className="absolute inset-0 opacity-25 hidden lg:block">
        <div className="grid grid-cols-3 h-full">
          <div
            className="bg-cover bg-center"
            style={{ backgroundImage: 'url(/images/hero-1.jpg)' }}
          />

          <div
            className="bg-cover bg-center"
            style={{ backgroundImage: 'url(/images/hero-2.jpg)' }}
          />

          <div
            className="bg-cover bg-center"
            style={{ backgroundImage: 'url(/images/hero-3.jpg)' }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="container-custom relative z-10">

        <div className="max-w-3xl py-8 sm:py-10 lg:py-12">

          <p className="uppercase tracking-[2px] sm:tracking-[5px] text-accent mb-3 sm:mb-4 text-[10px] sm:text-sm font-semibold">
            Trusted Auto Parts Manufacturer
          </p>

          <h1 className="text-3xl min-[380px]:text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4 sm:mb-6">
            High Quality
            <br />

            <span className="text-accent">
              Spare Parts
            </span>
          </h1>

          <p className="max-w-xl text-sm sm:text-lg lg:text-xl text-gray-100 mb-6 sm:mb-8 leading-relaxed">
            Premium quality Bajaj, TVS and motorcycle spare parts
            with precision engineering and long-lasting durability.
          </p>

          <div className="flex flex-col min-[380px]:flex-row gap-3 sm:gap-4">

            <Link
              href="/products"
              className="btn-primary inline-flex justify-center text-sm sm:text-base"
            >
              Explore Range
            </Link>

            <Link
              href="/contact"
              className="border border-white/80 px-5 sm:px-6 py-3 rounded-md hover:bg-white hover:text-black transition text-sm sm:text-base text-center"
            >
              Contact Us
            </Link>

          </div>

        </div>
      </div>
    </div>
  )
}
