'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminMissionsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/missions'); const d = await r.json()
    setItems(d.missions || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const del = async (id: string) => {
    if (!confirm('Xóa nhiệm vụ?')) return
    const r = await fetch(`/api/admin/missions/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/missions/${edit.id}` : '/api/admin/missions'
    const method = edit.id ? 'PATCH' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) })
    const d = await r.json()
    if (!r.ok) { toast.error(d.error); return }
    toast.success('Đã lưu'); setEdit(null); load()
  }
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-between mb-4">
          <h1 className="text-xl font-bold">Quản lý nhiệm vụ</h1>
          <button onClick={() => setEdit({ code: '', name: '', type: 'DAILY_CHECKIN', reward: 5, isDaily: true, isActive: true, sortOrder: 0 })} className="btn-primary text-sm">+ Thêm</button>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr><th className="px-3 py-2">Mã</th><th className="px-3 py-2">Tên</th><th className="px-3 py-2">Loại</th><th className="px-3 py-2">Thưởng</th><th className="px-3 py-2">Hàng ngày</th><th className="px-3 py-2"></th></tr></thead>
          <tbody>{items.map((m) => (
            <tr key={m.id} className="border-t">
              <td className="px-3 py-2 text-xs">{m.code}</td>
              <td className="px-3 py-2">{m.name}</td>
              <td className="px-3 py-2 text-xs">{m.type}</td>
              <td className="px-3 py-2">{m.reward} 💧</td>
              <td className="px-3 py-2">{m.isDaily ? '✅' : '—'}</td>
              <td className="px-3 py-2 text-right space-x-2">
                <button onClick={() => setEdit(m)} className="text-green-600 text-xs">Sửa</button>
                <button onClick={() => del(m.id)} className="text-red-600 text-xs">Xóa</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </main>
      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} nhiệm vụ</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Mã (VD: DAILY_CHECKIN)" value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Tên" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Mô tả" value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <select className="w-full px-3 py-2 border rounded" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>
              {['DAILY_CHECKIN','SHARE_CAMPAIGN','SHARE_POST','BUY_GREEN_PRODUCT','WATER_FRIEND','COMPLETE_TREE','CUSTOM'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Thưởng giọt" value={edit.reward} onChange={(e) => setEdit({ ...edit, reward: parseInt(e.target.value) || 0 })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isDaily} onChange={(e) => setEdit({ ...edit, isDaily: e.target.checked })} /> Hàng ngày</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Hoạt động</label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEdit(null)} className="btn-secondary flex-1">Hủy</button>
              <button type="submit" className="btn-primary flex-1">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
