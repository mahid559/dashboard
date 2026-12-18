export type ProductStatus = 'Active' | 'Draft' | 'Archived'
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded'
export type FulfillmentStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Unfulfilled' | 'Canceled'

export type Product = {
  id: string
  name: string
  sku: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  image: string
}

export type Customer = {
  id: string
  name: string
  email: string
  city: string
  joinedAt: string
}

export type OrderLine = {
  productId: string
  name: string
  image: string
  category: string
  quantity: number
  unitPrice: number
}

export type Order = {
  id: string
  customerId: string
  lines: OrderLine[]
  date: string
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
}

export type RevenuePoint = {
  month: string
  revenue: number
  orders: number
}

export type Collection = {
  id: string
  name: string
  description: string
  category: string
  status: 'Active' | 'Draft'
}

export type Discount = {
  id: string
  code: string
  type: 'Percentage' | 'Fixed amount'
  value: number
  minimumSpend: number
  status: 'Active' | 'Scheduled' | 'Expired'
}

export type StorePageContent = {
  id: string
  title: string
  slug: string
  description: string
  body: string
  status: 'Published' | 'Draft'
}

export type Campaign = {
  id: string
  name: string
  channel: string
  goal: string
  budget: number
  status: 'Active' | 'Draft' | 'Completed'
}

export type SalesChannel = {
  id: string
  name: string
  description: string
  connected: boolean
}

export type StoreSettings = {
  storeName: string
  contactEmail: string
  ownerName: string
  ownerEmail: string
  currency: 'USD' | 'CAD' | 'GBP' | 'EUR'
  timezone: string
  shippingRate: number
  freeShippingThreshold: number
  taxRate: number
  lowStockThreshold: number
  lowStockAlerts: boolean
  orderNotifications: boolean
  localPickup: boolean
  announcement: string
}