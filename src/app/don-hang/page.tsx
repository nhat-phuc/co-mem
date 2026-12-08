'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã hủy',
  REFUNDED: 'Đã hoàn',
}
const STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPING: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-stone-100 text-stone-700',
}

export default function OrdersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetch('/api/orders')
        .then((r) => r.json())
        .then((d) => setOrders(d.orders || []))
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Đơn hàng của tôi</h1>
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <p className="text-stone-600 mb-4">Bạn chưa có đơn hàng nào</p>
            <Link href="/san-pham" className="btn-primary">Mua sắm ngay</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <Link key={o.id} href={`/don-hang/${o.id}`} className="block bg-white rounded-xl border p-4 hover:shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{o.code}</p>
                    <p className="text-xs text-stone-400">{new Date(o.createdAt).toLocaleString('vi-VN')}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status] || o.status}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">{o.items?.length || 0} sản phẩm</span>
                  <span className="font-semibold">{formatCurrency(o.totalAmount)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
