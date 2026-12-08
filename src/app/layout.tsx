import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Providers from '@/components/Providers'
import { Navbar } from '@/components/layout/Navbar'

const inter = Inter({ subsets: ['latin', 'vietnamese'] })

export const metadata: Metadata = {
  title: 'Cỏ Mềm - Trồng cây xanh, lan tỏa yêu thương',
  description: 'Nền tảng trồng cây ảo, tích điểm giọt nước và mua sắm sản phẩm xanh',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body className={`${inter.className} bg-stone-50 text-stone-900 antialiased`}>
        <Providers>
          <Navbar />
          {children}
          <Toaster position="top-center" />
        </Providers>
      </body>
    </html>
  )
}
