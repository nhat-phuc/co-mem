'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
const STATUSES = ['PENDING','PICKED_UP','IN_TRANSIT','DELIVERED','FAILED','RETURNED']
export default function AdminShipmentsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/shipments'); const d = await r.json()
    setItems(d.shipments || []); setLoading(false)
  }
  useEffect(() => { load() }, [])
  const update = async (id: string, patch: any) => {
    const r = await fetch(`/api/admin/shipments/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) })
    if (r.ok) { toast.success('Đã cập nhật'); load() }
  }
  if (loading) return <div className="p-8">Đang tải...</div>
  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Vận chuyển</h1>
      {items.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center text-stone-500">Chưa có vận đơn</div>
      ) : (
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Mã đơn</th><th className="px-3 py-2">Người nhận</th>
            <th className="px-3 py-2">Địa chỉ</th><th className="px-3 py-2">Trạng thái</th>
          </tr></thead>
          <tbody>{items.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="px-3 py-2 font-mono text-xs">{s.order?.code}</td>
              <td className="px-3 py-2">{s.order?.shippingName}<br/><span className="text-xs text-stone-400">{s.order?.shippingPhone}</span></td>
              <td className="px-3 py-2 text-xs">{s.order?.shippingAddress}</td>
              <td className="px-3 py-2">
                <select value={s.status} onChange={(e) => update(s.id, { status: e.target.value })} className="text-xs border rounded px-2 py-1">
                  {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </main>
  )
}
