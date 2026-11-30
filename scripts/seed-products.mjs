import fs from 'node:fs'
import mongoose from 'mongoose'

const envFile = new URL('../.env', import.meta.url)
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').replace(/\s+#.*$/, '')
  }
}

const URI = process.env.MONGODB_URI
if (!URI) throw new Error('Set MONGODB_URI before seeding products')

const ProductSchema = new mongoose.Schema({
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  stockId: { type: String, required: true },
  amount: { type: Number, required: true },
  saleAmount: { type: Number, required: true },
  rewardAmount: { type: Number, default: 0, min: 0 },
  qrToken: { type: String, default: () => new mongoose.Types.ObjectId().toString(), unique: true },
  qrStatus: { type: String, enum: ['Unused', 'Redeemed', 'Void'], default: 'Unused' },
  image: { type: String, default: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=300&auto=format&fit=crop' },
  brandTitle: { type: String, required: true },
  urlSlug: { type: String, required: true, unique: true },
}, { timestamps: true })

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema)

const IMAGE = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=300&auto=format&fit=crop'
const makeSlug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const makeDescription = (title, sub) =>
  `${title} is a premium quality ${sub.toLowerCase()} part engineered for durability, precise fit and reliable performance. Made from genuine-grade material for long service life and ideal for everyday use.`

// [title, subCategory, amount]  ->  saleAmount auto-calculated at 80%
const tvs = [
  ['TVS King Master Cylinder Assembly', 'Engine', 1500],
  ['TVS King Brake Shoe Set (Front)', 'Brake', 450],
  ['TVS King Brake Shoe Set (Rear)', 'Brake', 500],
  ['TVS King Clutch Plate Set', 'Transmission', 1800],
  ['TVS King Clutch Cable', 'Transmission', 220],
  ['TVS King Accelerator Cable', 'Fuel', 180],
  ['TVS King Gear Cable', 'Transmission', 250],
  ['TVS King Piston Ring Set', 'Engine', 650],
  ['TVS King Cylinder Piston Kit', 'Engine', 1450],
  ['TVS King Connecting Rod', 'Engine', 950],
  ['TVS King Crankshaft Assembly', 'Engine', 4200],
  ['TVS King Cylinder Head Assembly', 'Engine', 3200],
  ['TVS King Valve Set', 'Engine', 550],
  ['TVS King Oil Pump Assembly', 'Engine', 850],
  ['TVS King Oil Filter', 'Engine', 120],
  ['TVS King Air Filter Element', 'Engine', 180],
  ['TVS King Fuel Pump', 'Fuel', 750],
  ['TVS King Carburetor Assembly', 'Fuel', 1650],
  ['TVS King Fuel Tank', 'Fuel', 2800],
  ['TVS King Petrol Tap', 'Fuel', 150],
  ['TVS King Headlight Assembly', 'Electrical', 1200],
  ['TVS King Tail Light Assembly', 'Electrical', 550],
  ['TVS King Indicator Lamp Set', 'Electrical', 320],
  ['TVS King Horn 12V', 'Electrical', 280],
  ['TVS King Battery 12V', 'Electrical', 3200],
  ['TVS King Starter Motor', 'Electrical', 2800],
  ['TVS King Alternator / Magneto', 'Electrical', 2200],
  ['TVS King Wiring Harness', 'Electrical', 1500],
  ['TVS King CDI Unit', 'Electrical', 650],
  ['TVS King Ignition Coil', 'Electrical', 380],
  ['TVS King Spark Plug', 'Engine', 120],
  ['TVS King Rectifier Regulator', 'Electrical', 450],
  ['TVS King Front Shock Absorber (Pair)', 'Suspension', 2200],
  ['TVS King Rear Shock Absorber', 'Suspension', 1200],
  ['TVS King Front Fork Assembly', 'Suspension', 2600],
  ['TVS King Steering Column Assembly', 'Steering', 1800],
  ['TVS King Tie Rod End', 'Steering', 350],
  ['TVS King Wheel Bearing Kit', 'Wheels', 550],
  ['TVS King Front Wheel Rim', 'Wheels', 1600],
  ['TVS King Rear Wheel Hub', 'Wheels', 1800],
  ['TVS King Differential Assembly', 'Transmission', 5200],
  ['TVS King Gearbox Assembly', 'Transmission', 7000],
  ['TVS King Half Shaft / Axle', 'Transmission', 2200],
  ['TVS King Propeller Shaft', 'Transmission', 1800],
  ['TVS King Radiator Assembly', 'Cooling', 2800],
  ['TVS King Cooling Fan Motor', 'Cooling', 950],
  ['TVS King Silencer / Muffler', 'Exhaust', 2200],
  ['TVS King Exhaust Pipe', 'Exhaust', 850],
  ['TVS King Front Bumper', 'Body', 2000],
  ['TVS King Rear View Mirror (Pair)', 'Body', 380],
]

const other = [
  ['Bajaj RE Piston Ring Set', 'Engine', 850, 'Bajaj'],
  ['Bajaj RE Cylinder Liner', 'Engine', 1800, 'Bajaj'],
  ['Bajaj RE Crankshaft Assembly', 'Engine', 4500, 'Bajaj'],
  ['Bajaj RE Clutch Plate Set', 'Transmission', 2200, 'Bajaj'],
  ['Bajaj RE Brake Shoe Set', 'Brake', 950, 'Bajaj'],
  ['Bajaj RE Master Cylinder', 'Brake', 1500, 'Bajaj'],
  ['Bajaj RE Headlight Assembly', 'Electrical', 1200, 'Bajaj'],
  ['Bajaj RE Tail Light Assembly', 'Electrical', 550, 'Bajaj'],
  ['Bajaj RE Starter Motor', 'Electrical', 3800, 'Bajaj'],
  ['Bajaj RE Alternator', 'Electrical', 2800, 'Bajaj'],
  ['Bajaj RE Shock Absorber (Pair)', 'Suspension', 2800, 'Bajaj'],
  ['Bajaj RE Leaf Spring', 'Suspension', 3500, 'Bajaj'],
  ['Bajaj RE Gearbox Assembly', 'Transmission', 8500, 'Bajaj'],
  ['Bajaj RE Differential Assembly', 'Transmission', 6500, 'Bajaj'],
  ['Bajaj RE Fuel Tank', 'Fuel', 3800, 'Bajaj'],
  ['Piaggio Ape City Brake Shoe Set', 'Brake', 900, 'Piaggio'],
  ['Piaggio Ape City Clutch Cable', 'Transmission', 320, 'Piaggio'],
  ['Piaggio Ape City Headlight Assembly', 'Electrical', 1250, 'Piaggio'],
  ['Piaggio Ape City Piston Kit', 'Engine', 1600, 'Piaggio'],
  ['Piaggio Ape City Cylinder Head', 'Engine', 3400, 'Piaggio'],
  ['Piaggio Ape City Fuel Pump', 'Fuel', 800, 'Piaggio'],
  ['Piaggio Ape City Starter Motor', 'Electrical', 3000, 'Piaggio'],
  ['Piaggio Ape City Shock Absorber', 'Suspension', 2400, 'Piaggio'],
  ['Piaggio Ape City Wheel Rim', 'Wheels', 1700, 'Piaggio'],
  ['Piaggio Ape City Silencer', 'Exhaust', 2300, 'Piaggio'],
  ['Hero Splendor Air Filter', 'Engine', 250, 'Hero'],
  ['Hero Splendor Spark Plug', 'Engine', 150, 'Hero'],
  ['Hero Splendor Clutch Plate Set', 'Transmission', 1100, 'Hero'],
  ['Hero Splendor Chain Sprocket Kit', 'Transmission', 950, 'Hero'],
  ['Hero Splendor Brake Shoe Set', 'Brake', 550, 'Hero'],
  ['Hero Splendor Headlight Assembly', 'Electrical', 900, 'Hero'],
  ['Honda Activa Air Filter', 'Engine', 280, 'Honda'],
  ['Honda Activa Clutch Shoe Set', 'Transmission', 850, 'Honda'],
  ['Honda Activa Brake Shoe Set', 'Brake', 600, 'Honda'],
  ['Honda Activa CVT Belt', 'Transmission', 1100, 'Honda'],
  ['Honda Activa Spark Plug', 'Engine', 180, 'Honda'],
  ['Honda Activa Headlight Assembly', 'Electrical', 1100, 'Honda'],
  ['Mahindra Alfa Piston Kit', 'Engine', 1700, 'Mahindra'],
  ['Mahindra Alfa Brake Shoe Set', 'Brake', 1000, 'Mahindra'],
  ['Mahindra Alfa Clutch Plate', 'Transmission', 2400, 'Mahindra'],
  ['Mahindra Alfa Headlight Assembly', 'Electrical', 1300, 'Mahindra'],
  ['Mahindra Alfa Shock Absorber', 'Suspension', 2600, 'Mahindra'],
  ['Atul Gem Brake Shoe Set', 'Brake', 950, 'Atul'],
  ['Atul Gem Clutch Cable', 'Transmission', 300, 'Atul'],
  ['Atul Gem Headlight Assembly', 'Electrical', 1200, 'Atul'],
  ['Atul Gem Piston Ring Set', 'Engine', 900, 'Atul'],
  ['Atul Gem Wheel Bearing Kit', 'Wheels', 600, 'Atul'],
  ['Atul Gem Silencer', 'Exhaust', 2100, 'Atul'],
  ['Bajaj RE Wiper Motor', 'Electrical', 850, 'Bajaj'],
  ['Piaggio Ape City Indicator Lamp Set', 'Electrical', 350, 'Piaggio'],
]

const recent = [
  ['Universal Air Filter Element', 'Engine', 300],
  ['Universal Oil Filter', 'Engine', 250],
  ['Multi-Vehicle Spark Plug Set', 'Engine', 400],
  ['Universal Fuel Hose Kit', 'Fuel', 350],
  ['Universal Brake Fluid Bottle', 'Brake', 220],
  ['Chrome Rear View Mirror (Pair)', 'Body', 450],
  ['LED Headlight Bulb H4', 'Electrical', 650],
  ['LED Tail Light Universal', 'Electrical', 500],
  ['12V Dual Tone Horn', 'Electrical', 320],
  ['Universal Wiring Harness Kit', 'Electrical', 1200],
  ['Battery Terminal Clamp Set', 'Electrical', 180],
  ['Fuse Box Assortment Kit', 'Electrical', 250],
  ['Universal Relay 12V', 'Electrical', 200],
  ['Push Button Start Switch', 'Electrical', 350],
  ['Universal Ignition Coil', 'Electrical', 480],
  ['Motorcycle Chain Lube Spray', 'Maintenance', 250],
  ['Universal Chain Sprocket Kit', 'Transmission', 900],
  ['Disc Brake Pad Set', 'Brake', 750],
  ['Drum Brake Shoe Set', 'Brake', 550],
  ['Universal Brake Cable', 'Brake', 280],
  ['Universal Clutch Plate', 'Transmission', 1100],
  ['Universal Clutch Cable', 'Transmission', 260],
  ['Universal Throttle Cable', 'Fuel', 220],
  ['Universal Speedometer Cable', 'Electrical', 240],
  ['Steering Wheel Cover', 'Accessories', 400],
  ['Gear Shift Knob', 'Accessories', 300],
  ['Universal Floor Mat Set', 'Accessories', 650],
  ['Car Seat Cover Set', 'Accessories', 1500],
  ['Steering Column Cover', 'Accessories', 450],
  ['Universal Mud Flap Set', 'Body', 380],
  ['Wiper Blade Set (Pair)', 'Body', 450],
  ['Windshield Washer Pump', 'Electrical', 550],
  ['Universal Radiator Cap', 'Cooling', 180],
  ['Coolant Hose Kit', 'Cooling', 650],
  ['Universal Cooling Fan', 'Cooling', 1200],
  ['Thermostat Valve', 'Cooling', 400],
  ['Universal Fuel Pump', 'Fuel', 900],
  ['Universal Fuel Filter', 'Fuel', 280],
  ['Carburetor Repair Kit', 'Fuel', 650],
  ['Injector Cleaner Additive', 'Maintenance', 350],
  ['Engine Oil 1L (10W-30)', 'Maintenance', 450],
  ['Gear Oil 1L', 'Maintenance', 380],
  ['Brake Oil DOT-3', 'Brake', 300],
  ['Grease Cartridge', 'Maintenance', 220],
  ['Universal Jack 2 Ton', 'Tools', 1800],
  ['Tyre Pressure Gauge', 'Tools', 350],
  ['Portable Tyre Inflator', 'Tools', 1200],
  ['Universal Tool Kit', 'Tools', 1500],
  ['Screwdriver Set (12 Pc)', 'Tools', 450],
  ['Spanner Set (8 Pc)', 'Tools', 600],
]

const round10 = (n) => Math.round((n * 0.8) / 10) * 10

function build(items, { category, prefix, brand }) {
  return items.map(([title, subCategory, amount, itemBrand], i) => {
    const stockId = `${prefix}-${String(i + 1).padStart(3, '0')}`
    return {
      category,
      subCategory,
      title,
      description: makeDescription(title, subCategory),
      stockId,
      amount,
      saleAmount: round10(amount),
      rewardAmount: 0,
      qrStatus: 'Unused',
      image: IMAGE,
      brandTitle: itemBrand || brand,
      urlSlug: makeSlug(`${title}-${stockId}`),
    }
  })
}

const groups = [
  { name: 'Other', docs: build(other, { category: 'Other', prefix: 'OTH', brand: 'Other' }) },
  { name: 'TVS', docs: build(tvs, { category: 'TVS', prefix: 'TVS', brand: 'TVS' }) },
  { name: 'Recent', docs: build(recent, { category: 'General', prefix: 'GEN', brand: 'Vender' }) },
]

async function seed() {
  console.log('Connecting to MongoDB...')
  await mongoose.connect(URI)
  console.log('Connected!\n')

  const removed = await Product.deleteMany({ stockId: /^(TVS|OTH|GEN)-\d{3}$/ })
  console.log(`Removed ${removed.deletedCount} previously seeded products\n`)

  let total = 0
  for (const group of groups) {
    const result = await Product.insertMany(group.docs, { ordered: false })
    total += result.length
    console.log(`✓ ${group.name}: inserted ${result.length} products`)
  }

  console.log(`\n✅ Successfully inserted ${total} products (50 Recent + 50 TVS + 50 Other)`)
  await mongoose.disconnect()
}

seed().catch(async (err) => {
  console.error('Seed failed:', err)
  await mongoose.disconnect()
  process.exit(1)
})
