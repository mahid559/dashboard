import { notFound } from 'next/navigation'
import StoreAdmin from '../store-admin'
import type { Section } from '../components'

const routeSections: Record<string, Section> = {
  orders: 'Orders',
  products: 'Products',
  inventory: 'Inventory',
  collections: 'Collections',
  categories: 'Categories',
  customers: 'Customers',
  discounts: 'Discounts',
  content: 'Content',
  marketing: 'Marketing',
  channels: 'Channels',
  analytics: 'Analytics',
  settings: 'Settings',
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  const initialSection = routeSections[section]

  if (!initialSection) notFound()

  return <StoreAdmin initialSection={initialSection} />
}
