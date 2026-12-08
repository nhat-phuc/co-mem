'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function AdminHomepagePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sections, setSections] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)

  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/homepage-sections')
    const d = await r.json()
    setSections(d.sections || [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])

  const toggleActive = async (s: any) => {
    const r = await fetch(`/api/admin/homepage-sections/${s.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !s.isActive }),
    })
    if (r.ok) { toast.success('Đã cập nhật'); load() }
  }

  const move = async (s: any, dir: -1 | 1) => {
    const idx = sections.findIndex((x) => x.id === s.id)
    const target = sections[idx + dir]
    if (!target) return
    await fetch('/api/admin/homepage-sections/reorder', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders: [{ id: s.id, sortOrder: target.sortOrder }, { id: target.id, sortOrder: s.sortOrder }] }),
    })
    load()
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await fetch(`/api/admin/homepage-sections/${edit.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: edit.title, subtitle: edit.subtitle, isActive: edit.isActive }),
    })
    if (r.ok) { toast.success('Đã lưu'); setEdit(null); load() }
  }

  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-4">Quản lý trang chủ</h1>
        <div className="bg-white rounded-xl border divide-y">
          {sections.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 p-3">
              <span className="text-xs text-stone-400 w-6">{i + 1}</span>
              <div className="flex flex-col gap-0.5">
                <button onClick={() => move(s, -1)} disabled={i === 0} className="text-xs text-stone-400 hover:text-green-600 disabled:opacity-30">▲</button>
                <button onClick={() => move(s, 1)} disabled={i === sections.length - 1} className="text-xs text-stone-400 hover:text-green-600 disabled:opacity-30">▼</button>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{s.type}</p>
                <p className="text-xs text-stone-500 truncate">{s.title || '(chưa có tiêu đề)'}</p>
              </div>
              <span className={'text-xs px-2 py-0.5 rounded ' + (s.isActive ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-500')}>
                {s.isActive ? 'Hiện' : 'Ẩn'}
              </span>
              <button onClick={() => setEdit(s)} className="text-xs text-green-600 hover:underline">Sửa</button>
              <button onClick={() => toggleActive(s)} className="text-xs text-stone-600 hover:underline">{s.isActive ? 'Ẩn' : 'Hiện'}</button>
            </div>
          ))}
        </div>
      </main>
      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={save} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">Sửa section: {edit.type}</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Tiêu đề" value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            <input className="w-full px-3 py-2 border rounded" placeholder="Mô tả phụ" value={edit.subtitle || ''} onChange={(e) => setEdit({ ...edit, subtitle: e.target.value })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Hiển thị</label>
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
