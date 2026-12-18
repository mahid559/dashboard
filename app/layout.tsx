import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Morrow Supply · Store admin',
  description: 'Manage products, orders, customers, and storefront content for Morrow Supply.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
