'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Archive, BarChart3, Bell, Boxes, ChevronDown, ChevronRight, CircleHelp,
  ClipboardList, FileText, FolderKanban, LayoutDashboard, Megaphone, Menu,
  Package, Search, Settings, ShoppingBag, Store, Tag, Users, X, type LucideIcon,
} from 'lucide-react'

export type Section =
  | 'Overview' | 'Orders' | 'Products' | 'Inventory' | 'Collections'
  | 'Categories' | 'Customers' | 'Discounts' | 'Content' | 'Marketing'
  | 'Channels' | 'Analytics' | 'Settings'

const navigation: { name: string; links: { label: Section; icon: LucideIcon }[] }[] = [
  { name: 'STORE', links: [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Orders', icon: ShoppingBag },
    { label: 'Products', icon: Package },
    { label: 'Inventory', icon: Boxes },
    { label: 'Collections', icon: FolderKanban },
    { label: 'Categories', icon: Archive },
    { label: 'Customers', icon: Users },
  ] },
  { name: 'GROWTH', links: [
    { label: 'Discounts', icon: Tag },
    { label: 'Content', icon: FileText },
    { label: 'Marketing', icon: Megaphone },
    { label: 'Channels', icon: Store },
  ] },
  { name: 'INSIGHTS', links: [{ label: 'Analytics', icon: BarChart3 }] },
]

const SIDEBAR_SCROLL_KEY = 'morrow-supply-sidebar-scroll'

export function Button({ children, variant = 'secondary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet' | 'danger' }) {
  const styles = {
    primary: 'border-[#203b2e] bg-[#203b2e] text-white shadow-sm hover:border-[#14291f] hover:bg-[#14291f]',
    secondary: 'border-[#ded9cf] bg-[#fbfaf6] text-slate-700 shadow-sm hover:border-[#bdb7aa] hover:bg-white',
    quiet: 'border-transparent bg-transparent text-slate-600 hover:bg-[#eeece5]',
    danger: 'border-rose-700 bg-rose-700 text-white hover:bg-rose-800',
  }
  return <button className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`} {...props}>{children}</button>
}

export function Sidebar({ active, onNavigate, mobileOpen, onClose, onHelp, ownerName, attentionCount }: {
  active: Section
  onNavigate: (section: Section) => void
  mobileOpen: boolean
  onClose: () => void
  onHelp: () => void
  ownerName: string
  attentionCount: number
}) {
  const navigationRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const savedScrollTop = window.sessionStorage.getItem(SIDEBAR_SCROLL_KEY)
    if (savedScrollTop !== null && navigationRef.current) {
      const scrollTop = Number(savedScrollTop)
      if (Number.isFinite(scrollTop)) navigationRef.current.scrollTop = scrollTop
    }
  }, [])

  const navigate = (section: Section) => {
    window.sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(navigationRef.current?.scrollTop ?? 0))
    onNavigate(section)
    onClose()
  }

  return <>
    {mobileOpen && <button className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-[#172a21] px-4 py-5 text-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <button className="mb-6 flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5" onClick={() => navigate('Settings')}>
        <span className="flex h-[60px] min-w-0 flex-1 items-center px-1.5">
          <img src="/morrow-supply-logo.png" alt="Morrow Supply" className="w-full object-contain" />
        </span>
        <ChevronDown size={16} className="text-emerald-100/60" />
      </button>
      <div className="mb-4 flex items-center justify-between border-t border-white/10 pt-5 lg:hidden">
        <span className="text-xs font-semibold tracking-wider text-white/50">MENU</span>
        <button className="rounded-md p-1 text-white/60 hover:bg-white/10" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
      </div>
      <nav ref={navigationRef} className="sidebar-navigation min-h-0 flex-1 space-y-7 overflow-y-auto" aria-label="Store management" onScroll={(event) => window.sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(event.currentTarget.scrollTop))}>
        {navigation.map((group) => <section key={group.name}>
          <h2 className="mb-2 px-3 text-xs font-bold tracking-[0.14em] text-emerald-100/60">{group.name}</h2>
          <div className="space-y-1.5">
            {group.links.map(({ label, icon: Icon }) => <button key={label} aria-label={label} onClick={() => navigate(label)} aria-current={active === label ? 'page' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg border-l-2 px-3 text-left text-[15px] font-medium transition-colors ${active === label ? 'border-[#d7e5b3] bg-[#d7e5b3] text-[#21372b] shadow-sm' : 'border-transparent text-emerald-50/75 hover:bg-white/[0.07] hover:text-white'}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Orders' && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{attentionCount}</span>}
            </button>)}
          </div>
        </section>)}
      </nav>
      <div className="mt-4 border-t border-white/10 pt-4">
        <button onClick={() => navigate('Settings')} className={`flex min-h-11 w-full items-center gap-3 rounded-lg border-l-2 px-3 text-sm font-medium ${active === 'Settings' ? 'border-[#d7e5b3] bg-[#d7e5b3] text-[#21372b]' : 'border-transparent text-emerald-50/75 hover:bg-white/[0.07]'}`}><Settings size={18} />Settings</button>
        <button onClick={() => { onHelp(); onClose() }} className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-emerald-50/70 hover:bg-white/5"><CircleHelp size={18} />Help & guides</button>
        <div className="mt-4 flex items-center gap-3 border-t border-white/10 px-2 pt-4">
          <span className="grid size-9 place-items-center rounded-full bg-[#dce9df] text-[#315343]"><Users size={16} /></span>
          <span className="min-w-0 flex-1"><strong className="block truncate text-sm font-medium">{ownerName}</strong><small className="text-xs text-emerald-100/55">Store owner</small></span>
          <button onClick={() => navigate('Settings')} aria-label="Open account settings" className="rounded-md p-1.5 text-white/55 hover:bg-white/10"><ChevronDown size={16} /></button>
        </div>
      </div>
    </aside>
  </>
}

export function Topbar({ section, storeName, ownerName, ownerEmail, search, setSearch, onMenu, onNotifications, onOpenProfile, onOpenSettings, notificationCount }: {
  section: Section
  storeName: string
  ownerName: string
  ownerEmail: string
  search: string
  setSearch: (value: string) => void
  onMenu: () => void
  onNotifications: () => void
  onOpenProfile: () => void
  onOpenSettings: () => void
  notificationCount: number
}) {
  const [profileOpen, setProfileOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!profileOpen) return
    const closeOnOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !profileMenuRef.current?.contains(event.target)) setProfileOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [profileOpen])

  return <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-[#ded9cf] bg-[#f2efe8]/95 px-4 backdrop-blur md:px-8">
    <button className="mr-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open navigation"><Menu size={21} /></button>
    <div className="hidden min-w-0 items-center gap-2 text-sm sm:flex"><span className="max-w-40 truncate text-slate-500">{storeName}</span><ChevronRight size={15} className="text-slate-300" /><strong className="text-slate-800">{section}</strong></div>
    <label className="ml-auto flex h-10 min-w-0 max-w-[390px] flex-1 items-center gap-2 rounded-lg border border-[#ded9cf] bg-[#fbfaf6] px-3 text-slate-400 focus-within:border-emerald-700 focus-within:bg-white">
      <Search size={17} /><input className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${section.toLowerCase()}...`} aria-label={`Search ${section.toLowerCase()}`} />
      {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="rounded p-0.5 hover:bg-slate-100"><X size={15} /></button>}
    </label>
    <button className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-slate-50" onClick={onNotifications} aria-label={`${notificationCount} store notifications`}><Bell size={19} />{notificationCount > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-amber-500 ring-2 ring-white" />}</button>
    <div ref={profileMenuRef} className="relative">
      <button className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-transparent transition-colors hover:border-slate-200 hover:bg-slate-50 sm:w-auto sm:gap-2 sm:px-1.5" onClick={() => setProfileOpen((open) => !open)} aria-label="Open account menu" aria-haspopup="menu" aria-expanded={profileOpen}>
        <span className="grid size-8 place-items-center rounded-full bg-emerald-100 text-emerald-950"><Users size={16} /></span>
        <ChevronDown size={14} className="hidden text-slate-500 sm:block" />
      </button>
      {profileOpen && <div role="menu" aria-label="Account menu" className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_44px_rgba(15,23,42,.16)]">
        <div className="border-b border-slate-100 px-3 py-3">
          <strong className="block truncate text-sm font-semibold text-slate-900">{ownerName || 'Store owner'}</strong>
          <span className="mt-1 block truncate text-xs text-slate-500">{ownerEmail || 'No email set'}</span>
        </div>
        <button role="menuitem" onClick={() => { setProfileOpen(false); onOpenProfile() }} className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"><Users size={16} />Profile details</button>
        <button role="menuitem" onClick={() => { setProfileOpen(false); onOpenSettings() }} className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"><Settings size={16} />Store settings</button>
      </div>}
    </div>
  </header>
}

export function HelpDialog({ onClose, onNavigate }: { onClose: () => void; onNavigate: (section: Section) => void }) {
  const guides: { section: Section; title: string; description: string; icon: LucideIcon }[] = [
    { section: 'Products', title: 'Manage products', description: 'Edit product details, photos, pricing, and visibility.', icon: Package },
    { section: 'Orders', title: 'Process orders', description: 'Review payments and update fulfillment progress.', icon: ShoppingBag },
    { section: 'Inventory', title: 'Update inventory', description: 'Change stock counts and review low-stock items.', icon: Boxes },
    { section: 'Content', title: 'Edit storefront content', description: 'Update pages, announcements, and campaign details.', icon: FileText },
  ]

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="dialog" aria-modal="true" aria-labelledby="help-title" className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-5 border-b border-slate-100 px-6 py-5 sm:px-7">
        <div><p className="text-xs font-bold tracking-[0.14em] text-emerald-800">STORE WORKSPACE</p><h2 id="help-title" className="mt-1 text-xl font-semibold text-slate-950">Quick help</h2><p className="mt-1.5 text-sm leading-5 text-slate-500">Choose a task to open the part of your dashboard you need.</p></div>
        <button onClick={onClose} aria-label="Close help" className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={19} /></button>
      </header>
      <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
        {guides.map(({ section, title, description, icon: Icon }) => <button key={section} onClick={() => onNavigate(section)} className="group flex min-h-28 items-start gap-3 rounded-2xl border border-slate-200 p-4 text-left transition-colors hover:border-emerald-200 hover:bg-emerald-50/50">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-900"><Icon size={18} /></span>
          <span className="min-w-0 flex-1"><strong className="block text-sm font-semibold text-slate-900">{title}</strong><small className="mt-1.5 block text-sm leading-5 text-slate-500">{description}</small></span>
          <ChevronRight size={16} className="mt-1 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-800" />
        </button>)}
      </div>
      <p className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-xs leading-5 text-slate-500 sm:px-7">This dashboard template stores demo changes in this browser. Live payments, shipping, and sales-channel connections require a store backend.</p>
    </section>
  </div>
}
export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description: string; children?: ReactNode }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
    <div className="min-w-0"><p className="mb-3 text-xs font-bold tracking-[0.16em] text-emerald-900">{eyebrow ?? 'STORE MANAGEMENT'}</p><h1 className="font-editorial text-[38px] font-medium leading-[1.05] tracking-[-0.035em] text-[#20251f] sm:text-[48px]">{title}</h1><p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{description}</p></div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
}

export function Panel({ title, description, action, children, className = '' }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`overflow-hidden rounded-[18px] border border-[#ded9cf] bg-[#fbfaf6] shadow-[0_5px_18px_rgba(43,38,27,.035)] ${className}`}>
    {(title || description || action) && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e9e5dc] px-5 py-4.5 sm:px-6 sm:py-5">
      <div>{title && <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#20251f]">{title}</h2>}{description && <p className="mt-1.5 text-sm leading-5 text-slate-600">{description}</p>}</div>{action}
    </div>}
    {children}
  </section>
}

export function MetricCard({ label, value, note, icon: Icon, tone = 'emerald' }: { label: string; value: string; note: string; icon: LucideIcon; tone?: 'emerald' | 'blue' | 'amber' | 'violet' }) {
  const colors = { emerald: 'bg-[#eaf0e5] text-[#31513e] ring-[#31513e]/10', blue: 'bg-[#ebefeb] text-[#455950] ring-[#455950]/10', amber: 'bg-[#f3ecdd] text-[#786342] ring-[#786342]/10', violet: 'bg-[#f0ece5] text-[#695c48] ring-[#695c48]/10' }
  return <article className="rounded-[18px] border border-[#ded9cf] bg-[#fbfaf6] p-5 shadow-[0_4px_16px_rgba(43,38,27,.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c9c4b8] hover:shadow-[0_10px_26px_rgba(43,38,27,.07)] sm:p-6">
    <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-600">{label}</span><span className={`grid size-10 place-items-center rounded-xl ring-1 ring-inset ${colors[tone]}`}><Icon size={19} strokeWidth={1.8} /></span></div>
    <strong className="font-editorial mt-4 block truncate text-[32px] font-medium leading-none tracking-[-0.035em] text-[#20251f] tabular-nums sm:text-[38px]">{value}</strong><span className="mt-2 block text-sm leading-5 text-slate-600">{note}</span>
  </article>
}

export function StatusBadge({ children }: { children: string }) {
  const status = children.toLowerCase()
  const tone = ['active', 'published', 'paid', 'delivered', 'connected'].includes(status) ? 'bg-emerald-50 text-emerald-900 ring-emerald-700/10'
    : ['draft', 'pending', 'processing', 'scheduled', 'unfulfilled'].includes(status) ? 'bg-amber-50 text-amber-800 ring-amber-700/10'
      : ['shipped', 'in transit'].includes(status) ? 'bg-sky-50 text-sky-800 ring-sky-700/10'
        : 'bg-slate-100 text-slate-600 ring-slate-500/10'
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold ring-1 ring-inset ${tone}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>
}

export type TableRow = { id: string; cells: ReactNode[]; edit?: () => void; remove?: () => void }

export function ManagedTable({ columns, rows, emptyMessage = 'Nothing here yet. Add your first item to get started.' }: { columns: string[]; rows: TableRow[]; emptyMessage?: string }) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[690px] border-collapse text-left">
      <thead><tr className="bg-slate-50/80">{columns.map((column) => <th key={column} className="border-b border-slate-200 px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 first:pl-6">{column}</th>)}<th className="w-24 border-b border-slate-200 px-5 py-4 text-right text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Actions</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id} className="group border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
        {row.cells.map((cell, index) => <td key={index} className="px-5 py-4 text-[15px] text-slate-700 first:pl-6">{cell}</td>)}
        <td className="px-4 py-3 text-right"><div className="flex justify-end gap-1">
          {row.edit && <button onClick={row.edit} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">Edit</button>}
          {row.remove && <button onClick={row.remove} aria-label={`Delete ${row.id}`} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><X size={16} /></button>}
        </div></td>
      </tr>)}
      {rows.length === 0 && <tr><td colSpan={columns.length + 1} className="px-6 py-14 text-center text-sm text-slate-500">{emptyMessage}</td></tr>}
      </tbody>
    </table>
  </div>
}

export type FieldSpec = {
  key: string
  label: string
  type?: 'text' | 'email' | 'number' | 'url' | 'date' | 'select' | 'textarea' | 'image'
  options?: string[]
  required?: boolean
  min?: number
  step?: number | 'any'
  placeholder?: string
}

async function readAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image could not be read. Try another file.'))
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('The image could not be read. Try another file.'))
    reader.readAsDataURL(file)
  })
}

async function optimizeProductImage(file: File) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type)) throw new Error('Choose a JPG, PNG, or WebP image.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.')

  const source = await readAsDataUrl(file)
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const preview = new Image()
    preview.onload = () => resolve(preview)
    preview.onerror = () => reject(new Error('This image could not be opened. Try another file.'))
    preview.src = source
  })

  for (const [maxDimension, quality] of [[1200, 0.8], [960, 0.7], [720, 0.62], [560, 0.55]]) {
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Your browser could not prepare this image.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
    if (blob && blob.size <= 450 * 1024) return readAsDataUrl(blob)
  }

  throw new Error('This image is still too large after compression. Choose a smaller image.')
}

export function EntityDialog({ title, description, fields, initial, submitLabel, onSave, onClose }: {
  title: string
  description: string
  fields: FieldSpec[]
  initial?: Record<string, string>
  submitLabel: string
  onSave: (values: Record<string, string>) => void
  onClose: () => void
}) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((field) => [field.key, initial?.[field.key] ?? ''])))
  const [imageError, setImageError] = useState('')
  const [imageBusy, setImageBusy] = useState(false)
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onSave(values) }
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="dialog" aria-modal="true" aria-labelledby="editor-title" className="my-auto max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-white/70 bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-5 border-b border-slate-100 px-6 py-5 sm:px-7">
        <div><h2 id="editor-title" className="text-xl font-semibold text-slate-900">{title}</h2><p className="mt-1.5 text-sm leading-5 text-slate-500">{description}</p></div>
        <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={19} /></button>
      </header>
      <form onSubmit={submit} className="space-y-4 px-6 py-5 sm:px-7">
        {fields.map((field) => field.type === 'image' ? <div key={field.key} className="grid gap-2">
          <span className="text-sm font-semibold text-slate-700">{field.label}</span>
          <div className="flex items-center gap-3">
            <img src={values[field.key] || '/product-placeholder.svg'} alt="Product image preview" className="size-16 rounded-lg border border-slate-200 bg-slate-50 object-cover" />
            <label className="grid min-h-11 flex-1 cursor-pointer place-items-center rounded-lg border border-dashed border-slate-300 px-3 text-sm font-semibold text-emerald-800 hover:border-emerald-600 hover:bg-emerald-50/50">
              <span>{imageBusy ? 'Preparing image…' : 'Choose an image from your device'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload product image" disabled={imageBusy} onChange={async (event) => {
                const input = event.currentTarget
                const file = input.files?.[0]
                if (!file) return
                setImageBusy(true)
                setImageError('')
                try {
                  const image = await optimizeProductImage(file)
                  setValues((current) => ({ ...current, [field.key]: image }))
                } catch (error) {
                  console.error('Unable to prepare product image.', error)
                  setImageError(error instanceof Error ? error.message : 'The image could not be prepared.')
                } finally {
                  setImageBusy(false)
                  input.value = ''
                }
              }} className="sr-only" />
            </label>
          </div>
          <p className="text-xs leading-5 text-slate-500">JPG, PNG, or WebP up to 10 MB. Compressed and saved in this browser—no image URL needed.</p>
          {imageError && <p role="alert" className="text-sm text-rose-700">{imageError}</p>}
          {values[field.key] && <button type="button" onClick={() => setValues((current) => ({ ...current, [field.key]: '' }))} className="w-fit rounded px-1 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800">Use the default image</button>}
        </div> : <label key={field.key} className="grid gap-1.5">
          <span className="text-sm font-semibold text-slate-700">{field.label}</span>
          {field.type === 'textarea'
            ? <textarea required={field.required !== false} rows={3} value={values[field.key] ?? ''} placeholder={field.placeholder} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-5 text-slate-800 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none" />
            : field.type === 'select'
              ? <select required={field.required !== false} value={values[field.key] ?? ''} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-emerald-700 focus:outline-none">{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
              : <input required={field.required !== false} min={field.min} step={field.step ?? (field.type === 'number' ? 'any' : undefined)} type={field.type ?? 'text'} value={values[field.key] ?? ''} placeholder={field.placeholder} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none" />}
        </label>)}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={imageBusy}>{submitLabel}</Button>
        </div>
      </form>
    </section>
  </div>
}

export function EmptyState({ icon: Icon = ClipboardList, title, description, action }: { icon?: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return <div className="grid min-h-52 justify-items-center content-center px-6 py-10 text-center">
    <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Icon size={22} /></span>
    <h3 className="text-base font-semibold text-slate-800">{title}</h3><p className="mt-1 max-w-sm text-sm leading-5 text-slate-500">{description}</p>{action && <div className="mt-4">{action}</div>}
  </div>
}
