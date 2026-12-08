'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export function NotificationBell() {
  const { data: session } = useSession()
  const [items, setItems] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const unread = items.filter((n) => !n.isRead).length

  const load = async () => {
    if (!session) return
    const r = await fetch('/api/notifications?limit=10')
    if (!r.ok) return
    const d = await r.json()
    setItems(d.notifications || [])
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [session])

  if (!session) return null

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH' })
    load()
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="relative w-9 h-9 rounded-full hover:bg-stone-100 flex items-center justify-center"
        aria-label="Thông báo">
        🔔
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border z-50 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center p-3 border-b">
              <span className="font-semibold text-sm">Thông báo</span>
              {unread > 0 && (
                <button onClick={markAllRead} className="text-xs text-green-600 hover:underline">Đánh dấu đã đọc</button>
              )}
            </div>
            {items.length === 0 ? (
              <p className="p-6 text-sm text-stone-500 text-center">Không có thông báo</p>
            ) : (
              items.map((n) => (
                <Link key={n.id} href="/thong-bao" onClick={() => setOpen(false)}
                  className={'block p-3 border-b last:border-0 hover:bg-stone-50 ' + (!n.isRead ? 'bg-green-50/50' : '')}>
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-stone-600 mt-0.5 line-clamp-2">{n.content}</p>
                  <p className="text-[10px] text-stone-400 mt-1">{new Date(n.createdAt).toLocaleString('vi-VN')}</p>
                </Link>
              ))
            )}
            <Link href="/thong-bao" onClick={() => setOpen(false)}
              className="block p-3 text-center text-sm text-green-600 hover:bg-stone-50 border-t">Xem tất cả</Link>
          </div>
        </>
      )}
    </div>
  )
}
