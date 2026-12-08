'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
export default function AdminCouponsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/coupons'); const d = await r.json()
    setItems(d.coupons || []); setLoading(false)
  }
  useEffect(() => { load() }, [])
  const del = async (id: string) => {
    if (!confirm('Xóa coupon?')) return
    const r = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = edit.id ? `/api/admin/coupons/${edit.id}` : '/api/admin/coupons'
    const method = edit.id ? 'PATCH' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) })
    if (r.ok) { toast.success('Đã lưu'); setEdit(null); load() }
    else toast.error('Lỗi')
  }
  if (loading) return <div className="p-8">Đang tải...</div>
  return (
    <main className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">Mã giảm giá</h1>
        <button onClick={() => setEdit({ code: '', description: '', type: 'PERCENT', value: 10, minOrder: 0, isActive: true })} className="btn-primary text-sm">+ Thêm</button>
      </div>
      <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-stone-50 text-left"><tr>
          <th className="px-3 py-2">Mã</th><th className="px-3 py-2">Loại</th><th className="px-3 py-2">Giá trị</th>
          <th className="px-3 py-2">Đã dùng</th><th className="px-3 py-2">Trạng thái</th><th></th>
        </tr></thead>
        <tbody>{items.map((c) => (
          <tr key={c.id} className="border-t">
            <td className="px-3 py-2 font-mono">{c.code}</td>
            <td className="px-3 py-2">{c.type === 'PERCENT' ? 'Phần trăm' : 'Cố định'}</td>
            <td className="px-3 py-2">{c.type === 'PERCENT' ? c.value + '%' : c.value.toLocaleString('vi-VN') + 'đ'}</td>
            <td className="px-3 py-2">{c.usedCount}{c.usageLimit ? '/' + c.usageLimit : ''}</td>
            <td className="px-3 py-2">{c.isActive ? '✅' : '��'}</td>
            <td className="px-3 py-2 text-right space-x-2">
              <button onClick={() => setEdit(c)} className="text-green-600 text-xs">Sửa</button>
              <button onClick={() => del(c.id)} className="text-red-600 text-xs">Xóa</button>
            </td>
          </tr>
        ))}</tbody>
      </table></div>
      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">{edit.id ? 'Sửa' : 'Thêm'} mã</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Mã (VD: WELCOME10)" value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} required />
            <input className="w-full px-3 py-2 border rounded" placeholder="Mô tả" value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <select className="w-full px-3 py-2 border rounded" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>
              <option value="PERCENT">Phần trăm</option><option value="FIXED">Số tiền cố định</option>
            </select>
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Giá trị" value={edit.value} onChange={(e) => setEdit({ ...edit, value: parseInt(e.target.value) || 0 })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Đơn tối thiểu" value={edit.minOrder || 0} onChange={(e) => setEdit({ ...edit, minOrder: parseInt(e.target.value) || 0 })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Giảm tối đa (trống = không giới hạn)" value={edit.maxDiscount || ''} onChange={(e) => setEdit({ ...edit, maxDiscount: e.target.value ? parseInt(e.target.value) : null })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Giới hạn lượt dùng" value={edit.usageLimit || ''} onChange={(e) => setEdit({ ...edit, usageLimit: e.target.value ? parseInt(e.target.value) : null })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Hoạt động</label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEdit(null)} className="btn-secondary flex-1">Hủy</button>
              <button type="submit" className="btn-primary flex-1">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
