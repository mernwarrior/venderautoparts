import Hero from '@/components/Hero'
import Link from 'next/link'
import ServiceCard from '@/components/ServiceCard'
import HomeClient from '@/components/HomeClient'
import { getProducts } from '@/lib/data'
import { FaCogs, FaWrench, FaUsers, FaAward } from 'react-icons/fa'

export const dynamic = 'force-dynamic'

function ProductSection({ title, eyebrow, products, href = '/products' }: { title: string; eyebrow: string; products: Awaited<ReturnType<typeof getProducts>>; href?: string }) {
  if (!products.length) return null
  return <section className="py-9 sm:py-12 bg-gray-50">
    <div className="container-custom">
      <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
        <div><p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-accent mb-1.5">{eyebrow}</p><h2 className="text-xl sm:text-3xl font-bold text-primary-dark">{title}</h2></div>
        <Link href={href} className="shrink-0 text-xs sm:text-sm font-semibold text-accent hover:underline">View all <span aria-hidden="true">→</span></Link>
      </div>
      <HomeClient products={products} />
    </div>
  </section>
}

export default async function Home() {
  const allProducts = await getProducts()
  const recent = allProducts.slice(0, 20)
  const categorySource = allProducts as Array<{ category: string }>
  const categories: string[] = [...new Set(categorySource.map((product) => product.category).filter(Boolean))]
  const category = categories.find((name: string) => name.toLowerCase() === 'bajaj')
  const categoryProducts = category ? allProducts.filter((product: { category: string }) => product.category.toLowerCase() === category.toLowerCase()).slice(0, 20) : []
  const deals = [...allProducts].filter((product: { amount: number; saleAmount: number }) => product.amount > product.saleAmount).sort((a: { amount: number; saleAmount: number }, b: { amount: number; saleAmount: number }) => (b.amount - b.saleAmount) - (a.amount - a.saleAmount)).slice(0, 20)

  return <>
    <Hero />
    <ProductSection title="Recently added" eyebrow="Just arrived" products={recent} />
    {categoryProducts.length > 0 && <ProductSection title={`${category} parts`} eyebrow="Shop by category" products={categoryProducts} href={`/products/${String(category).toLowerCase()}`} />}
    <ProductSection title="Best deals" eyebrow="Save on your next order" products={deals} />
    <section className="py-9 sm:py-12 bg-white">
      <div className="container-custom"><div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <ServiceCard icon={<FaCogs />} title="SERVING SINCE 1962" description="Decades of experience in quality auto parts." />
        <ServiceCard icon={<FaWrench />} title="MODERN MACHINERY" description="Advanced manufacturing with skilled craftsmanship." />
        <ServiceCard icon={<FaUsers />} title="CUSTOMER SUPPORT" description="Helpful support for your auto parts needs." />
        <ServiceCard icon={<FaAward />} title="QUALITY CHECKED" description="Parts made with careful quality inspection." />
      </div></div>
    </section>
  </>
}
