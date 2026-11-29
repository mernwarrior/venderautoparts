'use client'

import Link from 'next/link'
import { Product } from '@/types'
import Image from 'next/image'
import { useToast } from '@/components/context/ToastContext'

interface ProductCardProps {
  product: Product
  addToCart: (product: Product) => void
}

export default function ProductCard({ product, addToCart }: ProductCardProps) {
  const { showToast } = useToast()
  const imageUrl = product?.image?.startsWith('http')
    ? product?.image
    : product?.image

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    addToCart(product)
    showToast(`${product.title} added to cart!`, 'success')
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group">
      <Link href={`/products/${product._id}`} className="block">
      <div className="relative h-32 sm:h-44 lg:h-48 overflow-hidden bg-gray-50">
        <Image
          src={imageUrl || '/placeholder.png'}
          alt={product?.title || 'Product image'}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      </Link>

      <div className="p-3 sm:p-4">
        <div className="text-[9px] sm:text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider truncate">
          {product.brandTitle} • {product.subCategory}
        </div>

        <h3 className="text-xs sm:text-sm font-bold text-primary-dark mb-2 line-clamp-2 min-h-8">
          {product.title}
        </h3>

        <p className="hidden sm:block text-xs text-gray-600 mb-3 line-clamp-2 min-h-8">
          {product.description}
        </p>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2">
          <span className="text-sm sm:text-lg font-bold text-accent">
            ₹{product.saleAmount}
          </span>
          <span className="text-xs sm:text-sm text-gray-400 line-through">₹{product.amount}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[9px] sm:text-[10px] text-gray-400 truncate">Stock ID: {product.stockId}</span>

          <button
            onClick={handleAddToCart}
            className="w-full bg-accent text-white py-2 rounded-lg hover:bg-accent-dark transition text-[10px] sm:text-xs font-semibold"
          >
            Add To Cart
          </button>

          <Link
            href={`/products/${product._id}`}
            className="text-accent hover:text-accent-dark font-semibold text-[10px] sm:text-xs flex items-center gap-1"
          >
            View Product
            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}
