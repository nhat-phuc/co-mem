'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

function ProfilePageInner() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'info'

  const [user, setUser] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [achievements, setAchievements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
  }, [status, router])

  useEffect(() => {
    if (!session) return
    Promise.all([
      fetch('/api/profile').then((r) => r.json()),
      fetch('/api/orders').then((r) => r.json()),
      fetch('/api/water/transactions?limit=30').then((r) => r.json()),
      fetch('/api/achievements').then((r) => r.json()),
    ])
      .then(([profileData, orderData, txData, achD]) => {
        setUser(profileData.user)
        setOrders(orderData.orders || [])
        setTransactions(txData.transactions || [])
        setAchievements(achD.achievements || [])
      })
      .finally(() => setLoading(false))
  }, [session])

  if (status === 'loading' || loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  }

  const statusLabel: Record<string, string> = {
    PENDING: 'Chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    SHIPPING: 'Đang giao',
    DELIVERED: 'Đã giao',
    CANCELLED: 'Đã hủy',
    REFUNDED: 'Đã hoàn',
  }

  const typeLabel: Record<string, string> = {
    REGISTER_BONUS: 'Thưởng đăng ký',
    DAILY_CHECKIN: 'Điểm danh',
    SHARE_CAMPAIGN: 'Chia sẻ chiến dịch',
    SHARE_POST: 'Chia sẻ bài viết',
    GREEN_PURCHASE: 'Mua sản phẩm xanh',
    WATER_OTHER: 'Tưới cho người khác',
    RECEIVE_WATER: 'Nhận giọt',
    ADMIN_ADJUST: 'Admin điều chỉnh',
    REFUND: 'Hoàn',
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Hồ sơ của tôi</h1>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { id: 'info', label: 'Thông tin' },
            { id: 'orders', label: 'Đơn hàng' },
            { id: 'water', label: 'Lịch sử giọt' },
            { id: 'achievements', label: 'Thành tựu' },
          ].map((t) => (
            <Link
              key={t.id}
              href={`/ho-so?tab=${t.id}`}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap ${
                tab === t.id ? 'bg-green-600 text-white' : 'bg-white border text-stone-600'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {tab === 'info' && user && (
          <div className="card space-y-3">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-2xl">
                {(user.name || user.userCode)?.[0] || '?'}
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user.name || 'Chưa đặt tên'}</h2>
                <p className="text-sm text-stone-500">{user.userCode}</p>
              </div>
            </div>
            <p><span className="text-stone-500">Email:</span> {user.email}</p>
            <p><span className="text-stone-500">Số điện thoại:</span> {user.phone || '—'}</p>
            <p>
              <span className="text-stone-500">Số dư giọt nước:</span>{' '}
              <strong className="text-green-700">{user.waterBalance}</strong>
            </p>
            <p><span className="text-stone-500">Tổng đã tưới:</span> {user.totalWatered}</p>
            <p><span className="text-stone-500">Số cây:</span> {user._count?.trees ?? 0}</p>
            <p><span className="text-stone-500">Số đơn hàng:</span> {user._count?.orders ?? 0}</p>
            <p className="text-sm text-stone-400">
              Tham gia từ {new Date(user.createdAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="card text-center py-12 text-stone-500">Chưa có đơn hàng nào</div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="card">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">Mã đơn: {order.code}</p>
                      <p className="text-xs text-stone-400">
                        {new Date(order.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <span className="text-sm px-2 py-0.5 rounded bg-stone-100">
                      {statusLabel[order.status] || order.status}
                    </span>
                  </div>
                  <div className="text-sm space-y-1">
                    {order.items?.map((item: any) => (
                      <p key={item.id}>
                        {item.product?.name} × {item.quantity} — {formatCurrency(item.price * item.quantity)}
                      </p>
                    ))}
                  </div>
                  <p className="mt-2 font-semibold text-green-700">
                    Tổng: {formatCurrency(order.totalAmount)}
                  </p>
                  {order.waterRewarded && (
                    <p className="text-xs text-green-600 mt-1">Đã nhận thưởng giọt nước</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'water' && (
          <div className="space-y-2">
            {transactions.length === 0 ? (
              <div className="card text-center py-12 text-stone-500">Chưa có giao dịch</div>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="card flex justify-between items-center py-3">
                  <div>
                    <p className="font-medium text-sm">{typeLabel[tx.type] || tx.type}</p>
                    <p className="text-xs text-stone-400">
                      {tx.description} • {new Date(tx.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${tx.amount >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {tx.amount >= 0 ? '+' : ''}
                      {tx.amount}
                    </p>
                    <p className="text-xs text-stone-400">Số dư: {tx.balanceAfter}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {tab === 'achievements' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {achievements.length === 0 ? (
              <div className="card text-center py-12 text-stone-500 col-span-full">Chưa có thành tựu</div>
            ) : achievements.map((a) => (
              <div key={a.id} className={'card text-center ' + (a.unlocked ? '' : 'opacity-50')}>
                <div className="text-4xl mb-2">{a.icon || '🏆'}</div>
                <p className="font-medium text-sm">{a.name}</p>
                <p className="text-xs text-stone-500 mt-1">{a.description}</p>
                {a.unlocked ? (
                  <p className="text-xs text-green-600 mt-2">✓ Đã mở khóa</p>
                ) : (
                  <p className="text-xs text-stone-400 mt-2">Chưa mở khóa</p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function HoSoPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
      <ProfilePageInner />
    </Suspense>
  )
}
