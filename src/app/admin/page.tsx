'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { formatCurrency } from '@/lib/utils'

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats)
        setRecentOrders(d.recentOrders || [])
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8">Đang tải...</div>

  const cards = [
    { label: 'Người dùng', value: stats?.users, icon: '👥', href: '/admin/users', color: 'bg-blue-50 text-blue-700' },
    { label: 'Cây đang trồng', value: stats?.trees, icon: '🌱', href: '/admin/species', color: 'bg-green-50 text-green-700' },
    { label: 'Cây hoàn thành', value: stats?.completedTrees, icon: '🌳', href: '/admin/species', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Đơn hàng', value: stats?.orders, icon: '📦', href: '/admin/orders', color: 'bg-amber-50 text-amber-700' },
    { label: 'Giao dịch giọt', value: stats?.transactions, icon: '💧', href: '/admin/transactions', color: 'bg-cyan-50 text-cyan-700' },
    { label: 'Sản phẩm', value: stats?.products, icon: '🛒', href: '/admin/products', color: 'bg-purple-50 text-purple-700' },
    { label: 'Nhiệm vụ', value: stats?.missions ?? '—', icon: '🎯', href: '/admin/missions', color: 'bg-rose-50 text-rose-700' },
    { label: 'Chiến dịch', value: stats?.campaigns ?? '—', icon: '🌿', href: '/admin/campaigns', color: 'bg-lime-50 text-lime-700' },
  ]

  return (
    <main className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-stone-500 mt-1">Tổng quan hệ thống Cỏ Mềm</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={'rounded-xl p-4 border hover:shadow-md transition ' + c.color}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs opacity-75">{c.label}</p>
                <p className="text-2xl font-bold mt-1">{c.value ?? '—'}</p>
              </div>
              <span className="text-2xl">{c.icon}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold">Đơn hàng gần đây</h2>
            <Link href="/admin/orders" className="text-xs text-green-600 hover:underline">Xem tất cả →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-stone-500">Chưa có đơn</p>
          ) : (
            <div className="space-y-2">
              {recentOrders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{o.code}</p>
                    <p className="text-xs text-stone-400">{o.user?.name || o.user?.userCode}</p>
                  </div>
                  <div className="text-right">
                    <p>{formatCurrency(o.totalAmount)}</p>
                    <p className="text-xs text-stone-400">{o.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-4">Truy cập nhanh</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              { t: 'Trang chủ CMS', h: '/admin/homepage', i: '🏠' },
              { t: 'Nhiệm vụ', h: '/admin/missions', i: '🎯' },
              { t: 'FAQ', h: '/admin/faqs', i: '❓' },
              { t: 'Đối tác', h: '/admin/partners', i: '🤝' },
              { t: 'Đánh giá', h: '/admin/reviews', i: '⭐' },
              { t: 'Cài đặt', h: '/admin/settings', i: '⚙️' },
              { t: 'Audit log', h: '/admin/audit-logs', i: '📝' },
              { t: 'Người dùng', h: '/admin/users', i: '👥' },
            ].map((x) => (
              <Link key={x.h} href={x.h} className="border rounded-lg p-3 hover:bg-green-50 hover:border-green-300 transition flex items-center gap-2">
                <span>{x.i}</span>
                <span>{x.t}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
