'use client'
import ImageUpload from "@/components/ui/ImageUpload";
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
const REGIONS = [{ v: 'NORTH', l: 'Miền Bắc' }, { v: 'CENTRAL', l: 'Miền Trung' }, { v: 'SOUTH', l: 'Miền Nam' }]
export default function AdminSpeciesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const [show, setShow] = useState(false)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/species'); const d = await r.json()
    setItems(d.species || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const del = async (id: string) => {
    if (!confirm('Xóa loài cây?')) return
    const r = await fetch(`/api/admin/species/${id}`, { method: 'DELETE' })
    const d = await r.json()
    if (!r.ok) { toast.error(d.error); return }
    toast.success('Đã xóa'); load()
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/species/${edit.id}` : '/api/admin/species'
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
          <h1 className="text-xl font-bold">Quản lý loài cây</h1>
          <button onClick={() => { setEdit({ name: '', scientific: '', description: '', region: 'NORTH', isActive: true }); setShow(true) }} className="btn-primary text-sm">+ Thêm</button>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Tên</th><th className="px-3 py-2">Miền</th>
            <th className="px-3 py-2">Trạng thái</th><th></th>
          </tr></thead>
          <tbody>{items.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="px-3 py-2">{s.name}</td>
              <td className="px-3 py-2">{REGIONS.find((r) => r.v === s.region)?.l}</td>
              <td className="px-3 py-2">{s.isActive ? '✅' : '🚫'}</td>
              <td className="px-3 py-2 text-right space-x-2">
                <button onClick={() => { setEdit(s); setShow(true) }} className="text-green-600 text-xs">Sửa</button>
                <button onClick={() => del(s.id)} className="text-red-600 text-xs">Xóa</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </main>
      {show && edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} loài cây</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Tên *" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Tên khoa học" value={edit.scientific || ''} onChange={(e) => setEdit({ ...edit, scientific: e.target.value })} />
            <textarea className="w-full px-3 py-2 border rounded" placeholder="Mô tả" value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} rows={2} />
            <select className="w-full px-3 py-2 border rounded" value={edit.region} onChange={(e) => setEdit({ ...edit, region: e.target.value })}>
              {REGIONS.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-4 mt-4">
  <ImageUpload label="Ảnh hạt giống" value={edit.imageSeed} onChange={(url) => setEdit({ ...edit, imageSeed: url })} />
  <ImageUpload label="Ảnh cây mầm" value={edit.imageSeedling} onChange={(url) => setEdit({ ...edit, imageSeedling: url })} />
  <ImageUpload label="Ảnh cây đang lớn" value={edit.imageGrowing} onChange={(url) => setEdit({ ...edit, imageGrowing: url })} />
  <ImageUpload label="Ảnh cây trưởng thành" value={edit.imageCompleted} onChange={(url) => setEdit({ ...edit, imageCompleted: url })} />
</div>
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
