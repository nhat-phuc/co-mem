'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminReviewsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/reviews'); const d = await r.json()
    setItems(d.reviews || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const toggle = async (r: any) => {
    const res = await fetch(`/api/admin/reviews/${r.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved: !r.isApproved }),
    })
    if (res.ok) { toast.success('Đã cập nhật'); load() }
  }
  const del = async (id: string) => {
    if (!confirm('Xóa đánh giá?')) return
    const r = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-4">Duyệt đánh giá</h1>
        <div className="bg-white rounded-xl border divide-y">
          {items.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm"><b>{r.user.name || r.user.userCode}</b> đánh giá <b>{r.product?.name}</b></p>
                  <p className="text-yellow-500 text-sm mt-0.5">{'⭐'.repeat(r.rating)}</p>
                  <p className="text-sm text-stone-600 mt-1">{r.content || '(không có nội dung)'}</p>
                </div>
                <div className="flex flex-col gap-2 ml-3">
                  <span className={'text-xs px-2 py-0.5 rounded ' + (r.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>
                    {r.isApproved ? 'Đã duyệt' : 'Chờ duyệt'}
                  </span>
                  <button onClick={() => toggle(r)} className="text-xs text-green-600">{r.isApproved ? 'Ẩn' : 'Duyệt'}</button>
                  <button onClick={() => del(r.id)} className="text-xs text-red-600">Xóa</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
