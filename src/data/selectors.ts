import type { Order, Product } from '../types'

export const currency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)

export const compactCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(amount)

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', options).format(new Date(date))

export const orderTotal = (order: Order) =>
  order.lines.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

export const paidRevenue = (orders: Order[]) =>
  orders.filter((order) => order.paymentStatus === 'Paid').reduce((sum, order) => sum + orderTotal(order), 0)

export const topProducts = (orders: Order[], products: Product[]) => {
  const sold = new Map<string, { units: number; revenue: number }>()
  orders.forEach((order) => order.lines.forEach((item) => {
    const current = sold.get(item.productId) ?? { units: 0, revenue: 0 }
    current.units += item.quantity
    current.revenue += item.quantity * item.unitPrice
    sold.set(item.productId, current)
  }))

  return products
    .map((product) => ({ ...product, ...(sold.get(product.id) ?? { units: 0, revenue: 0 }) }))
    .filter((product) => product.units > 0)
    .sort((a, b) => b.units - a.units)
}

export const categorySales = (orders: Order[]) => {
  const totals = new Map<string, number>()
  orders.forEach((order) => order.lines.forEach((item) => {
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.quantity * item.unitPrice)
  }))
  return [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
}

export const customerStats = (customerId: string, orders: Order[]) => {
  const customerOrders = orders.filter((order) => order.customerId === customerId)
  return {
    orders: customerOrders.length,
    spent: customerOrders.filter((order) => order.paymentStatus === 'Paid').reduce((sum, order) => sum + orderTotal(order), 0),
  }
}

export const initials = (name: string) =>
  name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()