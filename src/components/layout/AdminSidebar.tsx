'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

const MENU = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/users', label: 'Người dùng', icon: '👥' },
  { href: '/admin/products', label: 'Sản phẩm', icon: '🛒' },
  { href: '/admin/orders', label: 'Đơn hàng', icon: '📦' },
  { href: '/admin/transactions', label: 'Giao dịch giọt', icon: '💧' },
  { href: '/admin/species', label: 'Loài cây', icon: '🌳' },
  { href: '/admin/missions', label: 'Nhiệm vụ', icon: '🎯' },
  { href: '/admin/campaigns', label: 'Chiến dịch', icon: '🌱' },
  { href: '/admin/banners', label: 'Banner', icon: '🖼️' },
  { href: '/admin/achievements', label: 'Thành tựu', icon: '🏆' },
  { href: '/admin/faqs', label: 'FAQ', icon: '❓' },
  { href: '/admin/partners', label: 'Đối tác', icon: '🤝' },
  { href: '/admin/reviews', label: 'Đánh giá', icon: '⭐' },
  { href: '/admin/homepage', label: 'Trang chủ', icon: '🏠' },
  { href: '/admin/settings', label: 'Cài đặt', icon: '⚙️' },
  { href: '/admin/member-trees', label: 'Cây thành viên', icon: '🌲' },
  { href: '/admin/notifications', label: 'Gửi thông báo', icon: '📢' },
  { href: '/admin/roles', label: 'Phân quyền', icon: '🔑' },
  { href: '/admin/audit-logs', label: 'Audit log', icon: '📝' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user as any

  return (
    <aside className="w-64 bg-stone-900 text-white min-h-screen flex-shrink-0 flex flex-col">
      <div className="p-4 border-b border-stone-800">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <div>
            <p className="font-bold">Cỏ Mềm</p>
            <p className="text-xs text-stone-400">Admin Panel</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {MENU.map((m) => {
          const active = pathname === m.href
          return (
            <Link
              key={m.href}
              href={m.href}
              className={'flex items-center gap-3 px-4 py-2.5 text-sm transition ' + (active ? 'bg-green-700 text-white' : 'text-stone-300 hover:bg-stone-800')}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-stone-800">
        <p className="text-sm font-medium truncate">{user?.name || user?.userCode}</p>
        <p className="text-xs text-stone-400 truncate">{user?.email}</p>
        <div className="flex gap-2 mt-3">
          <Link href="/" className="flex-1 text-center text-xs bg-stone-800 hover:bg-stone-700 py-1.5 rounded">Về trang chủ</Link>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="flex-1 text-xs bg-red-700 hover:bg-red-600 py-1.5 rounded">Đăng xuất</button>
        </div>
      </div>
    </aside>
  )
}
