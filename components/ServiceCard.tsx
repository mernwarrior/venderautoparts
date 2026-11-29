'use client'

import Link from 'next/link';

interface ServiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export default function ServiceCard({ icon, title, description }: ServiceCardProps) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 text-center border border-gray-100">
      <div className="text-2xl sm:text-4xl text-primary mb-3 flex justify-center">
        {icon}
      </div>
      <h3 className="text-xs sm:text-base font-bold text-primary-dark mb-2 min-h-8">{title}</h3>
      <p className="hidden sm:block text-gray-600 mb-4 text-sm leading-relaxed">{description}</p>
      <Link href="/services" className="text-accent hover:text-accent-dark font-semibold text-[10px] sm:text-sm inline-flex items-center gap-1">
        Read More
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}
