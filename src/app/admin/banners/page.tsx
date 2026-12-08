'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminBannersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const [show, setShow] = useState(false)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/banners'); const d = await r.json()
    setItems(d.banners || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const del = async (id: string) => {
    if (!confirm('Xóa banner?')) return
    const r = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/banners/${edit.id}` : '/api/admin/banners'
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
          <h1 className="text-xl font-bold">Quản lý banner</h1>
          <button onClick={() => { setEdit({ title: '', image: '', link: '', sortOrder: 0, isActive: true }); setShow(true) }} className="btn-primary text-sm">+ Thêm</button>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Tiêu đề</th><th className="px-3 py-2">Link</th>
            <th className="px-3 py-2">Thứ tự</th><th className="px-3 py-2">Trạng thái</th><th></th>
          </tr></thead>
          <tbody>{items.map((b) => (
            <tr key={b.id} className="border-t">
              <td className="px-3 py-2">{b.title || '—'}</td><td className="px-3 py-2 text-xs truncate max-w-xs">{b.link || '—'}</td>
              <td className="px-3 py-2">{b.sortOrder}</td>
              <td className="px-3 py-2">{b.isActive ? '✅' : '🚫'}</td>
              <td className="px-3 py-2 text-right space-x-2">
                <button onClick={() => { setEdit(b); setShow(true) }} className="text-green-600 text-xs">Sửa</button>
                <button onClick={() => del(b.id)} className="text-red-600 text-xs">Xóa</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </main>
      {show && edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} banner</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Tiêu đề (tùy chọn)" value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            <input className="w-full px-3 py-2 border rounded" placeholder="URL ảnh *" value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Link khi click" value={edit.link || ''} onChange={(e) => setEdit({ ...edit, link: e.target.value })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Thứ tự" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: parseInt(e.target.value) || 0 })} />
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
