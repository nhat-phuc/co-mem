'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminFaqsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/faqs'); const d = await r.json()
    setItems(d.faqs || []); setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const del = async (id: string) => {
    if (!confirm('Xóa FAQ?')) return
    const r = await fetch(`/api/admin/faqs/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/faqs/${edit.id}` : '/api/admin/faqs'
    const method = edit.id ? 'PATCH' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) })
    if (r.ok) { toast.success('Đã lưu'); setEdit(null); load() }
  }
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-between mb-4">
          <h1 className="text-xl font-bold">Quản lý FAQ</h1>
          <button onClick={() => setEdit({ question: '', answer: '', category: 'general', sortOrder: 0, isActive: true })} className="btn-primary text-sm">+ Thêm</button>
        </div>
        <div className="bg-white rounded-xl border divide-y">
          {items.map((f) => (
            <div key={f.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-sm">{f.question}</p>
                  <p className="text-xs text-stone-500 mt-1">{f.answer}</p>
                </div>
                <div className="flex gap-2 ml-3">
                  <button onClick={() => setEdit(f)} className="text-green-600 text-xs">Sửa</button>
                  <button onClick={() => del(f.id)} className="text-red-600 text-xs">Xóa</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} FAQ</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Câu hỏi" value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} required />
            <textarea className="w-full px-3 py-2 border rounded" placeholder="Trả lời" rows={3} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Danh mục" value={edit.category || ''} onChange={(e) => setEdit({ ...edit, category: e.target.value })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Thứ tự" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: parseInt(e.target.value) || 0 })} />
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
