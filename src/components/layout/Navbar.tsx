'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { NotificationBell } from './NotificationBell'
import { CartIcon } from './CartIcon'
import { UserMenu } from './UserMenu'

const LINKS = [
  { href: '/gioi-thieu', label: 'Giới thiệu' },
  { href: '/cay', label: 'Cây của tôi' },
  { href: '/cong-dong', label: 'Cộng đồng' },
  { href: '/san-pham', label: 'Sản phẩm' },
  { href: '/bang-xep-hang', label: 'Xếp hạng' },
  { href: '/lien-he', label: 'Liên hệ' },
]

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const waterBalance = (session?.user as any)?.waterBalance ?? 0

  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <span className="font-bold text-xl text-green-700">Cỏ Mềm</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={pathname === l.href ? 'text-green-700' : 'hover:text-green-600'}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {session && (
            <Link href="/vi-giot" className="hidden sm:flex items-center gap-1 text-sm bg-green-50 text-green-700 px-3 py-1.5 rounded-full hover:bg-green-100">
              💧 <span className="font-semibold">{waterBalance}</span>
            </Link>
          )}
          <CartIcon />
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
