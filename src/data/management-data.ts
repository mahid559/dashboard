import type { Campaign, Collection, Discount, SalesChannel, StorePageContent, StoreSettings } from '../types'

export const initialCollections: Collection[] = [
  { id: 'col-101', name: 'Everyday essentials', description: 'Thoughtful pieces for the everyday.', category: 'Home & Living', status: 'Active' },
  { id: 'col-102', name: 'Kitchen favorites', description: 'Useful tools for slow mornings and shared meals.', category: 'Kitchen', status: 'Active' },
  { id: 'col-103', name: 'Gifts under $50', description: 'Small, considered gifts for any occasion.', category: 'Accessories', status: 'Active' },
  { id: 'col-104', name: 'Winter edit', description: 'Warm textures and cozy seasonal picks.', category: 'Home & Living', status: 'Draft' },
]

export const initialDiscounts: Discount[] = [
  { id: 'dis-101', code: 'WELCOME10', type: 'Percentage', value: 10, minimumSpend: 0, status: 'Active' },
  { id: 'dis-102', code: 'GATHER15', type: 'Percentage', value: 15, minimumSpend: 100, status: 'Active' },
  { id: 'dis-103', code: 'SHIPFREE', type: 'Fixed amount', value: 8, minimumSpend: 75, status: 'Scheduled' },
]

export const initialStorePages: StorePageContent[] = [
  { id: 'page-home', title: 'Home page', slug: '/', description: 'A considered home for useful, beautiful everyday goods.', body: 'Find thoughtful pieces for the everyday. Made with care, chosen to last.', status: 'Published' },
  { id: 'page-about', title: 'Our story', slug: '/pages/our-story', description: 'Meet the makers and values behind Morrow Supply.', body: 'We believe the things we live with should be useful, beautiful, and made with intention. Morrow Supply brings together considered goods from independent makers.', status: 'Published' },
  { id: 'page-shipping', title: 'Shipping & returns', slug: '/pages/shipping-returns', description: 'Delivery information, returns, and answers to common questions.', body: 'Orders are packed with care and usually ship within two business days. If something is not right, contact us within 30 days and we will help.', status: 'Published' },
  { id: 'page-journal', title: 'Journal', slug: '/blogs/journal', description: 'Notes on good design, slower living, and the people who make things.', body: 'Stories, ideas, and notes from the Morrow Supply community.', status: 'Draft' },
]

export const initialCampaigns: Campaign[] = [
  { id: 'cmp-101', name: 'A slower morning', channel: 'Email', goal: 'Promote new arrivals', budget: 0, status: 'Active' },
  { id: 'cmp-102', name: 'Holiday gift guide', channel: 'Social media', goal: 'Seasonal sales', budget: 250, status: 'Draft' },
  { id: 'cmp-103', name: 'Welcome series', channel: 'Email', goal: 'Welcome new subscribers', budget: 0, status: 'Active' },
]

export const initialChannels: SalesChannel[] = [
  { id: 'channel-online', name: 'Online store', description: 'Your website and online checkout.', connected: true },
  { id: 'channel-instagram', name: 'Instagram Shop', description: 'Product discovery and shopping on Instagram.', connected: true },
  { id: 'channel-google', name: 'Google & YouTube', description: 'Show products in Google Search and YouTube.', connected: false },
  { id: 'channel-pos', name: 'In-person sales', description: 'Track sales from your local market or pop-up.', connected: false },
]

export const initialSettings: StoreSettings = {
  storeName: 'Morrow Supply',
  contactEmail: 'hello@morrowsupply.co',
  ownerName: '',
  ownerEmail: '',
  currency: 'USD',
  timezone: 'Pacific Time (US & Canada)',
  shippingRate: 8,
  freeShippingThreshold: 100,
  taxRate: 0,
  lowStockThreshold: 10,
  lowStockAlerts: true,
  orderNotifications: true,
  localPickup: false,
  announcement: 'Complimentary shipping on orders over $100',
}
