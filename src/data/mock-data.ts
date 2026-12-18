import type { Customer, Order, Product, RevenuePoint } from '../types'

export const categories = [
  'Home & Living',
  'Kitchen',
  'Accessories',
  'Lighting',
  'Bath & Body',
  'Stationery',
]

export const initialProducts: Product[] = [
  { id: 'p-101', name: 'Stoneware Pour-over Set', sku: 'MS-KT-104', category: 'Kitchen', price: 68, stock: 34, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-102', name: 'Everyday Market Tote', sku: 'MS-AC-218', category: 'Accessories', price: 42, stock: 18, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-103', name: 'Cloudline Knit Throw', sku: 'MS-HL-032', category: 'Home & Living', price: 124, stock: 9, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-104', name: 'Ridge Glass Carafe', sku: 'MS-KT-091', category: 'Kitchen', price: 54, stock: 0, status: 'Draft', image: '/product-placeholder.svg' },
  { id: 'p-105', name: 'Arc Table Lamp', sku: 'MS-LT-007', category: 'Lighting', price: 186, stock: 12, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-106', name: 'Cedar + Fig Hand Wash', sku: 'MS-BB-044', category: 'Bath & Body', price: 28, stock: 61, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-107', name: 'Field Notes, Set of 3', sku: 'MS-ST-011', category: 'Stationery', price: 24, stock: 47, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-108', name: 'Linen Table Runner', sku: 'MS-HL-056', category: 'Home & Living', price: 72, stock: 6, status: 'Active', image: '/product-placeholder.svg' },
  { id: 'p-109', name: 'Brass Arc Wall Clock', sku: 'MS-HL-073', category: 'Home & Living', price: 148, stock: 15, status: 'Archived', image: '/product-placeholder.svg' },
]

export const customers: Customer[] = [
  { id: 'c-201', name: 'Olivia Chen', email: 'olivia.chen@email.com', city: 'Portland, OR', joinedAt: '2026-03-14' },
  { id: 'c-202', name: 'Marcus Reid', email: 'marcus.reid@email.com', city: 'Brooklyn, NY', joinedAt: '2026-05-02' },
  { id: 'c-203', name: 'Sofia Martinez', email: 'sofia.m@email.com', city: 'Austin, TX', joinedAt: '2026-06-19' },
  { id: 'c-204', name: 'Ethan Walker', email: 'ethan.walker@email.com', city: 'Seattle, WA', joinedAt: '2026-07-08' },
  { id: 'c-205', name: 'Amara Johnson', email: 'amara.j@email.com', city: 'Chicago, IL', joinedAt: '2026-08-27' },
  { id: 'c-206', name: 'Lucas Bennett', email: 'lucas.b@email.com', city: 'Denver, CO', joinedAt: '2026-09-11' },
  { id: 'c-207', name: 'Priya Shah', email: 'priya.shah@email.com', city: 'San Francisco, CA', joinedAt: '2026-10-04' },
  { id: 'c-208', name: 'Noah Williams', email: 'noah.w@email.com', city: 'Boston, MA', joinedAt: '2026-11-16' },
  { id: 'c-209', name: 'Grace Kim', email: 'grace.kim@email.com', city: 'Los Angeles, CA', joinedAt: '2026-11-22' },
]

const line = (productId: string, name: string, image: string, category: string, quantity: number, unitPrice: number) => ({ productId, name, image, category, quantity, unitPrice })

export const orders: Order[] = [
  { id: 'MS-2841', customerId: 'c-201', date: '2026-12-17T09:42:00', paymentStatus: 'Paid', fulfillmentStatus: 'Processing', lines: [line('p-101', 'Stoneware Pour-over Set', initialProducts[0].image, 'Kitchen', 1, 68), line('p-107', 'Field Notes, Set of 3', initialProducts[6].image, 'Stationery', 1, 24)] },
  { id: 'MS-2840', customerId: 'c-204', date: '2026-12-17T08:18:00', paymentStatus: 'Paid', fulfillmentStatus: 'Unfulfilled', lines: [line('p-105', 'Arc Table Lamp', initialProducts[4].image, 'Lighting', 1, 186)] },
  { id: 'MS-2839', customerId: 'c-202', date: '2026-12-16T17:05:00', paymentStatus: 'Paid', fulfillmentStatus: 'Shipped', lines: [line('p-102', 'Everyday Market Tote', initialProducts[1].image, 'Accessories', 2, 42)] },
  { id: 'MS-2838', customerId: 'c-207', date: '2026-12-16T14:31:00', paymentStatus: 'Pending', fulfillmentStatus: 'Unfulfilled', lines: [line('p-103', 'Cloudline Knit Throw', initialProducts[2].image, 'Home & Living', 1, 124)] },
  { id: 'MS-2837', customerId: 'c-203', date: '2026-12-15T11:24:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-106', 'Cedar + Fig Hand Wash', initialProducts[5].image, 'Bath & Body', 2, 28), line('p-101', 'Stoneware Pour-over Set', initialProducts[0].image, 'Kitchen', 1, 68)] },
  { id: 'MS-2836', customerId: 'c-205', date: '2026-12-14T16:50:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-108', 'Linen Table Runner', initialProducts[7].image, 'Home & Living', 1, 72)] },
  { id: 'MS-2835', customerId: 'c-206', date: '2026-12-13T10:12:00', paymentStatus: 'Refunded', fulfillmentStatus: 'Canceled', lines: [line('p-105', 'Arc Table Lamp', initialProducts[4].image, 'Lighting', 1, 186)] },
  { id: 'MS-2834', customerId: 'c-201', date: '2026-12-12T13:40:00', paymentStatus: 'Paid', fulfillmentStatus: 'Shipped', lines: [line('p-107', 'Field Notes, Set of 3', initialProducts[6].image, 'Stationery', 2, 24), line('p-102', 'Everyday Market Tote', initialProducts[1].image, 'Accessories', 1, 42)] },
  { id: 'MS-2833', customerId: 'c-209', date: '2026-12-10T09:26:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-103', 'Cloudline Knit Throw', initialProducts[2].image, 'Home & Living', 1, 124), line('p-106', 'Cedar + Fig Hand Wash', initialProducts[5].image, 'Bath & Body', 1, 28)] },
  { id: 'MS-2832', customerId: 'c-208', date: '2026-12-08T15:02:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-101', 'Stoneware Pour-over Set', initialProducts[0].image, 'Kitchen', 1, 68)] },
  { id: 'MS-2831', customerId: 'c-204', date: '2026-12-04T12:15:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-102', 'Everyday Market Tote', initialProducts[1].image, 'Accessories', 1, 42), line('p-108', 'Linen Table Runner', initialProducts[7].image, 'Home & Living', 1, 72)] },
  { id: 'MS-2830', customerId: 'c-202', date: '2026-11-29T08:47:00', paymentStatus: 'Paid', fulfillmentStatus: 'Delivered', lines: [line('p-107', 'Field Notes, Set of 3', initialProducts[6].image, 'Stationery', 1, 24), line('p-106', 'Cedar + Fig Hand Wash', initialProducts[5].image, 'Bath & Body', 1, 28)] },
]

export const revenueByMonth: RevenuePoint[] = [
  { month: 'Jan', revenue: 12480, orders: 146 },
  { month: 'Feb', revenue: 13820, orders: 159 },
  { month: 'Mar', revenue: 15240, orders: 172 },
  { month: 'Apr', revenue: 14760, orders: 165 },
  { month: 'May', revenue: 16980, orders: 191 },
  { month: 'Jun', revenue: 18240, orders: 204 },
  { month: 'Jul', revenue: 17610, orders: 198 },
  { month: 'Aug', revenue: 19480, orders: 219 },
  { month: 'Sep', revenue: 21360, orders: 238 },
  { month: 'Oct', revenue: 22840, orders: 254 },
  { month: 'Nov', revenue: 26420, orders: 291 },
  { month: 'Dec', revenue: 18760, orders: 208 },
]