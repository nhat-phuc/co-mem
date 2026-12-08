'use client'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import Link from 'next/link'

export function UserMenu() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/dang-nhap" className="text-sm px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200">Đăng nhập</Link>
        <Link href="/dang-ky" className="text-sm px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700">Đăng ký</Link>
      </div>
    )
  }

  const user = session.user as any
  const initial = (user.name || user.userCode || '?')[0]?.toUpperCase()

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 hover:bg-stone-100 rounded-full p-1 pr-2">
        <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-semibold text-sm">{initial}</span>
        <span className="hidden md:inline text-sm font-medium max-w-[100px] truncate">{user.name || user.userCode}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border z-50 py-1">
            <div className="px-3 py-2 border-b">
              <p className="text-sm font-medium truncate">{user.name || user.userCode}</p>
              <p className="text-xs text-stone-400">{user.email}</p>
              <p className="text-xs text-green-600 mt-1 font-medium">💧 {user.waterBalance ?? 0} giọt</p>
            </div>
            <Link href="/ho-so" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Hồ sơ cá nhân</Link>
            <Link href="/cay" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Cây của tôi</Link>
            <Link href="/nhiem-vu" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Nhiệm vụ</Link>
            <Link href="/vi-giot" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Ví giọt nước</Link>
            <Link href="/don-hang" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Đơn hàng</Link>
            <Link href="/thong-bao" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-stone-50">Thông báo</Link>
            {user.role === 'ADMIN' && (
              <Link href="/admin" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-purple-700 hover:bg-stone-50 border-t">⚙️ Trang quản trị</Link>
            )}
            <button onClick={() => signOut({ callbackUrl: '/' })} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-stone-50 border-t">Đăng xuất</button>
          </div>
        </>
      )}
    </div>
  )
}
