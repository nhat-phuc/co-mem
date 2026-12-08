'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

export default function AdminProductsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState<any>(null)

  const load = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/products')
    const d = await res.json()
    setProducts(d.products || [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])

  const handleDelete = async (p: any) => {
    if (!confirm(`Xóa/ẩn "${p.name}"?`)) return
    const res = await fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' })
    const d = await res.json()
    if (!res.ok) { toast.error(d.error); return }
    toast.success(d.message || 'Đã xóa')
    load()
  }

  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Quản lý sản phẩm</h1>
          <button onClick={() => { setEdit(null); setShowForm(true) }} className="btn-primary text-sm">
            + Thêm sản phẩm
          </button>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left">
              <tr>
                <th className="px-3 py-2">Tên</th>
                <th className="px-3 py-2">Giá</th>
                <th className="px-3 py-2">Tồn</th>
                <th className="px-3 py-2">Xanh</th>
                <th className="px-3 py-2">Trạng thái</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-3 py-2">{p.name}</td>
                  <td className="px-3 py-2">{formatCurrency(p.price)}</td>
                  <td className="px-3 py-2">{p.stock}</td>
                  <td className="px-3 py-2">{p.isGreen ? '🌱' : '—'}</td>
                  <td className="px-3 py-2">{p.isActive ? '✅' : '🚫'}</td>
                  <td className="px-3 py-2 text-right space-x-2">
                    <button onClick={() => { setEdit(p); setShowForm(true) }} className="text-green-600 hover:underline text-xs">Sửa</button>
                    <button onClick={() => handleDelete(p)} className="text-red-600 hover:underline text-xs">Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      {showForm && (
        <ProductForm product={edit} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load() }} />
      )}
    </div>
  )
}

function ProductForm({ product, onClose, onSaved }: any) {
  const [form, setForm] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    description: product?.description || '',
    price: product?.price ?? 0,
    comparePrice: product?.comparePrice ?? null,
    stock: product?.stock ?? 0,
    isGreen: product?.isGreen ?? false,
    isActive: product?.isActive ?? true,
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const url = product ? `/api/admin/products/${product.id}` : '/api/admin/products'
    const method = product ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, images: [] }),
    })
    const d = await res.json()
    setSaving(false)
    if (!res.ok) { toast.error(d.error); return }
    toast.success('Đã lưu')
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="font-bold mb-3">{product ? 'Sửa' : 'Thêm'} sản phẩm</h2>
        <form onSubmit={handleSubmit} className="space-y-2 text-sm">
          <input className="w-full px-3 py-2 border rounded-lg" placeholder="Tên" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="w-full px-3 py-2 border rounded-lg" placeholder="Slug" value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
          <textarea className="w-full px-3 py-2 border rounded-lg" placeholder="Mô tả" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <input type="number" className="w-full px-3 py-2 border rounded-lg" placeholder="Giá" value={form.price}
            onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} required />
          <input type="number" className="w-full px-3 py-2 border rounded-lg" placeholder="Giá gốc (compare)" value={form.comparePrice ?? ''}
            onChange={(e) => setForm({ ...form, comparePrice: e.target.value ? parseInt(e.target.value) : null })} />
          <input type="number" className="w-full px-3 py-2 border rounded-lg" placeholder="Tồn kho" value={form.stock}
            onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} required />
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isGreen}
            onChange={(e) => setForm({ ...form, isGreen: e.target.checked })} /> Sản phẩm xanh (thưởng 30 giọt)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Đang bán</label>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Hủy</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Đang lưu...' : 'Lưu'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
