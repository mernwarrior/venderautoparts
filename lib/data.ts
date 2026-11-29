import { connectDB } from './mongodb'
import Product from './models/Product'
import { products as catalogueProducts } from '@/data/products'

export async function getProducts() {
  await connectDB()
  const products = await Product.find({ rewardAmount: { $not: { $gt: 0 } } }).sort({ createdAt: -1 }).lean()
  if (products.length > 0) return JSON.parse(JSON.stringify(products))
  return catalogueProducts
}

export async function getProductById(id: string) {
  await connectDB()
  const product = await Product.findById(id).lean()
  if (!product) return null
  return JSON.parse(JSON.stringify(product))
}

export async function getProductBySlug(slug: string) {
  await connectDB()
  const product = await Product.findOne({ urlSlug: slug }).lean()
  if (!product) return null
  return JSON.parse(JSON.stringify(product))
}
