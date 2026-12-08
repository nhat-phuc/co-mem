'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminCampaignsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const [show, setShow] = useState(false)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/campaigns'); const d = await r.json()
    setItems(d.campaigns || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const del = async (id: string, title: string) => {
    if (!confirm(`Xóa "${title}"?`)) return
    const r = await fetch(`/api/admin/campaigns/${id}`, { method: 'DELETE' })
    const d = await r.json()
    if (!r.ok) { toast.error(d.error); return }
    toast.success('Đã xóa'); load()
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/campaigns/${edit.id}` : '/api/admin/campaigns'
    const method = edit.id ? 'PATCH' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) })
    const d = await r.json()
    if (!r.ok) { toast.error(d.error); return }
    toast.success('Đã lưu'); setShow(false); setEdit(null); load()
  }
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-between mb-4">
          <h1 className="text-xl font-bold">Quản lý chiến dịch</h1>
          <button onClick={() => { setEdit({ title: '', slug: '', content: '', image: '', isActive: true, shareReward: 15 }); setShow(true) }} className="btn-primary text-sm">+ Thêm</button>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Tiêu đề</th><th className="px-3 py-2">Slug</th>
            <th className="px-3 py-2">Thưởng</th><th className="px-3 py-2">Trạng thái</th><th></th>
          </tr></thead>
          <tbody>{items.map((c) => (
            <tr key={c.id} className="border-t">
              <td className="px-3 py-2">{c.title}</td><td className="px-3 py-2 text-xs">{c.slug}</td>
              <td className="px-3 py-2">{c.shareReward} 💧</td>
              <td className="px-3 py-2">{c.isActive ? '✅' : '🚫'}</td>
              <td className="px-3 py-2 text-right space-x-2">
                <button onClick={() => { setEdit(c); setShow(true) }} className="text-green-600 text-xs">Sửa</button>
                <button onClick={() => del(c.id, c.title)} className="text-red-600 text-xs">Xóa</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </main>
      {show && edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} chiến dịch</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Tiêu đề" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Slug" value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} required />
            <textarea className="w-full px-3 py-2 border rounded" placeholder="Nội dung" value={edit.content || ''} onChange={(e) => setEdit({ ...edit, content: e.target.value })} rows={2} />
            <input className="w-full px-3 py-2 border rounded" placeholder="URL ảnh" value={edit.image || ''} onChange={(e) => setEdit({ ...edit, image: e.target.value })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Thưởng giọt" value={edit.shareReward} onChange={(e) => setEdit({ ...edit, shareReward: parseInt(e.target.value) || 0 })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Đang hoạt động</label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShow(false)} className="btn-secondary flex-1">Hủy</button>
              <button type="submit" className="btn-primary flex-1">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
