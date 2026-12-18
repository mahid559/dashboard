'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowDownRight, ArrowUpRight, BadgePercent, Banknote, Box, Boxes,
  Check, ChevronRight, CircleDollarSign, Clock3, Download, FileText, FolderKanban,
  LayoutGrid, List, Megaphone, PackageCheck, Plus, ShoppingCart, Sparkles, Store, Users, X,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  Button, EmptyState, EntityDialog, HelpDialog, ManagedTable, MetricCard, PageHeader, Panel,
  Sidebar, StatusBadge, Topbar, type FieldSpec, type Section, type TableRow,
} from './components'
import {
  categories as defaultCategories, customers as defaultCustomers, initialProducts,
  orders as defaultOrders, revenueByMonth,
} from '@/src/data/mock-data'
import {
  initialCampaigns, initialChannels, initialCollections, initialDiscounts,
  initialSettings, initialStorePages,
} from '@/src/data/management-data'
import { topProducts } from '@/src/data/selectors'
import type {
  Campaign, Collection, Customer, Discount, Order, OrderLine, Product,
  ProductStatus, SalesChannel, StorePageContent, StoreSettings,
} from '@/src/types'

type DashboardStore = {
  products: Product[]
  orders: Order[]
  customers: Customer[]
  categories: string[]
  collections: Collection[]
  discounts: Discount[]
  pages: StorePageContent[]
  campaigns: Campaign[]
  channels: SalesChannel[]
  settings: StoreSettings
}

type EditorState = {
  title: string
  description: string
  fields: FieldSpec[]
  initial?: Record<string, string>
  submitLabel: string
  onSave: (values: Record<string, string>) => void
}

const initialStore: DashboardStore = {
  products: initialProducts,
  orders: defaultOrders,
  customers: defaultCustomers,
  categories: defaultCategories,
  collections: initialCollections,
  discounts: initialDiscounts,
  pages: initialStorePages,
  campaigns: initialCampaigns,
  channels: initialChannels,
  settings: initialSettings,
}

const PRODUCT_STATUS: ProductStatus[] = ['Active', 'Draft', 'Archived']
const FULFILLMENT_STATUSES = ['Unfulfilled', 'Processing', 'Shipped', 'Delivered', 'Canceled']
const PAYMENT_STATUSES = ['Paid', 'Pending', 'Refunded']
const CURRENCY_CODES: StoreSettings['currency'][] = ['USD', 'CAD', 'GBP', 'EUR']
const STORAGE_KEY = 'morrow-supply-store-admin-v2'
const PRODUCT_PLACEHOLDER_IMAGE = '/product-placeholder.svg'
const sectionPaths: Record<Section, string> = {
  Overview: '/',
  Orders: '/orders',
  Products: '/products',
  Inventory: '/inventory',
  Collections: '/collections',
  Categories: '/categories',
  Customers: '/customers',
  Discounts: '/discounts',
  Content: '/content',
  Marketing: '/marketing',
  Channels: '/channels',
  Analytics: '/analytics',
  Settings: '/settings',
}

const productFields = (categoryOptions: string[]): FieldSpec[] => [
  { key: 'name', label: 'Product name', placeholder: 'e.g. Linen Table Runner' },
  { key: 'sku', label: 'SKU', placeholder: 'MS-HL-001' },
  { key: 'category', label: 'Category', type: 'select', options: categoryOptions },
  { key: 'price', label: 'Price', type: 'number', min: 0 },
  { key: 'stock', label: 'Available quantity', type: 'number', min: 0 },
  { key: 'status', label: 'Visibility', type: 'select', options: [...PRODUCT_STATUS] },
  { key: 'image', label: 'Product photo', type: 'image', required: false },
]

const createId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const localProductImage = (image?: string) =>
  !image || /^https?:\/\//i.test(image) ? PRODUCT_PLACEHOLDER_IMAGE : image

type ProductArt = {
  variant: 'tote' | 'throw' | 'pour-over' | 'carafe' | 'lamp' | 'bottle' | 'notebook' | 'runner' | 'clock'
  background: string
  object: string
  detail: string
}

const productArt: Record<string, ProductArt> = {
  'Stoneware Pour-over Set': { variant: 'pour-over', background: '#e8ede4', object: '#a5aa91', detail: '#5e6957' },
  'Everyday Market Tote': { variant: 'tote', background: '#ede9df', object: '#bd805e', detail: '#684f3c' },
  'Cloudline Knit Throw': { variant: 'throw', background: '#e8e4dc', object: '#c9baa1', detail: '#847862' },
  'Ridge Glass Carafe': { variant: 'carafe', background: '#e3ece8', object: '#8fa89b', detail: '#607c6f' },
  'Arc Table Lamp': { variant: 'lamp', background: '#eee8dc', object: '#bf9c64', detail: '#69543a' },
  'Cedar + Fig Hand Wash': { variant: 'bottle', background: '#e8ece5', object: '#788f78', detail: '#405849' },
  'Field Notes, Set of 3': { variant: 'notebook', background: '#e9e5db', object: '#bf7558', detail: '#705643' },
  'Linen Table Runner': { variant: 'runner', background: '#ede8df', object: '#d2c5ad', detail: '#8e8067' },
  'Brass Arc Wall Clock': { variant: 'clock', background: '#e9e5d9', object: '#b9975e', detail: '#725c39' },
}

const productArtByCategory: Record<string, ProductArt> = {
  'Home & Living': productArt['Cloudline Knit Throw'],
  Kitchen: productArt['Stoneware Pour-over Set'],
  Accessories: productArt['Everyday Market Tote'],
  Lighting: productArt['Arc Table Lamp'],
  'Bath & Body': productArt['Cedar + Fig Hand Wash'],
  Stationery: productArt['Field Notes, Set of 3'],
}

function ProductArtwork({ item, className = '', alt }: {
  item: Pick<Product, 'id' | 'name' | 'category' | 'image'>
  className?: string
  alt?: string
}) {
  const image = localProductImage(item.image)
  const id = useId().replace(/:/g, '')
  if (image !== PRODUCT_PLACEHOLDER_IMAGE) return <img src={image} alt={alt ?? item.name} loading="lazy" className={`h-full w-full object-contain ${className}`} />

  const art = productArt[item.name] ?? productArtByCategory[item.category] ?? productArt['Field Notes, Set of 3']
  return <div role={alt === '' ? undefined : 'img'} aria-label={alt === '' ? undefined : alt ?? `${item.name} product illustration`} aria-hidden={alt === '' ? true : undefined} className={`relative overflow-hidden ${className}`} style={{ backgroundColor: art.background }}>
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-glow`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".74" /><stop offset="1" stopColor={art.background} stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-object`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".28" /><stop offset=".45" stopColor={art.object} /><stop offset="1" stopColor={art.detail} /></linearGradient>
      </defs>
      <rect width="320" height="240" fill={art.background} />
      <circle cx="254" cy="33" r="118" fill={`url(#${id}-glow)`} />
      <path d="M0 198c59-17 109-8 157 6 55 17 102 13 163-8v44H0z" fill="#ffffff" fillOpacity=".22" />
      <ellipse cx="160" cy="203" rx="72" ry="12" fill="#26352b" fillOpacity=".1" />
      {art.variant === 'tote' && <g>
        <path d="M121 99V77c0-23 16-39 39-39s39 16 39 39v22" fill="none" stroke={art.detail} strokeWidth="9" strokeLinecap="round" />
        <path d="M111 91h98l13 101c-39 17-85 17-124 0z" fill={`url(#${id}-object)`} />
        <path d="M124 108v57m72-57v57" stroke="#fff" strokeOpacity=".22" strokeWidth="3" />
        <rect x="149" y="130" width="22" height="17" rx="2" fill={art.detail} fillOpacity=".3" />
      </g>}
      {art.variant === 'throw' && <g>
        <rect x="91" y="68" width="138" height="122" rx="8" fill={`url(#${id}-object)`} />
        <path d="M106 68v122m19-122v122m19-122v122m19-122v122m19-122v122m19-122v122m19-122v122" stroke="#fff" strokeOpacity=".32" strokeWidth="3" />
        <path d="M91 91h138M91 165h138" stroke={art.detail} strokeOpacity=".28" strokeWidth="3" />
        <path d="M100 190v12m12-12v12m12-12v12m12-12v12m12-12v12m12-12v12m12-12v12m12-12v12m12-12v12m12-12v12" stroke={art.detail} strokeWidth="2" />
      </g>}
      {art.variant === 'pour-over' && <g>
        <path d="M108 68h104l-20 61h-64z" fill={`url(#${id}-object)`} />
        <path d="M119 85h82m-73 17h64m-57 17h50" stroke="#fff" strokeOpacity=".43" strokeWidth="3" />
        <path d="M128 130h64l18 62H110z" fill="#c6bda8" />
        <path d="M138 148h44v30h-44z" fill={art.detail} fillOpacity=".24" />
        <path d="M117 192h94" stroke={art.detail} strokeOpacity=".55" strokeWidth="4" />
      </g>}
      {art.variant === 'carafe' && <g>
        <path d="M140 47h40v29l17 16v89c0 11-9 19-20 19h-35c-11 0-20-8-20-19V92l18-16z" fill="#fff" fillOpacity=".42" stroke={art.detail} strokeOpacity=".7" strokeWidth="4" />
        <path d="M126 132h71v45c0 8-7 14-15 14h-41c-8 0-15-6-15-14z" fill={art.object} fillOpacity=".75" />
        <path d="M139 57h42m-50 52h57" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M145 99v27m31-27v27" stroke={art.detail} strokeOpacity=".4" strokeWidth="3" />
      </g>}
      {art.variant === 'lamp' && <g>
        <path d="M112 84h96l-17 45h-62z" fill={`url(#${id}-object)`} />
        <path d="M158 129v55m-28 8h56l-7 9h-42z" fill={art.detail} />
        <path d="M157 129v55" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
        <path d="M121 84h78" stroke="#fff" strokeOpacity=".52" strokeWidth="3" />
      </g>}
      {art.variant === 'bottle' && <g>
        <path d="M144 61h32v22l13 14v94c0 7-6 13-13 13h-32c-7 0-13-6-13-13V97l13-14z" fill={`url(#${id}-object)`} />
        <path d="M151 52h18v13h-18z" fill={art.detail} />
        <path d="M160 52V42h29v7h-22" fill="none" stroke={art.detail} strokeWidth="5" strokeLinecap="round" />
        <rect x="137" y="126" width="46" height="35" rx="3" fill="#f3efe4" fillOpacity=".83" />
        <path d="M148 139h24m-20 8h16" stroke={art.detail} strokeOpacity=".65" strokeWidth="2" />
      </g>}
      {art.variant === 'notebook' && <g>
        <path d="M104 84l102-17 20 119-103 17z" fill={art.detail} fillOpacity=".35" />
        <path d="M93 73l102-17 20 119-102 18z" fill={`url(#${id}-object)`} />
        <path d="M110 91l68-11m-63 25l69-11m-65 25l69-11" stroke="#fff" strokeOpacity=".52" strokeWidth="3" />
        <path d="M103 78l18 111" stroke={art.detail} strokeOpacity=".52" strokeWidth="4" />
        <circle cx="126" cy="139" r="8" fill="#fff" fillOpacity=".32" />
      </g>}
      {art.variant === 'runner' && <g>
        <path d="M111 49h99l-5 143h-99z" fill={`url(#${id}-object)`} />
        <path d="M122 50l-5 142m18-142l-5 142m18-142l-5 142m18-142l-5 142m18-142l-5 142m18-142l-5 142" stroke="#fff" strokeOpacity=".43" strokeWidth="3" />
        <path d="M111 71h98m-99 103h96" stroke={art.detail} strokeOpacity=".32" strokeWidth="3" />
        <path d="M109 192l-9 8m16-8l-9 8m101-8l9 8m-16-8l9 8" stroke={art.detail} strokeWidth="2" />
      </g>}
      {art.variant === 'clock' && <g>
        <circle cx="160" cy="119" r="70" fill={`url(#${id}-object)`} />
        <circle cx="160" cy="119" r="58" fill="#f5f1e7" />
        <circle cx="160" cy="119" r="3.5" fill={art.detail} />
        <path d="M160 119V77m0 42l29 18" stroke={art.detail} strokeWidth="5" strokeLinecap="round" />
        <path d="M160 68v7m0 88v7m-59-59h7m105 0h7" stroke={art.detail} strokeOpacity=".65" strokeWidth="3" />
      </g>}
      <text x="160" y="222" textAnchor="middle" fill={art.detail} fillOpacity=".62" fontFamily="sans-serif" fontSize="8" letterSpacing="3">MORROW / SUPPLY</text>
    </svg>
  </div>
}

function money(amount: number, currency: StoreSettings['currency']) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount)
}

function orderTotal(order: Order) {
  return order.lines.reduce((total, item) => total + item.quantity * item.unitPrice, 0)
}

function readableDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()
}

function SearchEmpty({ query }: { query: string }) {
  return <EmptyState title="No matching results" description={`Nothing matches “${query}”. Try a different name or clear the search.`} />
}

function CustomerIdentity({ customer }: { customer?: Customer }) {
  return <span className="flex min-w-44 items-center gap-3">
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">{initials(customer?.name ?? 'Guest')}</span>
    <span className="min-w-0"><strong className="block truncate font-semibold text-slate-800">{customer?.name ?? 'Guest'}</strong><small className="mt-0.5 block truncate text-xs text-slate-500">{customer?.email ?? 'No customer details'}</small></span>
  </span>
}

function ProductIdentity({ product }: { product: Product }) {
  return <span className="flex min-w-52 items-center gap-3">
    <ProductArtwork item={product} className="size-11 shrink-0 rounded-lg" alt="" />
    <span className="min-w-0"><strong className="block max-w-56 truncate font-semibold text-slate-800">{product.name}</strong><small className="mt-1 block text-xs text-slate-500">{product.sku}</small></span>
  </span>
}

function StoreAdmin({ initialSection = 'Overview' }: { initialSection?: Section }) {
  const router = useRouter()
  const [store, setStore] = useState<DashboardStore>(initialStore)
  const [loaded, setLoaded] = useState(false)
  const [section, setSection] = useState<Section>(initialSection)
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [notice, setNotice] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [chartRange, setChartRange] = useState<'12 months' | '6 months'>('12 months')
  const [productView, setProductView] = useState<'grid' | 'table'>('grid')
  const [productCategoryFilter, setProductCategoryFilter] = useState('All categories')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        const collectionKeys: (keyof DashboardStore)[] = ['products', 'orders', 'customers', 'categories', 'collections', 'discounts', 'pages', 'campaigns', 'channels']
        if (typeof parsed !== 'object' || parsed === null) {
          throw new Error('Saved store data has an unexpected format.')
        }
        const savedStore = parsed as Record<string, unknown>
        if (!collectionKeys.every((key) => Array.isArray(savedStore[key])) || typeof savedStore.settings !== 'object' || savedStore.settings === null) {
          throw new Error('Saved store data has an unexpected format.')
        }
        const savedData = savedStore as Partial<DashboardStore>
        const settings = { ...initialSettings, ...savedData.settings }
        if (settings.ownerName === 'Alex Morgan' && settings.ownerEmail === 'alex@morrow.co') {
          settings.ownerName = ''
          settings.ownerEmail = ''
        }
        setStore({
          ...initialStore,
          ...savedData,
          products: (savedData.products ?? initialStore.products).map((product) => ({ ...product, image: localProductImage(product.image) })),
          orders: (savedData.orders ?? initialStore.orders).map((order) => ({
            ...order,
            lines: order.lines.map((line) => ({ ...line, image: localProductImage(line.image) })),
          })),
          settings,
          pages: (savedData.pages ?? initialStore.pages).map((page) => ({ ...page, body: page.body ?? page.description ?? '' })),
        })
      }
    } catch (error) {
      console.error('Unable to load saved store data.', error)
      setNotice('Saved store data could not be loaded. The demo data is still available.')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch (error) {
      console.error('Unable to save store data.', error)
      setNotice('Your browser could not save this change. Check available storage.')
    }
  }, [loaded, store])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const showNotice = (message: string) => setNotice(message)
  const openEditor = (next: EditorState) => setEditor(next)
  const storeName = store.settings.storeName || 'Your store'
  const ownerDisplayName = store.settings.ownerName.trim() || 'Store owner'
  const ownerDisplayEmail = store.settings.ownerEmail.trim() || 'No email set'
  const searchTerm = search.trim().toLowerCase()
  const matches = (value: string) => value.toLowerCase().includes(searchTerm)
  const paidOrders = store.orders.filter((order) => order.paymentStatus === 'Paid')
  const paidRevenue = paidOrders.reduce((sum, order) => sum + orderTotal(order), 0)
  const bestSellers = topProducts(store.orders, store.products)
  const openOrders = store.orders.filter((order) => ['Unfulfilled', 'Processing'].includes(order.fulfillmentStatus))
  const lowStockProducts = store.settings.lowStockAlerts ? store.products.filter((product) => product.stock <= store.settings.lowStockThreshold && product.status === 'Active') : []
  const pendingNotifications = store.settings.orderNotifications ? store.orders.filter((order) => order.paymentStatus === 'Pending' || order.fulfillmentStatus === 'Unfulfilled') : []
  const recentOrders = [...store.orders].sort((a, b) => b.date.localeCompare(a.date))
  const filteredProducts = store.products.filter((item) => matches(`${item.name} ${item.sku} ${item.category} ${item.status}`))
  const filteredOrders = recentOrders.filter((order) => {
    const customer = store.customers.find((item) => item.id === order.customerId)
    return matches(`${order.id} ${customer?.name ?? ''} ${customer?.email ?? ''} ${order.paymentStatus} ${order.fulfillmentStatus}`)
  })
  const filteredCustomers = store.customers.filter((customer) => matches(`${customer.name} ${customer.email} ${customer.city}`))
  const filteredCollections = store.collections.filter((item) => matches(`${item.name} ${item.description} ${item.category} ${item.status}`))
  const filteredDiscounts = store.discounts.filter((item) => matches(`${item.code} ${item.type} ${item.status}`))
  const filteredPages = store.pages.filter((item) => matches(`${item.title} ${item.slug} ${item.status} ${item.description}`))
  const filteredCampaigns = store.campaigns.filter((item) => matches(`${item.name} ${item.channel} ${item.goal} ${item.status}`))
  const filteredCategories = store.categories.filter((category) => matches(category))
  const notificationCount = pendingNotifications.length + lowStockProducts.length
  const chartData = chartRange === '6 months' ? revenueByMonth.slice(-6) : revenueByMonth

  const changeSection = (next: Section) => {
    setSection(next)
    setSearch('')
    setNotificationsOpen(false)
    router.push(sectionPaths[next], { scroll: false })
  }

  const updateStock = (productId: string, stock: number) => {
    setStore((current) => ({ ...current, products: current.products.map((item) => item.id === productId ? { ...item, stock } : item) }))
    showNotice('Inventory quantity updated.')
  }

  const askDelete = (name: string, onDelete: () => void) => {
    if (window.confirm(`Delete “${name}”? This change cannot be undone.`)) {
      onDelete()
      showNotice(`${name} was deleted.`)
    }
  }

  const productEditor = (product?: Product) => openEditor({
    title: product ? 'Edit product' : 'Add a product',
    description: 'Keep product details and availability up to date in your catalog.',
    fields: productFields(store.categories.length ? store.categories : ['Uncategorized']),
    initial: product ? {
      name: product.name, sku: product.sku, category: product.category,
      price: String(product.price), stock: String(product.stock), status: product.status, image: product.image,
    } : { category: store.categories[0] ?? 'Uncategorized', price: '0', stock: '0', status: 'Active' },
    submitLabel: product ? 'Save product' : 'Add product',
    onSave: (values) => {
      const draft: Omit<Product, 'id'> = {
        name: values.name.trim(), sku: values.sku.trim(), category: values.category,
        price: Number(values.price), stock: Number(values.stock), status: values.status as ProductStatus,
        image: values.image.trim() || PRODUCT_PLACEHOLDER_IMAGE,
      }
      if (store.products.some((item) => item.sku.toLowerCase() === draft.sku.toLowerCase() && item.id !== product?.id)) {
        showNotice('That SKU is already in use. Choose a unique SKU for each product.')
        return
      }
      if (product) setStore((current) => ({ ...current, products: current.products.map((item) => item.id === product.id ? { ...draft, id: item.id } : item) }))
      else setStore((current) => ({ ...current, products: [{ ...draft, id: createId('product') }, ...current.products] }))
      setEditor(null)
      showNotice(product ? 'Product details saved.' : 'Product added to your catalog.')
    },
  })

  const customerEditor = (customer?: Customer) => openEditor({
    title: customer ? 'Edit customer' : 'Add a customer',
    description: 'Update customer contact details for your store records.',
    fields: [
      { key: 'name', label: 'Full name' },
      { key: 'email', label: 'Email address', type: 'email' },
      { key: 'city', label: 'City and region', placeholder: 'Portland, OR' },
    ],
    initial: customer ? { name: customer.name, email: customer.email, city: customer.city } : {},
    submitLabel: customer ? 'Save customer' : 'Add customer',
    onSave: (values) => {
      if (customer) setStore((current) => ({ ...current, customers: current.customers.map((item) => item.id === customer.id ? { ...item, name: values.name.trim(), email: values.email.trim(), city: values.city.trim() } : item) }))
      else setStore((current) => ({ ...current, customers: [{ id: createId('customer'), name: values.name.trim(), email: values.email.trim(), city: values.city.trim(), joinedAt: new Date().toISOString() }, ...current.customers] }))
      setEditor(null)
      showNotice(customer ? 'Customer details saved.' : 'Customer added.')
    },
  })

  const orderEditor = (order?: Order) => {
    const customerChoices = store.customers.map((customer) => customer.name)
    const productChoices = store.products.filter((product) => product.status === 'Active').map((product) => product.name)
    openEditor({
      title: order ? `Update ${order.id}` : 'Create a sample order',
      description: order ? 'Update order payment and fulfillment status.' : 'Add an order to your demo store records.',
      fields: order ? [
        { key: 'paymentStatus', label: 'Payment status', type: 'select', options: PAYMENT_STATUSES },
        { key: 'fulfillmentStatus', label: 'Fulfillment status', type: 'select', options: FULFILLMENT_STATUSES },
      ] : [
        { key: 'customer', label: 'Customer', type: 'select', options: customerChoices },
        { key: 'product', label: 'Product', type: 'select', options: productChoices },
        { key: 'quantity', label: 'Quantity', type: 'number', min: 1 },
        { key: 'paymentStatus', label: 'Payment status', type: 'select', options: PAYMENT_STATUSES },
        { key: 'fulfillmentStatus', label: 'Fulfillment status', type: 'select', options: FULFILLMENT_STATUSES },
      ],
      initial: order ? { paymentStatus: order.paymentStatus, fulfillmentStatus: order.fulfillmentStatus } : {
        customer: customerChoices[0] ?? '', product: productChoices[0] ?? '', quantity: '1',
        paymentStatus: 'Pending', fulfillmentStatus: 'Unfulfilled',
      },
      submitLabel: order ? 'Save order' : 'Create order',
      onSave: (values) => {
        if (order) {
          setStore((current) => ({ ...current, orders: current.orders.map((item) => item.id === order.id ? { ...item, paymentStatus: values.paymentStatus as Order['paymentStatus'], fulfillmentStatus: values.fulfillmentStatus as Order['fulfillmentStatus'] } : item) }))
        } else {
          const customer = store.customers.find((item) => item.name === values.customer)
          const product = store.products.find((item) => item.name === values.product)
          if (!customer || !product) {
            showNotice('Choose an existing customer and active product to create an order.')
            return
          }
          const line: OrderLine = { productId: product.id, name: product.name, image: product.image, category: product.category, quantity: Math.max(1, Number(values.quantity)), unitPrice: product.price }
          const nextOrder: Order = { id: `MS-${Math.floor(1000 + Math.random() * 9000)}`, customerId: customer.id, date: new Date().toISOString(), paymentStatus: values.paymentStatus as Order['paymentStatus'], fulfillmentStatus: values.fulfillmentStatus as Order['fulfillmentStatus'], lines: [line] }
          setStore((current) => ({ ...current, orders: [nextOrder, ...current.orders] }))
        }
        setEditor(null)
        showNotice(order ? 'Order status updated.' : 'Order added to your store.')
      },
    })
  }

  const collectionEditor = (collection?: Collection) => openEditor({
    title: collection ? 'Edit collection' : 'Create collection',
    description: 'Group products so shoppers can find the right things quickly.',
    fields: [
      { key: 'name', label: 'Collection name' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'category', label: 'Featured category', type: 'select', options: store.categories },
      { key: 'status', label: 'Visibility', type: 'select', options: ['Active', 'Draft'] },
    ],
    initial: collection ? { name: collection.name, description: collection.description, category: collection.category, status: collection.status } : { category: store.categories[0] ?? '', status: 'Active' },
    submitLabel: collection ? 'Save collection' : 'Create collection',
    onSave: (values) => {
      const item: Collection = { id: collection?.id ?? createId('collection'), name: values.name.trim(), description: values.description.trim(), category: values.category, status: values.status as Collection['status'] }
      setStore((current) => ({ ...current, collections: collection ? current.collections.map((entry) => entry.id === collection.id ? item : entry) : [item, ...current.collections] }))
      setEditor(null)
      showNotice(collection ? 'Collection updated.' : 'Collection created.')
    },
  })

  const discountEditor = (discount?: Discount) => openEditor({
    title: discount ? 'Edit discount' : 'Create discount',
    description: 'Set a clear offer that customers can use at checkout.',
    fields: [
      { key: 'code', label: 'Discount code', placeholder: 'e.g. WELCOME10' },
      { key: 'type', label: 'Discount type', type: 'select', options: ['Percentage', 'Fixed amount'] },
      { key: 'value', label: 'Discount value', type: 'number', min: 0.01 },
      { key: 'minimumSpend', label: 'Minimum order amount', type: 'number', min: 0 },
      { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Scheduled', 'Expired'] },
    ],
    initial: discount ? { code: discount.code, type: discount.type, value: String(discount.value), minimumSpend: String(discount.minimumSpend), status: discount.status } : { type: 'Percentage', value: '10', minimumSpend: '0', status: 'Active' },
    submitLabel: discount ? 'Save discount' : 'Create discount',
    onSave: (values) => {
      if (values.type === 'Percentage' && Number(values.value) > 100) {
        showNotice('Percentage discounts cannot be greater than 100%.')
        return
      }
      if (store.discounts.some((item) => item.code.toLowerCase() === values.code.trim().toLowerCase() && item.id !== discount?.id)) {
        showNotice('That discount code already exists. Choose a unique code.')
        return
      }
      const item: Discount = { id: discount?.id ?? createId('discount'), code: values.code.trim().toUpperCase(), type: values.type as Discount['type'], value: Number(values.value), minimumSpend: Number(values.minimumSpend), status: values.status as Discount['status'] }
      setStore((current) => ({ ...current, discounts: discount ? current.discounts.map((entry) => entry.id === discount.id ? item : entry) : [item, ...current.discounts] }))
      setEditor(null)
      showNotice(discount ? 'Discount updated.' : 'Discount created.')
    },
  })

  const pageEditor = (page?: StorePageContent) => openEditor({
    title: page ? 'Edit storefront page' : 'Add a storefront page',
    description: 'Update the words and visibility customers see on your storefront.',
    fields: [
      { key: 'title', label: 'Page title' },
      { key: 'slug', label: 'Page address', placeholder: '/pages/our-story' },
      { key: 'description', label: 'Page summary', type: 'textarea' },
      { key: 'body', label: 'Page content', type: 'textarea' },
      { key: 'status', label: 'Visibility', type: 'select', options: ['Published', 'Draft'] },
    ],
    initial: page ? { title: page.title, slug: page.slug, description: page.description, body: page.body, status: page.status } : { slug: '/pages/new-page', status: 'Draft' },
    submitLabel: page ? 'Save page' : 'Add page',
    onSave: (values) => {
      const item: StorePageContent = { id: page?.id ?? createId('page'), title: values.title.trim(), slug: values.slug.trim().startsWith('/') ? values.slug.trim() : `/${values.slug.trim()}`, description: values.description.trim(), body: values.body.trim(), status: values.status as StorePageContent['status'] }
      setStore((current) => ({ ...current, pages: page ? current.pages.map((entry) => entry.id === page.id ? item : entry) : [item, ...current.pages] }))
      setEditor(null)
      showNotice(page ? 'Storefront page saved.' : 'Storefront page added.')
    },
  })

  const campaignEditor = (campaign?: Campaign) => openEditor({
    title: campaign ? 'Edit campaign' : 'Create campaign',
    description: 'Plan an email or social campaign for your store.',
    fields: [
      { key: 'name', label: 'Campaign name' },
      { key: 'channel', label: 'Channel', type: 'select', options: ['Email', 'Social media', 'Search', 'In-person'] },
      { key: 'goal', label: 'Campaign goal', placeholder: 'Promote new arrivals' },
      { key: 'budget', label: 'Budget', type: 'number', min: 0 },
      { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Draft', 'Completed'] },
    ],
    initial: campaign ? { name: campaign.name, channel: campaign.channel, goal: campaign.goal, budget: String(campaign.budget), status: campaign.status } : { channel: 'Email', budget: '0', status: 'Draft' },
    submitLabel: campaign ? 'Save campaign' : 'Create campaign',
    onSave: (values) => {
      const item: Campaign = { id: campaign?.id ?? createId('campaign'), name: values.name.trim(), channel: values.channel, goal: values.goal.trim(), budget: Number(values.budget), status: values.status as Campaign['status'] }
      setStore((current) => ({ ...current, campaigns: campaign ? current.campaigns.map((entry) => entry.id === campaign.id ? item : entry) : [item, ...current.campaigns] }))
      setEditor(null)
      showNotice(campaign ? 'Campaign updated.' : 'Campaign created.')
    },
  })

  const categoryEditor = (previous?: string) => openEditor({
    title: previous ? 'Rename category' : 'Add a category',
    description: 'Use simple category names to keep your catalog organized.',
    fields: [{ key: 'name', label: 'Category name' }],
    initial: previous ? { name: previous } : {},
    submitLabel: previous ? 'Save category' : 'Add category',
    onSave: (values) => {
      const name = values.name.trim()
      if (!name) {
        showNotice('Enter a category name before saving.')
        return
      }
      if (store.categories.some((category) => category.toLowerCase() === name.toLowerCase() && category !== previous)) {
        showNotice('That category already exists.')
        return
      }
      if (previous) setStore((current) => ({
        ...current,
        categories: current.categories.map((item) => item === previous ? name : item),
        products: current.products.map((item) => item.category === previous ? { ...item, category: name } : item),
        collections: current.collections.map((item) => item.category === previous ? { ...item, category: name } : item),
      }))
      else setStore((current) => ({ ...current, categories: [...current.categories, name] }))
      setEditor(null)
      showNotice(previous ? 'Category renamed across your catalog.' : 'Category added.')
    },
  })

  const settingsEditor = () => openEditor({
    title: 'Store settings',
    description: 'Update store details, delivery rules, and the message shown to shoppers.',
    fields: [
      { key: 'storeName', label: 'Store name' },
      { key: 'contactEmail', label: 'Contact email', type: 'email' },
      { key: 'currency', label: 'Store currency', type: 'select', options: CURRENCY_CODES },
      { key: 'timezone', label: 'Time zone' },
      { key: 'shippingRate', label: 'Standard shipping rate', type: 'number', min: 0 },
      { key: 'freeShippingThreshold', label: 'Free shipping above', type: 'number', min: 0 },
      { key: 'taxRate', label: 'Default tax rate (%)', type: 'number', min: 0 },
      { key: 'lowStockThreshold', label: 'Low inventory alert at', type: 'number', min: 0 },
      { key: 'announcement', label: 'Store announcement', type: 'textarea', required: false },
    ],
    initial: {
      storeName: store.settings.storeName, contactEmail: store.settings.contactEmail, currency: store.settings.currency,
      timezone: store.settings.timezone, shippingRate: String(store.settings.shippingRate),
      freeShippingThreshold: String(store.settings.freeShippingThreshold), taxRate: String(store.settings.taxRate),
      lowStockThreshold: String(store.settings.lowStockThreshold), announcement: store.settings.announcement,
    },
    submitLabel: 'Save store settings',
    onSave: (values) => {
      setStore((current) => ({ ...current, settings: {
        ...current.settings, storeName: values.storeName.trim(), contactEmail: values.contactEmail.trim(),
        currency: values.currency as StoreSettings['currency'], timezone: values.timezone.trim(),
        shippingRate: Number(values.shippingRate), freeShippingThreshold: Number(values.freeShippingThreshold),
        taxRate: Number(values.taxRate), lowStockThreshold: Number(values.lowStockThreshold), announcement: values.announcement.trim(),
      } }))
      setEditor(null)
      showNotice('Store settings saved.')
    },
  })

  const profileEditor = () => openEditor({
    title: 'Profile details',
    description: 'Update the name and email shown for the store owner.',
    fields: [
      { key: 'ownerName', label: 'Owner name' },
      { key: 'ownerEmail', label: 'Owner email', type: 'email' },
    ],
    initial: { ownerName: store.settings.ownerName, ownerEmail: store.settings.ownerEmail },
    submitLabel: 'Save profile',
    onSave: (values) => {
      setStore((current) => ({ ...current, settings: { ...current.settings, ownerName: values.ownerName.trim(), ownerEmail: values.ownerEmail.trim() } }))
      setEditor(null)
      showNotice('Owner profile saved.')
    },
  })

  const deleteRecord = (key: keyof Pick<DashboardStore, 'products' | 'customers' | 'collections' | 'discounts' | 'pages' | 'campaigns'>, id: string) => {
    setStore((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }))
  }

  const customerFor = (id: string) => store.customers.find((customer) => customer.id === id)
  const detailCell = (main: ReactNode, sub?: ReactNode) => <span className="block"><strong className="font-semibold text-slate-800">{main}</strong>{sub && <small className="mt-1 block text-xs text-slate-500">{sub}</small>}</span>

  const overviewRows: TableRow[] = recentOrders.slice(0, 5).map((order) => ({
    id: order.id,
    cells: [
      <span className="font-semibold text-emerald-800" key="order">{order.id}</span>,
      <CustomerIdentity customer={customerFor(order.customerId)} key="customer" />,
      <span className="text-slate-500" key="date">{readableDate(order.date)}</span>,
      <span className="font-semibold tabular-nums text-slate-800" key="total">{money(orderTotal(order), store.settings.currency)}</span>,
      <StatusBadge key="status">{order.fulfillmentStatus}</StatusBadge>,
    ],
    edit: () => orderEditor(order),
  }))

  const renderOverview = () => {
    const monthlySales = revenueByMonth.reduce((sum, item) => sum + item.revenue, 0)
    const trendMaximum = Math.max(...chartData.map((item) => item.revenue), 1)
    const ordersByStatus = [
      { label: 'Needs fulfillment', count: openOrders.length, tint: 'bg-amber-500' },
      { label: 'Shipped', count: store.orders.filter((item) => item.fulfillmentStatus === 'Shipped').length, tint: 'bg-sky-600' },
      { label: 'Delivered', count: store.orders.filter((item) => item.fulfillmentStatus === 'Delivered').length, tint: 'bg-emerald-700' },
    ]
    return <>
      <section className="mb-7 grid overflow-hidden rounded-[24px] border border-[#d8d3c8] bg-[#eae8dd] shadow-[0_12px_34px_rgba(45,40,29,.06)] xl:grid-cols-[minmax(0,1.2fr)_minmax(330px,.8fr)]">
        <div className="relative isolate flex min-h-[280px] flex-col items-start justify-center overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-[#d5d4c6] opacity-70" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border border-[#d5d4c6] opacity-70" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#45634d]"><span className="size-1.5 rounded-full bg-[#55724b]" /> STORE OPERATIONS</p>
            <h1 className="font-editorial mt-4 text-[42px] font-medium leading-[.98] tracking-[-0.04em] text-[#20251f] sm:text-[56px]">Store overview</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#626960] sm:text-[17px]">Sales, orders, inventory, and the everyday work behind your storefront.</p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <button onClick={() => productEditor()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#203b2e] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#14291f]"><Plus size={17} /> Add product</button>
              <button onClick={() => changeSection('Analytics')} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#d1cdc1] bg-[#f5f2e9] px-4 text-sm font-semibold text-[#35433a] transition-colors hover:border-[#b8b2a5] hover:bg-[#fbfaf6]"><Download size={16} /> View reports</button>
            </div>
          </div>
        </div>
        <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-[#203b2e] px-6 py-7 text-[#fbfaf6] sm:px-8 sm:py-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-10 size-44 rounded-full border border-white/10" />
          <div className="relative">
            <p className="text-xs font-bold tracking-[0.15em] text-[#dce8c8]/75">PAID ORDER SALES · SAMPLE DATA</p>
            <p className="font-editorial mt-3 text-[42px] font-medium leading-none tracking-[-0.04em] tabular-nums sm:text-[52px]">{money(paidRevenue, store.settings.currency)}</p>
            <p className="mt-2 text-sm text-[#e2e8de]/75">Across {paidOrders.length} paid orders</p>
          </div>
          <div className="relative mt-8">
            <div className="mb-3 flex items-center justify-between gap-2"><span className="text-xs font-semibold tracking-[0.05em] text-[#e2e8de]/80">MONTHLY SALES TREND</span><span className="text-xs text-[#e2e8de]/60">{chartRange}</span></div>
            <div role="img" aria-label={`Sample revenue trend for ${chartRange}`} className="flex h-[54px] items-end gap-1.5 border-b border-white/20 pb-px">
              {chartData.map((point, index) => <div key={point.month} title={`${point.month}: ${money(point.revenue, store.settings.currency)}`} className={`min-w-0 flex-1 rounded-t-sm ${index === chartData.length - 1 ? 'bg-[#dce8b7]' : 'bg-white/35'}`} style={{ height: `${Math.max(12, (point.revenue / trendMaximum) * 100)}%` }} />)}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#e2e8de]/55"><span>Revenue history</span><button onClick={() => changeSection('Analytics')} className="inline-flex items-center gap-1 font-semibold text-[#e6edda] transition-colors hover:text-white">View analytics <ChevronRight size={14} /></button></div>
          </div>
        </div>
      </section>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Avg. order value" value={money(paidOrders.length ? paidRevenue / paidOrders.length : 0, store.settings.currency)} note={`Across ${paidOrders.length} paid orders`} icon={CircleDollarSign} />
        <MetricCard label="Orders" value={store.orders.length.toLocaleString()} note={`${openOrders.length} need fulfillment`} icon={ShoppingCart} tone="blue" />
        <MetricCard label="Active products" value={store.products.filter((item) => item.status === 'Active').length.toLocaleString()} note={`${lowStockProducts.length} running low`} icon={Box} tone="amber" />
        <MetricCard label="Customers" value={store.customers.length.toLocaleString()} note="In your customer list" icon={Users} tone="violet" />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,.8fr)]">
        <Panel title="Sales over time" description="Your sample sales performance across 2026" action={<select aria-label="Sales chart range" value={chartRange} onChange={(event) => setChartRange(event.target.value as typeof chartRange)} className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-700"><option>12 months</option><option>6 months</option></select>}>
          <div className="h-[300px] px-3 pb-3 pt-5 sm:px-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 12, left: 3, bottom: 0 }}>
                <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2c765a" stopOpacity={0.19} /><stop offset="100%" stopColor="#2c765a" stopOpacity={0.015} /></linearGradient></defs>
                <CartesianGrid stroke="#edf0ed" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#758078', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#758078', fontSize: 12 }} tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`} width={48} />
                <Tooltip formatter={(value) => [money(Number(value), store.settings.currency), 'Sales']} contentStyle={{ borderRadius: 12, borderColor: '#e2e8e4', fontSize: 13, boxShadow: '0 8px 26px rgba(15,23,42,.1)' }} />
                <Area type="monotone" dataKey="revenue" stroke="#286348" strokeWidth={2.5} fill="url(#salesFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5 text-sm"><span className="flex items-center gap-2 text-slate-500"><span className="size-2 rounded-full bg-emerald-800" />Gross sales</span><strong className="text-slate-700">{money(monthlySales, store.settings.currency)} sample year</strong></div>
        </Panel>
        <Panel title="Today’s priorities" description="A quick list of items that may need your attention.">
          <div className="space-y-1 px-4 py-2">
            {openOrders.length > 0 && <button onClick={() => changeSection('Orders')} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><ShoppingCart size={18} /></span><span className="min-w-0 flex-1"><strong className="block text-sm font-semibold text-slate-800">{openOrders.length} orders to fulfill</strong><small className="mt-1 block text-xs text-slate-500">Prepare and send these orders</small></span><ChevronRight size={17} className="text-slate-400" /></button>}
            {lowStockProducts.length > 0 && <button onClick={() => changeSection('Inventory')} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-800"><Boxes size={18} /></span><span className="min-w-0 flex-1"><strong className="block text-sm font-semibold text-slate-800">{lowStockProducts.length} products running low</strong><small className="mt-1 block text-xs text-slate-500">Check your inventory quantities</small></span><ChevronRight size={17} className="text-slate-400" /></button>}
            {store.orders.some((order) => order.paymentStatus === 'Pending') && <button onClick={() => changeSection('Orders')} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800"><Clock3 size={18} /></span><span className="min-w-0 flex-1"><strong className="block text-sm font-semibold text-slate-800">Payment needs a check</strong><small className="mt-1 block text-xs text-slate-500">Review pending payments in orders</small></span><ChevronRight size={17} className="text-slate-400" /></button>}
            {openOrders.length === 0 && lowStockProducts.length === 0 && <EmptyState icon={Check} title="You’re all caught up" description="No orders or inventory need your attention right now." />}
          </div>
          <div className="border-t border-slate-100 px-5 py-3.5"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Fulfillment snapshot</p><div className="space-y-3">{ordersByStatus.map((item) => <div key={item.label}><div className="mb-1.5 flex justify-between text-xs"><span className="text-slate-600">{item.label}</span><strong className="text-slate-800">{item.count}</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.tint}`} style={{ width: `${store.orders.length ? Math.max(5, (item.count / store.orders.length) * 100) : 0}%` }} /></div></div>)}</div></div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,.8fr)]">
        <Panel title="Recent orders" description="The latest activity from your customers." action={<Button variant="quiet" onClick={() => changeSection('Orders')}>All orders <ChevronRight size={16} /></Button>}>
          <ManagedTable columns={['Order', 'Customer', 'Date', 'Total', 'Fulfillment']} rows={overviewRows} />
        </Panel>
        <Panel title="Top sellers" description="Products that have sold the most in sample orders.">
          <div className="divide-y divide-slate-100 px-5">
            {bestSellers.slice(0, 4).map((product, index) => <div key={product.id} className="flex items-center gap-3 py-3.5">
              <span className="w-5 text-xs font-semibold text-slate-400">{String(index + 1).padStart(2, '0')}</span><ProductArtwork item={product} className="size-10 shrink-0 rounded-lg" alt="" />
              <span className="min-w-0 flex-1"><strong className="block truncate text-sm font-semibold text-slate-800">{product.name}</strong><small className="mt-1 block text-xs text-slate-500">{product.units} sold</small></span><span className="text-sm font-semibold text-slate-700">{money(product.revenue, store.settings.currency)}</span>
            </div>)}
          </div>
        </Panel>
      </div>
    </>
  }

  const renderProducts = () => {
    const visibleProducts = filteredProducts.filter((product) => productCategoryFilter === 'All categories' || product.category === productCategoryFilter)
    const rows: TableRow[] = visibleProducts.map((product) => ({
      id: product.id,
      cells: [
        <ProductIdentity product={product} key="product" />,
        <span key="category" className="text-slate-600">{product.category}</span>,
        <span key="price" className="font-semibold tabular-nums">{money(product.price, store.settings.currency)}</span>,
        <span key="stock" className={`font-semibold ${product.stock <= store.settings.lowStockThreshold ? 'text-amber-700' : 'text-slate-700'}`}>{product.stock} units</span>,
        <StatusBadge key="status">{product.status}</StatusBadge>,
      ],
      edit: () => productEditor(product),
      remove: () => askDelete(product.name, () => deleteRecord('products', product.id)),
    }))
    return <>
      <PageHeader title="Products" description="Add products, update details, and control what shoppers can see.">
        <Button onClick={() => {
          downloadCsv('morrow-products.csv', [
            ['Name', 'SKU', 'Category', 'Price', 'Stock', 'Status'],
            ...store.products.map((item) => [item.name, item.sku, item.category, String(item.price), String(item.stock), item.status]),
          ])
          showNotice('Product catalog downloaded as a CSV.')
        }}><Download size={16} /> Export catalog</Button>
        <Button variant="primary" onClick={() => productEditor()}><Plus size={17} /> Add product</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="All products" value={store.products.length.toString()} note="Across every category" icon={Box} />
        <MetricCard label="Active listings" value={store.products.filter((item) => item.status === 'Active').length.toString()} note="Visible in your store" icon={Store} tone="blue" />
        <MetricCard label="Out of stock" value={store.products.filter((item) => item.stock === 0).length.toString()} note="Restock to sell again" icon={Boxes} tone="amber" />
        <MetricCard label="Categories" value={store.categories.length.toString()} note="Used to organize products" icon={FolderKanban} tone="violet" />
      </div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-950">Product catalog</h2><p className="mt-1 text-sm text-slate-500">{visibleProducts.length} of {store.products.length} products</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Product layout" className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button aria-label="Show product cards" aria-pressed={productView === 'grid'} onClick={() => setProductView('grid')} className={`grid size-9 place-items-center rounded-lg transition-colors ${productView === 'grid' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutGrid size={17} /></button>
            <button aria-label="Show product table" aria-pressed={productView === 'table'} onClick={() => setProductView('table')} className={`grid size-9 place-items-center rounded-lg transition-colors ${productView === 'table' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}><List size={18} /></button>
          </div>
          <Button onClick={() => changeSection('Categories')}>Manage categories</Button>
        </div>
      </div>
      <div className="mb-5 flex min-w-0 items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter products by category">
        {['All categories', ...store.categories].map((category) => <button key={category} aria-pressed={productCategoryFilter === category} onClick={() => setProductCategoryFilter(category)} className={`min-h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors ${productCategoryFilter === category ? 'border-[#19392d] bg-[#19392d] text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>{category}</button>)}
      </div>
      {visibleProducts.length === 0
        ? <EmptyState title={searchTerm && filteredProducts.length === 0 ? 'No matching products' : productCategoryFilter === 'All categories' ? 'No products yet' : `No products in ${productCategoryFilter}`} description={searchTerm && filteredProducts.length === 0 ? `Nothing matches “${search}”. Try a different name or clear the search.` : 'Add a product to start building your catalog.'} action={<Button variant="primary" onClick={() => productEditor()}><Plus size={16} /> Add product</Button>} />
        : productView === 'table'
          ? <Panel><ManagedTable columns={['Product', 'Category', 'Price', 'Inventory', 'Status']} rows={rows} /></Panel>
          : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => <article key={product.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_14px_rgba(19,38,28,.035)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(19,38,28,.09)]">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#f1f3ee]">
                <ProductArtwork item={product} className="h-full w-full transition-transform duration-300 group-hover:scale-[1.025]" />
                <span className="absolute left-3 top-3"><StatusBadge>{product.status}</StatusBadge></span>
                <div className="absolute right-3 top-3 flex gap-1.5">
                  <button aria-label={`Edit ${product.name}`} onClick={() => productEditor(product)} className="grid size-9 place-items-center rounded-xl border border-white/80 bg-white/90 text-slate-700 shadow-sm backdrop-blur hover:bg-white"><FileText size={16} /></button>
                  <button aria-label={`Delete ${product.name}`} onClick={() => askDelete(product.name, () => deleteRecord('products', product.id))} className="grid size-9 place-items-center rounded-xl border border-white/80 bg-white/90 text-slate-500 shadow-sm backdrop-blur hover:bg-rose-50 hover:text-rose-700"><X size={16} /></button>
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-emerald-800">{product.category}</p>
                <h3 className="mt-1.5 truncate text-lg font-semibold tracking-[-0.02em] text-slate-950" title={product.name}>{product.name}</h3>
                <p className="mt-1 text-xs text-slate-500">SKU · {product.sku}</p>
                <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                  <span><small className="block text-xs text-slate-500">Price</small><strong className="mt-1 block text-base font-semibold tabular-nums text-slate-900">{money(product.price, store.settings.currency)}</strong></span>
                  <span className="text-right"><small className="block text-xs text-slate-500">Available</small><strong className={`mt-1 block text-sm font-semibold tabular-nums ${product.stock <= store.settings.lowStockThreshold ? 'text-amber-700' : 'text-slate-800'}`}>{product.stock} units</strong></span>
                </div>
              </div>
            </article>)}
          </div>}
    </>
  }

  const renderOrders = () => {
    const rows: TableRow[] = filteredOrders.map((order) => ({
      id: order.id,
      cells: [
        <span key="id"><strong className="font-semibold text-emerald-800">{order.id}</strong><small className="mt-1 block text-xs text-slate-500">{order.lines.reduce((sum, line) => sum + line.quantity, 0)} items</small></span>,
        <CustomerIdentity key="customer" customer={customerFor(order.customerId)} />,
        <span key="date" className="whitespace-nowrap text-slate-500">{readableDate(order.date)}</span>,
        <span key="total" className="font-semibold tabular-nums">{money(orderTotal(order), store.settings.currency)}</span>,
        <StatusBadge key="payment">{order.paymentStatus}</StatusBadge>,
        <StatusBadge key="fulfillment">{order.fulfillmentStatus}</StatusBadge>,
      ],
      edit: () => orderEditor(order),
    }))
    const average = paidOrders.length ? paidRevenue / paidOrders.length : 0
    return <>
      <PageHeader eyebrow="SALES & FULFILLMENT" title="Orders" description="Review order details and keep each payment and delivery moving.">
        <Button onClick={() => {
          downloadCsv('morrow-orders.csv', [
            ['Order', 'Customer', 'Date', 'Total', 'Payment status', 'Fulfillment status'],
            ...store.orders.map((order) => [order.id, customerFor(order.customerId)?.name ?? 'Guest', order.date, String(orderTotal(order)), order.paymentStatus, order.fulfillmentStatus]),
          ])
          showNotice('Orders downloaded as a CSV.')
        }}><Download size={16} /> Export orders</Button>
        <Button variant="primary" onClick={() => orderEditor()}><Plus size={17} /> Create order</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="All orders" value={store.orders.length.toString()} note="In your store records" icon={ShoppingCart} />
        <MetricCard label="Paid sales" value={money(paidRevenue, store.settings.currency)} note={`${paidOrders.length} paid orders`} icon={Banknote} tone="blue" />
        <MetricCard label="To fulfill" value={openOrders.length.toString()} note="Unfulfilled or processing" icon={PackageCheck} tone="amber" />
        <MetricCard label="Average order" value={money(average, store.settings.currency)} note="Paid orders only" icon={CircleDollarSign} tone="violet" />
      </div>
      <Panel title="All orders" description={`${filteredOrders.length} orders match your current search.`}>
        {searchTerm && filteredOrders.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Order', 'Customer', 'Date', 'Total', 'Payment', 'Fulfillment']} rows={rows} emptyMessage="New orders will appear here as soon as a customer checks out." />}
      </Panel>
    </>
  }

  const renderInventory = () => {
    const products = filteredProducts.filter((product) => product.status !== 'Archived')
    return <>
      <PageHeader eyebrow="PRODUCT OPERATIONS" title="Inventory" description="Keep stock counts accurate and spot products that may need replenishing.">
        <Button variant="primary" onClick={() => productEditor()}><Plus size={17} /> Add product</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="Tracked items" value={products.length.toString()} note="Active and draft products" icon={Boxes} />
        <MetricCard label="Running low" value={lowStockProducts.length.toString()} note={`At or below ${store.settings.lowStockThreshold} units`} icon={ArrowDownRight} tone="amber" />
        <MetricCard label="Healthy stock" value={products.filter((item) => item.stock > store.settings.lowStockThreshold).length.toString()} note="Above your alert threshold" icon={ArrowUpRight} tone="blue" />
      </div>
      <Panel title="Stock levels" description="Change a count and press Enter or leave the field to save it.">
        <div className="overflow-x-auto"><table className="w-full min-w-[660px] border-collapse text-left">
          <thead><tr className="bg-slate-50"><th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Product</th><th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Category</th><th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Available</th><th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Stock health</th><th className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">Action</th></tr></thead>
          <tbody>{products.map((product) => <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/60">
            <td className="px-6 py-3.5"><ProductIdentity product={product} /></td><td className="px-4 py-3.5 text-sm text-slate-600">{product.category}</td>
            <td className="px-4 py-3.5"><label className="flex items-center gap-2"><span className="sr-only">Available stock for {product.name}</span><input key={`${product.id}-${product.stock}`} aria-label={`Available stock for ${product.name}`} type="number" min="0" defaultValue={product.stock} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} onBlur={(event) => { const quantity = Number(event.currentTarget.value); if (Number.isInteger(quantity) && quantity >= 0 && quantity !== product.stock) updateStock(product.id, quantity) }} className="h-10 w-24 rounded-lg border border-slate-300 px-3 text-sm font-semibold tabular-nums text-slate-800" /><span className="text-xs text-slate-500">units</span></label></td>
            <td className="px-4 py-3.5">{product.stock === 0 ? <StatusBadge>Out of stock</StatusBadge> : product.stock <= store.settings.lowStockThreshold ? <StatusBadge>Running low</StatusBadge> : <StatusBadge>In stock</StatusBadge>}</td>
            <td className="px-6 py-3.5 text-right"><button onClick={() => productEditor(product)} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">Product details</button></td>
          </tr>)}</tbody>
        </table></div>
        {products.length === 0 && <EmptyState title="No inventory to show" description="Add a product to start tracking stock." action={<Button variant="primary" onClick={() => productEditor()}><Plus size={16} /> Add product</Button>} />}
      </Panel>
    </>
  }

  const renderCollections = () => {
    const rows: TableRow[] = filteredCollections.map((item) => ({
      id: item.id,
      cells: [
        detailCell(item.name, item.description),
        <span key="category" className="text-slate-600">{item.category}</span>,
        <span key="products" className="text-slate-600">{store.products.filter((product) => product.category === item.category).length} products</span>,
        <StatusBadge key="status">{item.status}</StatusBadge>,
      ],
      edit: () => collectionEditor(item),
      remove: () => askDelete(item.name, () => deleteRecord('collections', item.id)),
    }))
    return <>
      <PageHeader eyebrow="PRODUCT ORGANIZATION" title="Collections" description="Create curated groups to help customers browse your catalog.">
        <Button variant="primary" onClick={() => collectionEditor()}><Plus size={17} /> Create collection</Button>
      </PageHeader>
      <Panel title="Your collections" description={`${filteredCollections.length} collections`}>
        {searchTerm && filteredCollections.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Collection', 'Category', 'Products', 'Visibility']} rows={rows} emptyMessage="Create your first collection to make products easier to browse." />}
      </Panel>
    </>
  }

  const renderCategories = () => <>
    <PageHeader eyebrow="PRODUCT ORGANIZATION" title="Categories" description="Organize products with simple labels shoppers can understand.">
      <Button variant="primary" onClick={() => categoryEditor()}><Plus size={17} /> Add category</Button>
    </PageHeader>
    <Panel title="Product categories" description={`${filteredCategories.length} categories`}>
      {filteredCategories.length === 0 && searchTerm ? <SearchEmpty query={search} /> : <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {filteredCategories.map((category) => {
          const products = store.products.filter((product) => product.category === category)
          return <article key={category} className="rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Boxes size={19} /></span><div className="min-w-0 flex-1"><h3 className="truncate font-semibold text-slate-800">{category}</h3><p className="mt-1 text-sm text-slate-500">{products.length} products</p></div></div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <button onClick={() => categoryEditor(category)} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">Rename</button>
              <button onClick={() => {
                const linkedCollections = store.collections.filter((item) => item.category === category).length
                if (products.length || linkedCollections) {
                  showNotice('Move products and collections to another category before deleting this one.')
                  return
                }
                askDelete(category, () => setStore((current) => ({ ...current, categories: current.categories.filter((item) => item !== category) })))
              }} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
            </div>
          </article>
        })}
      </div>}
    </Panel>
  </>

  const renderCustomers = () => {
    const rows: TableRow[] = filteredCustomers.map((customer) => {
      const customerOrders = store.orders.filter((order) => order.customerId === customer.id)
      const lifetime = customerOrders.filter((order) => order.paymentStatus === 'Paid').reduce((sum, order) => sum + orderTotal(order), 0)
      return {
        id: customer.id,
        cells: [
          <CustomerIdentity customer={customer} key="customer" />,
          <span key="location" className="text-slate-600">{customer.city || '—'}</span>,
          <span key="orders" className="tabular-nums text-slate-700">{customerOrders.length}</span>,
          <span key="spent" className="font-semibold tabular-nums">{money(lifetime, store.settings.currency)}</span>,
          <span key="joined" className="whitespace-nowrap text-slate-500">{readableDate(customer.joinedAt)}</span>,
        ],
        edit: () => customerEditor(customer),
        remove: () => askDelete(customer.name, () => deleteRecord('customers', customer.id)),
      }
    })
    return <>
      <PageHeader eyebrow="CUSTOMER RELATIONSHIPS" title="Customers" description="Keep customer information current and understand their order history.">
        <Button onClick={() => {
          downloadCsv('morrow-customers.csv', [
            ['Name', 'Email', 'City', 'Joined'],
            ...store.customers.map((item) => [item.name, item.email, item.city, item.joinedAt]),
          ])
          showNotice('Customer list downloaded as a CSV.')
        }}><Download size={16} /> Export customers</Button>
        <Button variant="primary" onClick={() => customerEditor()}><Plus size={17} /> Add customer</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard label="Customers" value={store.customers.length.toString()} note="Profiles saved in your store" icon={Users} />
        <MetricCard label="Paid customer sales" value={money(paidRevenue, store.settings.currency)} note="From completed payments" icon={CircleDollarSign} tone="blue" />
      </div>
      <Panel title="Customer directory" description={`${filteredCustomers.length} customers`}>
        {searchTerm && filteredCustomers.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Customer', 'Location', 'Orders', 'Lifetime spend', 'Customer since']} rows={rows} emptyMessage="Your customer directory is empty. Add a profile to get started." />}
      </Panel>
    </>
  }

  const renderDiscounts = () => {
    const rows: TableRow[] = filteredDiscounts.map((item) => ({
      id: item.id,
      cells: [
        <span key="code" className="font-mono font-semibold tracking-wide text-emerald-900">{item.code}</span>,
        <span key="type" className="text-slate-600">{item.type}</span>,
        <span key="value" className="font-semibold text-slate-800">{item.type === 'Percentage' ? `${item.value}%` : money(item.value, store.settings.currency)}</span>,
        <span key="minimum" className="text-slate-600">{item.minimumSpend ? money(item.minimumSpend, store.settings.currency) : 'No minimum'}</span>,
        <StatusBadge key="status">{item.status}</StatusBadge>,
      ],
      edit: () => discountEditor(item),
      remove: () => askDelete(item.code, () => deleteRecord('discounts', item.id)),
    }))
    return <>
      <PageHeader eyebrow="PROMOTIONS" title="Discounts" description="Create and update discount codes your customers can use at checkout.">
        <Button variant="primary" onClick={() => discountEditor()}><Plus size={17} /> Create discount</Button>
      </PageHeader>
      <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex sm:items-center sm:gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-800"><BadgePercent size={21} /></span>
        <div className="mt-3 sm:mt-0"><h2 className="text-sm font-semibold text-emerald-950">Simple offers, clear rules</h2><p className="mt-1 text-sm leading-5 text-emerald-900/75">Choose a percentage or fixed amount, set a minimum spend, and switch codes between active and scheduled.</p></div>
      </div>
      <Panel title="Discount codes" description={`${filteredDiscounts.length} offers`}>
        {searchTerm && filteredDiscounts.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Code', 'Discount type', 'Value', 'Minimum spend', 'Status']} rows={rows} emptyMessage="There are no discount codes yet. Create one to reward customers." />}
      </Panel>
    </>
  }

  const renderContent = () => {
    const rows: TableRow[] = filteredPages.map((item) => ({
      id: item.id,
      cells: [
        detailCell(item.title, item.description),
        <span key="slug" className="font-mono text-xs text-slate-600">{item.slug}</span>,
        <StatusBadge key="status">{item.status}</StatusBadge>,
      ],
      edit: () => pageEditor(item),
      remove: () => askDelete(item.title, () => deleteRecord('pages', item.id)),
    }))
    return <>
      <PageHeader eyebrow="STOREFRONT" title="Content & pages" description="Edit the pages and announcements customers see in your online store.">
        <Button variant="primary" onClick={() => pageEditor()}><Plus size={17} /> Add page</Button>
      </PageHeader>
      <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]">
        <Panel title="Store announcement" description="A short message shown at the top of your storefront." action={<Button onClick={() => changeSection('Settings')}>Store settings</Button>}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6"><p className="text-base font-medium text-slate-800">{store.settings.announcement || 'No announcement is currently shown.'}</p><StatusBadge>{store.settings.announcement ? 'Published' : 'Draft'}</StatusBadge></div>
        </Panel>
        <div className="rounded-xl border border-emerald-200 bg-[#e8f0e9] p-5">
          <span className="grid size-10 place-items-center rounded-xl bg-white/80 text-emerald-800"><FileText size={19} /></span><h2 className="mt-3 font-semibold text-emerald-950">Your words, your storefront</h2><p className="mt-1.5 text-sm leading-5 text-emerald-950/70">Update titles, summaries, page addresses, and whether a page is published. No code changes needed.</p>
        </div>
      </div>
      <Panel title="Storefront pages" description={`${filteredPages.length} pages`}>
        {searchTerm && filteredPages.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Page', 'Address', 'Visibility']} rows={rows} emptyMessage="Add a page to keep customers informed about your store." />}
      </Panel>
    </>
  }

  const renderMarketing = () => {
    const rows: TableRow[] = filteredCampaigns.map((item) => ({
      id: item.id,
      cells: [
        detailCell(item.name, item.goal),
        <span key="channel" className="text-slate-600">{item.channel}</span>,
        <span key="budget" className="font-semibold tabular-nums">{money(item.budget, store.settings.currency)}</span>,
        <StatusBadge key="status">{item.status}</StatusBadge>,
      ],
      edit: () => campaignEditor(item),
      remove: () => askDelete(item.name, () => deleteRecord('campaigns', item.id)),
    }))
    return <>
      <PageHeader eyebrow="GROW YOUR STORE" title="Marketing" description="Keep your campaigns organized and update their goals, channels, and budgets.">
        <Button variant="primary" onClick={() => campaignEditor()}><Plus size={17} /> Create campaign</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="Active campaigns" value={store.campaigns.filter((item) => item.status === 'Active').length.toString()} note="Currently running" icon={Megaphone} />
        <MetricCard label="Campaign budget" value={money(store.campaigns.reduce((sum, item) => sum + item.budget, 0), store.settings.currency)} note="Total planned spend" icon={Banknote} tone="blue" />
        <MetricCard label="Channels" value={new Set(store.campaigns.map((item) => item.channel)).size.toString()} note="Used in your campaigns" icon={Sparkles} tone="violet" />
      </div>
      <Panel title="Campaign planner" description={`${filteredCampaigns.length} campaigns`}>
        {searchTerm && filteredCampaigns.length === 0 ? <SearchEmpty query={search} /> : <ManagedTable columns={['Campaign', 'Channel', 'Budget', 'Status']} rows={rows} emptyMessage="Create a campaign to organize your next promotion." />}
      </Panel>
    </>
  }

  const renderChannels = () => <>
    <PageHeader eyebrow="SALES CHANNELS" title="Where you sell" description="Choose the channels you use to reach customers and track their connection status." />
    <div className="grid gap-4 xl:grid-cols-2">
      {store.channels.map((channel) => <article key={channel.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,20,.035)] sm:p-6">
        <div className="flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Store size={22} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-semibold text-slate-900">{channel.name}</h2><StatusBadge>{channel.connected ? 'Connected' : 'Not connected'}</StatusBadge></div><p className="mt-1.5 text-sm leading-5 text-slate-500">{channel.description}</p></div></div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4"><span className="text-xs text-slate-500">{channel.connected ? 'Products are available on this channel.' : 'Enable this channel to include it in your store setup.'}</span><Button onClick={() => {
          setStore((current) => ({ ...current, channels: current.channels.map((item) => item.id === channel.id ? { ...item, connected: !item.connected } : item) }))
          showNotice(`${channel.name} ${channel.connected ? 'disconnected' : 'connected'} in this demo.`)
        }}>{channel.connected ? 'Disconnect' : 'Connect channel'}</Button></div>
      </article>)}
    </div>
    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:px-6"><div><h2 className="font-semibold text-slate-900">Payment and delivery defaults</h2><p className="mt-1 text-sm text-slate-500">Keep shipping, tax, and pickup options in one place.</p></div><Button className="mt-4 sm:mt-0" onClick={() => changeSection('Settings')}>Open store settings <ChevronRight size={16} /></Button></div>
  </>

  const renderAnalytics = () => {
    const annualRevenue = revenueByMonth.reduce((sum, item) => sum + item.revenue, 0)
    const annualOrders = revenueByMonth.reduce((sum, item) => sum + item.orders, 0)
    const categorySales = store.orders.reduce<Record<string, number>>((totals, order) => {
      order.lines.forEach((line) => { totals[line.category] = (totals[line.category] ?? 0) + line.quantity * line.unitPrice })
      return totals
    }, {})
    const bestCategory = Object.entries(categorySales).sort((a, b) => b[1] - a[1])[0]
    return <>
      <PageHeader eyebrow="STORE PERFORMANCE" title="Analytics" description="Understand sales, customer demand, and product performance at a glance.">
        <Button onClick={() => {
          downloadCsv('morrow-sales-report.csv', [
            ['Month', 'Sales', 'Orders'],
            ...revenueByMonth.map((item) => [item.month, String(item.revenue), String(item.orders)]),
          ])
          showNotice('Sales report downloaded as a CSV.')
        }}><Download size={16} /> Download report</Button>
      </PageHeader>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Sample sales this year" value={money(annualRevenue, store.settings.currency)} note="Illustrative monthly mock data" icon={CircleDollarSign} />
        <MetricCard label="Sample orders" value={annualOrders.toLocaleString()} note="Annual sample order volume" icon={ShoppingCart} tone="blue" />
        <MetricCard label="Average order value" value={money(annualRevenue / annualOrders, store.settings.currency)} note="Sales divided by orders" icon={Banknote} tone="amber" />
        <MetricCard label="Top category" value={bestCategory?.[0] ?? '—'} note={money(bestCategory?.[1] ?? 0, store.settings.currency)} icon={Sparkles} tone="violet" />
      </div>
      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,.8fr)]">
        <Panel title="Revenue trend" description="Monthly sample sales for the year.">
          <div className="h-[320px] px-3 pb-3 pt-5 sm:px-5"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueByMonth} margin={{ top: 4, right: 12, left: 3, bottom: 0 }}><defs><linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2c765a" stopOpacity={0.19} /><stop offset="100%" stopColor="#2c765a" stopOpacity={0.015} /></linearGradient></defs><CartesianGrid stroke="#edf0ed" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#758078', fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#758078', fontSize: 12 }} tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`} width={48} /><Tooltip formatter={(value) => [money(Number(value), store.settings.currency), 'Sales']} contentStyle={{ borderRadius: 12, borderColor: '#e2e8e4', fontSize: 13 }} /><Area type="monotone" dataKey="revenue" stroke="#286348" strokeWidth={2.5} fill="url(#analyticsFill)" /></AreaChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Sales by category" description="Revenue from your sample orders.">
          <div className="space-y-5 px-5 py-5">{Object.entries(categorySales).sort((a, b) => b[1] - a[1]).map(([category, value], index, all) => <div key={category}><div className="mb-2 flex justify-between gap-3 text-sm"><span className="text-slate-600">{category}</span><strong className="tabular-nums text-slate-800">{money(value, store.settings.currency)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${index === 0 ? 'bg-emerald-700' : index === 1 ? 'bg-sky-700' : index === 2 ? 'bg-amber-500' : 'bg-violet-500'}`} style={{ width: `${Math.max(4, (value / Math.max(...all.map((entry) => entry[1]), 1)) * 100)}%` }} /></div></div>)}</div>
        </Panel>
      </div>
      <Panel title="Best-selling products" description="A quick view of your product mix.">
        <div className="divide-y divide-slate-100 px-5">{bestSellers.slice(0, 5).map((product) => {
          return <div key={product.id} className="flex items-center gap-3 py-3.5"><ProductIdentity product={product} /><span className="ml-auto whitespace-nowrap text-sm text-slate-600">{product.units} sold</span><span className="w-24 text-right text-sm font-semibold">{money(product.revenue, store.settings.currency)}</span></div>
        })}</div>
      </Panel>
    </>
  }

  const renderSettings = () => <>
    <PageHeader eyebrow="STORE PREFERENCES" title="Settings" description="Control how your store is presented and how your team handles orders.">
      <Button variant="primary" onClick={settingsEditor}>Edit store settings</Button>
    </PageHeader>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]">
      <div className="space-y-5">
        <Panel title="Store information" description="The public details your customers see.">
          <div className="divide-y divide-slate-100 px-5 sm:px-6">
            {[['Store name', store.settings.storeName], ['Contact email', store.settings.contactEmail], ['Currency', store.settings.currency], ['Time zone', store.settings.timezone], ['Announcement', store.settings.announcement || 'Not set']].map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-2 py-3.5 text-sm"><span className="text-slate-500">{label}</span><strong className="max-w-[65%] text-right font-medium text-slate-800">{value}</strong></div>)}
          </div>
        </Panel>
        <Panel title="Delivery & taxes" description="Manage the rules shown before customers check out." action={<Button onClick={settingsEditor}>Edit</Button>}>
          <div className="grid divide-y divide-slate-100 px-5 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6">
            <div className="py-4 sm:pr-5"><span className="text-xs font-medium text-slate-500">Standard shipping</span><strong className="mt-1 block text-lg font-semibold text-slate-900">{money(store.settings.shippingRate, store.settings.currency)}</strong></div>
            <div className="py-4 sm:pl-5"><span className="text-xs font-medium text-slate-500">Free shipping from</span><strong className="mt-1 block text-lg font-semibold text-slate-900">{money(store.settings.freeShippingThreshold, store.settings.currency)}</strong></div>
            <div className="border-t border-slate-100 py-4 sm:pr-5"><span className="text-xs font-medium text-slate-500">Default tax rate</span><strong className="mt-1 block text-lg font-semibold text-slate-900">{store.settings.taxRate}%</strong></div>
            <div className="border-t border-slate-100 py-4 sm:pl-5"><span className="text-xs font-medium text-slate-500">Local pickup</span><strong className="mt-1 block text-lg font-semibold text-slate-900">{store.settings.localPickup ? 'Available' : 'Not available'}</strong></div>
          </div>
        </Panel>
        <Panel title="Store notifications" description="Choose which reminders appear in your workspace.">
          <div className="divide-y divide-slate-100 px-5 sm:px-6">
            {[{ key: 'lowStockAlerts', title: 'Low inventory reminders', copy: `Show products at or below ${store.settings.lowStockThreshold} units.` }, { key: 'orderNotifications', title: 'Order updates', copy: 'Show reminders for pending payments and orders to fulfill.' }, { key: 'localPickup', title: 'Offer local pickup', copy: 'Let customers choose pickup instead of shipping.' }].map((item) => {
              const checked = store.settings[item.key as keyof StoreSettings] as boolean
              return <label key={item.key} className="flex cursor-pointer items-center justify-between gap-4 py-4">
                <span><strong className="block text-sm font-semibold text-slate-800">{item.title}</strong><small className="mt-1 block text-xs text-slate-500">{item.copy}</small></span>
                <input type="checkbox" checked={checked} onChange={(event) => setStore((current) => ({ ...current, settings: { ...current.settings, [item.key]: event.target.checked } }))} className="size-5 accent-emerald-800" aria-label={item.title} />
              </label>
            })}
          </div>
        </Panel>
      </div>
      <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 text-center shadow-[0_1px_2px_rgba(16,24,20,.035)]">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-900"><Users size={24} /></span><h2 className="mt-3 text-lg font-semibold text-slate-900">{ownerDisplayName}</h2><p className="mt-1 text-sm text-slate-500">{ownerDisplayEmail}</p><div className="my-5 border-t border-slate-100" /><div className="flex justify-between gap-2 text-sm"><span className="text-slate-500">Access</span><strong className="text-slate-800">Administrator</strong></div><div className="mt-3 flex justify-between gap-2 text-sm"><span className="text-slate-500">Workspace</span><strong className="text-slate-800">Store owner</strong></div><Button className="mt-5 w-full" onClick={profileEditor}>Profile details</Button>
      </aside>
    </div>
  </>

  let content: ReactNode
  switch (section) {
    case 'Overview': content = renderOverview(); break
    case 'Orders': content = renderOrders(); break
    case 'Products': content = renderProducts(); break
    case 'Inventory': content = renderInventory(); break
    case 'Collections': content = renderCollections(); break
    case 'Categories': content = renderCategories(); break
    case 'Customers': content = renderCustomers(); break
    case 'Discounts': content = renderDiscounts(); break
    case 'Content': content = renderContent(); break
    case 'Marketing': content = renderMarketing(); break
    case 'Channels': content = renderChannels(); break
    case 'Analytics': content = renderAnalytics(); break
    case 'Settings': content = renderSettings(); break
  }

  return <div className="min-h-screen">
    <Sidebar active={section} onNavigate={changeSection} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} onHelp={() => setHelpOpen(true)} ownerName={ownerDisplayName} attentionCount={openOrders.length} />
    <div className="min-h-screen lg:pl-[264px]">
      <Topbar section={section} storeName={storeName} ownerName={store.settings.ownerName} ownerEmail={store.settings.ownerEmail} search={search} setSearch={setSearch} onMenu={() => setMobileOpen(true)} onNotifications={() => setNotificationsOpen((open) => !open)} onOpenProfile={profileEditor} onOpenSettings={() => changeSection('Settings')} notificationCount={notificationCount} />
      {notificationsOpen && <div className="fixed right-4 top-[76px] z-30 w-[min(370px,calc(100vw-32px))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl md:right-8">
        <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-3"><strong className="text-sm font-semibold text-slate-900">Store notifications</strong><button className="rounded p-1 text-slate-400 hover:bg-slate-100" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={17} /></button></div>
        {pendingNotifications.slice(0, 4).map((order) => <button key={order.id} onClick={() => { setNotificationsOpen(false); changeSection('Orders') }} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50"><span className="grid size-9 place-items-center rounded-lg bg-amber-50 text-amber-800"><ShoppingCart size={17} /></span><span><strong className="block text-sm text-slate-800">{order.paymentStatus === 'Pending' ? 'Payment pending' : 'Order to fulfill'}</strong><small className="text-xs text-slate-500">{order.id} · {readableDate(order.date)}</small></span></button>)}
        {lowStockProducts.slice(0, 3).map((product) => <button key={product.id} onClick={() => { setNotificationsOpen(false); changeSection('Inventory') }} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50"><span className="grid size-9 place-items-center rounded-lg bg-rose-50 text-rose-800"><Boxes size={17} /></span><span><strong className="block text-sm text-slate-800">Low stock · {product.name}</strong><small className="text-xs text-slate-500">{product.stock} units left</small></span></button>)}
        {notificationCount === 0 && <p className="px-2 py-5 text-sm text-slate-500">You’re all caught up.</p>}
      </div>}
      <main className="mx-auto max-w-[1640px] px-4 pb-10 pt-7 sm:px-6 lg:px-9 lg:pt-9">
        {content}
        <footer className="mt-10 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400"><span>{storeName} · Store admin</span><span>Changes are saved in this browser</span></footer>
      </main>
    </div>
    {editor && <EntityDialog title={editor.title} description={editor.description} fields={editor.fields} initial={editor.initial} submitLabel={editor.submitLabel} onSave={editor.onSave} onClose={() => setEditor(null)} />}
    {helpOpen && <HelpDialog onClose={() => setHelpOpen(false)} onNavigate={(next) => { setHelpOpen(false); changeSection(next) }} />}
    {notice && <div role="status" className="fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl sm:bottom-6 sm:right-6"><span className="grid size-5 place-items-center rounded-full bg-emerald-500"><Check size={13} /></span><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')} className="ml-1 rounded p-1 text-white/70 hover:bg-white/10"><X size={15} /></button></div>}
  </div>
}

export default StoreAdmin
