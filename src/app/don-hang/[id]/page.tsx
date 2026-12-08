'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao', CANCELLED: 'Đã hủy', REFUNDED: 'Đã hoàn',
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/dang-nhap'); return }
    if (session) {
      fetch(`/api/orders/${params.id}`)
        .then((r) => r.json())
        .then((d) => { if (d.error) toast.error(d.error); else setOrder(d.order) })
        .finally(() => setLoading(false))
    }
  }, [session, status, params.id, router])

  const handleCancel = async () => {
    if (!confirm('Bạn có chắc muốn hủy đơn này?')) return
    setCancelling(true)
    try {
      const res = await fetch(`/api/orders/${params.id}`, { method: 'PATCH' })
      const d = await res.json()
      if (!res.ok) { toast.error(d.error); return }
      toast.success('Đã hủy đơn')
      setOrder({ ...order, status: 'CANCELLED' })
    } catch { toast.error('Lỗi') }
    finally { setCancelling(false) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  if (!order) return <div className="min-h-screen flex items-center justify-center">Không tìm thấy đơn</div>

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h1 className="text-xl font-bold">{order.code}</h1>
              <p className="text-xs text-stone-400">{new Date(order.createdAt).toLocaleString('vi-VN')}</p>
            </div>
            <span className="text-sm px-3 py-1 rounded-full bg-stone-100">
              {STATUS_LABEL[order.status] || order.status}
            </span>
          </div>

          <div className="text-sm space-y-1 mb-4">
            <p><b>Người nhận:</b> {order.shippingName}</p>
            <p><b>SĐT:</b> {order.shippingPhone}</p>
            <p><b>Địa chỉ:</b> {order.shippingAddress}</p>
            {order.note && <p><b>Ghi chú:</b> {order.note}</p>}
          </div>

          {order.status === 'PENDING_CONFIRMATION' && (
            <button onClick={handleCancel} disabled={cancelling} className="btn-danger text-sm">
              {cancelling ? 'Đang hủy...' : 'Hủy đơn'}
            </button>
          )}
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-3">Sản phẩm</h2>
          <div className="space-y-3">
            {order.items.map((it: any) => (
              <div key={it.id} className="flex justify-between text-sm border-b pb-2 last:border-0">
                <div>
                  <p className="font-medium">{it.product.name}</p>
                  <p className="text-stone-500">SL: {it.quantity} × {formatCurrency(it.price)}</p>
                </div>
                <p className="font-semibold">{formatCurrency(it.price * it.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t flex justify-between">
            <span>Phí vận chuyển</span>
            <span>{formatCurrency(order.shippingFee)}</span>
          </div>
          <div className="mt-1 flex justify-between font-bold">
            <span>Tổng cộng</span>
            <span className="text-green-700">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </main>
    </div>
  )
}
