'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const TYPE_LABEL: Record<string, string> = {
  REGISTER_BONUS: 'Thưởng đăng ký',
  DAILY_CHECKIN: 'Điểm danh',
  SHARE_CAMPAIGN: 'Chia sẻ chiến dịch',
  SHARE_POST: 'Chia sẻ bài viết',
  GREEN_PURCHASE: 'Mua sản phẩm xanh',
  WATER_OTHER: 'Tưới cho người khác',
  RECEIVE_WATER: 'Nhận giọt',
  ADMIN_ADJUST: 'Admin điều chỉnh',
  REFUND: 'Hoàn tiền',
  MISSION_REWARD: 'Thưởng nhiệm vụ',
  ACHIEVEMENT_REWARD: 'Thưởng thành tựu',
}

export default function WalletPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
  }, [status, router])

  const load = async () => {
    const [p, t] = await Promise.all([
      fetch('/api/profile').then((r) => r.json()),
      fetch('/api/water/transactions?limit=100').then((r) => r.json()),
    ])
    setUser(p.user)
    setTransactions(t.transactions || [])
    setLoading(false)
  }

  useEffect(() => { if (session) load() }, [session])

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>

  const types = ['ALL', 'DAILY_CHECKIN', 'MISSION_REWARD', 'GREEN_PURCHASE', 'WATER_OTHER', 'RECEIVE_WATER', 'ADMIN_ADJUST']
  const filtered = filter === 'ALL' ? transactions : transactions.filter((t) => t.type === filter)

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Ví giọt nước</h1>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-xl p-5">
            <p className="text-sm opacity-90">Số dư hiện tại</p>
            <p className="text-4xl font-bold mt-1">{user?.waterBalance || 0} 💧</p>
          </div>
          <div className="bg-white rounded-xl border p-5">
            <p className="text-sm text-stone-500">Tổng đã tưới</p>
            <p className="text-3xl font-bold text-green-700 mt-1">{user?.totalWatered || 0}</p>
            <p className="text-xs text-stone-400 mt-1">giọt tưới cho cây</p>
          </div>
          <div className="bg-white rounded-xl border p-5">
            <p className="text-sm text-stone-500">Số cây của bạn</p>
            <p className="text-3xl font-bold text-green-700 mt-1">{user?._count?.trees || 0}</p>
            <p className="text-xs text-stone-400 mt-1">cây đang trồng</p>
          </div>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={'text-xs px-3 py-1 rounded-full border ' + (filter === t ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300')}
            >
              {t === 'ALL' ? 'Tất cả' : TYPE_LABEL[t] || t}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center text-stone-500">Chưa có giao dịch</div>
        ) : (
          <div className="bg-white rounded-xl border divide-y">
            {filtered.map((t) => (
              <div key={t.id} className="p-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">{TYPE_LABEL[t.type] || t.type}</p>
                  <p className="text-xs text-stone-400">{t.description || '—'}</p>
                  <p className="text-xs text-stone-400">{new Date(t.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <div className="text-right">
                  <p className={'font-semibold ' + (t.amount >= 0 ? 'text-green-600' : 'text-red-500')}>
                    {t.amount >= 0 ? '+' : ''}{t.amount} 💧
                  </p>
                  <p className="text-xs text-stone-400">Số dư: {t.balanceAfter}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
