'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

const STATUSES = ['ALL','PENDING_PAYMENT','PAID','PENDING_CONFIRMATION','PREPARING','SHIPPING','DELIVERED','CANCELLED','REFUNDING','REFUNDED']
const LABEL: Record<string,string> = {
  PENDING_PAYMENT: 'Chờ thanh toán', PAID: 'Đã thanh toán',
  PENDING_CONFIRMATION: 'Chờ xác nhận', PREPARING: 'Đang chuẩn bị',
  SHIPPING: 'Đang giao', DELIVERED: 'Đã giao',
  CANCELLED: 'Đã hủy', REFUNDING: 'Đang hoàn', REFUNDED: 'Đã hoàn', ALL: 'Tất cả',
}

export default function AdminOrdersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const res = await fetch(`/api/admin/orders?status=${filter}`)
    const d = await res.json()
    setOrders(d.orders || [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session, filter])

  const changeStatus = async (id: string, newStatus: string) => {
    if (!confirm(`Chuyển sang "${LABEL[newStatus]}"?`)) return
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    const d = await res.json()
    if (!res.ok) { toast.error(d.error); return }
    toast.success('Đã cập nhật')
    load()
  }

  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-4">Quản lý đơn hàng</h1>
        <div className="flex gap-2 mb-3 flex-wrap">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1 rounded-full border ${
                filter === s ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300'
              }`}>{LABEL[s]}</button>
          ))}
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left">
              <tr>
                <th className="px-3 py-2">Mã</th>
                <th className="px-3 py-2">Khách</th>
                <th className="px-3 py-2">Tổng</th>
                <th className="px-3 py-2">Trạng thái</th>
                <th className="px-3 py-2">Cập nhật</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="px-3 py-2 text-xs">{o.code}</td>
                  <td className="px-3 py-2">{o.user.name || o.user.userCode}</td>
                  <td className="px-3 py-2">{formatCurrency(o.totalAmount)}</td>
                  <td className="px-3 py-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-stone-100">{LABEL[o.status]}</span>
                  </td>
                  <td className="px-3 py-2">
                    <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}
                      className="text-xs border rounded px-2 py-1">
                      {STATUSES.filter((s) => s !== 'ALL').map((s) => (
                        <option key={s} value={s}>{LABEL[s]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
