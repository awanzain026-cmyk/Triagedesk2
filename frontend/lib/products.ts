export interface Product {
  id: string
  name: string
  category: string
  price: number
  returnWindowDays: number
  description: string
  returnEligible: boolean
  warrantyMonths?: number
}

export const products: Product[] = [
  {
    id: "P001",
    name: "iPhone 15 Pro",
    category: "Electronics",
    price: 1199,
    returnWindowDays: 15,
    description: "Latest Apple flagship smartphone with titanium design",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P002",
    name: "Samsung 65\" 4K TV",
    category: "Electronics",
    price: 899,
    returnWindowDays: 15,
    description: "Crystal UHD smart TV with HDR support",
    returnEligible: true,
    warrantyMonths: 24
  },
  {
    id: "P003",
    name: "MacBook Pro 14\" M3",
    category: "Electronics",
    price: 1999,
    returnWindowDays: 15,
    description: "Professional laptop with M3 chip, 18hr battery",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P004",
    name: "Sony WH-1000XM5",
    category: "Electronics",
    price: 399,
    returnWindowDays: 15,
    description: "Industry-leading noise canceling headphones",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P005",
    name: "iPad Air 11\"",
    category: "Electronics",
    price: 599,
    returnWindowDays: 15,
    description: "Versatile tablet with M2 chip",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P006",
    name: "Nike Air Max 270",
    category: "Clothing",
    price: 150,
    returnWindowDays: 30,
    description: "Lifestyle sneakers with Max Air unit",
    returnEligible: true
  },
  {
    id: "P007",
    name: "Levi's 501 Original Jeans",
    category: "Clothing",
    price: 79,
    returnWindowDays: 30,
    description: "Classic straight fit denim jeans",
    returnEligible: true
  },
  {
    id: "P008",
    name: "Patagonia Down Jacket",
    category: "Clothing",
    price: 299,
    returnWindowDays: 30,
    description: "800-fill-power recycled down jacket",
    returnEligible: true
  },
  {
    id: "P009",
    name: "Lululemon Align Leggings",
    category: "Clothing",
    price: 98,
    returnWindowDays: 30,
    description: "Buttery-soft yoga pants with Nulu fabric",
    returnEligible: true
  },
  {
    id: "P010",
    name: "Ralph Lauren Polo Shirt",
    category: "Clothing",
    price: 89,
    returnWindowDays: 30,
    description: "Classic fit cotton mesh polo",
    returnEligible: true
  },
  {
    id: "P011",
    name: "Dyson V15 Detect",
    category: "Home",
    price: 749,
    returnWindowDays: 30,
    description: "Cordless vacuum with laser dust detection",
    returnEligible: true,
    warrantyMonths: 24
  },
  {
    id: "P012",
    name: "Instant Pot Duo 7-in-1",
    category: "Home",
    price: 129,
    returnWindowDays: 30,
    description: "Multi-cooker pressure cooker",
    returnEligible: true
  },
  {
    id: "P013",
    name: "Casper Original Mattress",
    category: "Home",
    price: 1095,
    returnWindowDays: 100,
    description: "Memory foam mattress with 100-night trial",
    returnEligible: true,
    warrantyMonths: 120
  },
  {
    id: "P014",
    name: "Herman Miller Aeron Chair",
    category: "Home",
    price: 1395,
    returnWindowDays: 30,
    description: "Ergonomic office chair with PostureFit SL",
    returnEligible: true,
    warrantyMonths: 144
  },
  {
    id: "P015",
    name: "Ninja Foodi Grill",
    category: "Home",
    price: 229,
    returnWindowDays: 30,
    description: "Indoor grill with air fryer function",
    returnEligible: true
  },
  {
    id: "P016",
    name: "Peloton Bike+",
    category: "Sports",
    price: 2495,
    returnWindowDays: 30,
    description: "Connected fitness bike with rotating screen",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P017",
    name: "Bowflex Adjustable Dumbbells",
    category: "Sports",
    price: 399,
    returnWindowDays: 30,
    description: "5-52.5 lbs per dumbbell, 15 weight settings",
    returnEligible: true,
    warrantyMonths: 36
  },
  {
    id: "P018",
    name: "Yeti Tundra 65 Cooler",
    category: "Sports",
    price: 399,
    returnWindowDays: 30,
    description: "Bear-proof cooler with 3-inch insulation",
    returnEligible: true,
    warrantyMonths: 60
  },
  {
    id: "P019",
    name: "Garmin Fenix 7 Watch",
    category: "Sports",
    price: 699,
    returnWindowDays: 15,
    description: "Multisport GPS watch with solar charging",
    returnEligible: true,
    warrantyMonths: 12
  },
  {
    id: "P020",
    name: "Theragun PRO",
    category: "Sports",
    price: 599,
    returnWindowDays: 30,
    description: "Professional percussion therapy device",
    returnEligible: true,
    warrantyMonths: 24
  },
  {
    id: "P021",
    name: "Organic Baby Formula Stage 1",
    category: "Food",
    price: 42,
    returnWindowDays: 7,
    description: "USDA organic infant formula, 800g",
    returnEligible: false
  },
  {
    id: "P022",
    name: "Premium Coffee Beans 2lb",
    category: "Food",
    price: 34,
    returnWindowDays: 7,
    description: "Single-origin Ethiopian roast, whole bean",
    returnEligible: false
  },
  {
    id: "P023",
    name: "Grass-Fed Ribeye Steak 24oz",
    category: "Food",
    price: 68,
    returnWindowDays: 2,
    description: "USDA Prime dry-aged beef",
    returnEligible: false
  },
  {
    id: "P024",
    name: "Artisan Sourdough Bread",
    category: "Food",
    price: 8,
    returnWindowDays: 1,
    description: "Fresh baked daily, no preservatives",
    returnEligible: false
  },
  {
    id: "P025",
    name: "Organic Produce Box",
    category: "Food",
    price: 55,
    returnWindowDays: 3,
    description: "Seasonal mixed vegetables & fruits, 20 lbs",
    returnEligible: false
  },
  {
    id: "P026",
    name: "Adobe Creative Cloud",
    category: "Software",
    price: 599,
    returnWindowDays: 14,
    description: "Annual subscription - all apps",
    returnEligible: true
  },
  {
    id: "P027",
    name: "Microsoft Office 365 Family",
    category: "Software",
    price: 99,
    returnWindowDays: 30,
    description: "1-year subscription for up to 6 users",
    returnEligible: true
  },
  {
    id: "P028",
    name: "Parallels Desktop Pro",
    category: "Software",
    price: 199,
    returnWindowDays: 30,
    description: "Run Windows on Mac without rebooting",
    returnEligible: true
  },
  {
    id: "P029",
    name: "Final Cut Pro",
    category: "Software",
    price: 299,
    returnWindowDays: 14,
    description: "Professional video editing software",
    returnEligible: true
  },
  {
    id: "P030",
    name: "Logic Pro",
    category: "Software",
    price: 199,
    returnWindowDays: 14,
    description: "Professional music production suite",
    returnEligible: true
  }
]

export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id)
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter(p => p.category === category)
}

export function getReturnWindowDays(productId: string): number {
  const product = getProductById(productId)
  return product?.returnWindowDays || 30
}

export function isReturnEligible(productId: string): boolean {
  const product = getProductById(productId)
  return product?.returnEligible ?? true
}