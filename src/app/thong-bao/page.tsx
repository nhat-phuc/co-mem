'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const load = async () => {
    const r = await fetch('/api/notifications')
    const d = await r.json()
    setItems(d.notifications || [])
    setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated') load()
  }, [status, router])
  const markAll = async () => {
    await fetch('/api/notifications', { method: 'PATCH' })
    toast.success('Đã đánh dấu tất cả đã đọc')
    load()
  }
  const markOne = async (id: string) => {
    await fetch('/api/notifications/' + id, { method: 'PATCH' })
    load()
  }
  if (status === 'loading' || loading) return <div className="p-8 text-center">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Thông báo</h1>
          {items.some((n) => !n.isRead) && (
            <button onClick={markAll} className="text-sm text-green-600 hover:underline">Đánh dấu tất cả đã đọc</button>
          )}
        </div>
        {items.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center text-stone-500">Chưa có thông báo nào</div>
        ) : (
          <div className="bg-white rounded-xl border divide-y">
            {items.map((n) => (
              <div key={n.id} className={'p-4 cursor-pointer ' + (!n.isRead ? 'bg-green-50/50' : '')}
                onClick={() => !n.isRead && markOne(n.id)}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{n.title}</p>
                    <p className="text-sm text-stone-600 mt-1">{n.content}</p>
                    <p className="text-xs text-stone-400 mt-1">{new Date(n.createdAt).toLocaleString('vi-VN')}</p>
                  </div>
                  {!n.isRead && <span className="w-2 h-2 bg-green-500 rounded-full mt-1.5 ml-2" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
