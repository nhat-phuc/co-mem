'use client'
import { useEffect, useState } from 'react'
export default function AdminPaymentsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    fetch('/api/admin/payments').then((r) => r.json()).then((d) => setItems(d.payments || [])).finally(() => setLoading(false))
  }, [])
  if (loading) return <div className="p-8">Đang tải...</div>
  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Thanh toán</h1>
      {items.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center text-stone-500">Chưa có thanh toán</div>
      ) : (
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Mã đơn</th><th className="px-3 py-2">Phương thức</th>
            <th className="px-3 py-2">Số tiền</th><th className="px-3 py-2">Trạng thái</th><th className="px-3 py-2">Ngày</th>
          </tr></thead>
          <tbody>{items.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="px-3 py-2 font-mono text-xs">{p.order?.code}</td>
              <td className="px-3 py-2">{p.method}</td>
              <td className="px-3 py-2">{p.amount.toLocaleString('vi-VN')}đ</td>
              <td className="px-3 py-2">
                <span className={'text-xs px-2 py-0.5 rounded ' + (p.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : p.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700')}>
                  {p.status}
                </span>
              </td>
              <td className="px-3 py-2 text-xs">{new Date(p.createdAt).toLocaleString('vi-VN')}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </main>
  )
}
