'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function MissionsPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [missions, setMissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(false)
  const [completing, setCompleting] = useState<string | null>(null)

  const load = async () => {
    const r = await fetch('/api/missions')
    const d = await r.json()
    setMissions(d.missions || [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated') load()
  }, [status, router])

  const handleCheckin = async () => {
    setCheckingIn(true)
    try {
      const r = await fetch('/api/daily-checkin', { method: 'POST' })
      const d = await r.json()
      if (!r.ok) { toast.error(d.error); return }
      toast.success(d.message)
      await update({ waterBalance: d.newBalance })
      load()
    } catch { toast.error('Lỗi') }
    finally { setCheckingIn(false) }
  }

  const handleComplete = async (id: string) => {
    setCompleting(id)
    try {
      const r = await fetch(`/api/missions/${id}/complete`, { method: 'POST' })
      const d = await r.json()
      if (!r.ok) { toast.error(d.error); return }
      toast.success(d.message)
      await update({})
      load()
    } catch { toast.error('Lỗi') }
    finally { setCompleting(null) }
  }

  if (status === 'loading' || loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const checkedToday = missions.some((m) => m.type === 'DAILY_CHECKIN' && m.progress?.lastDoAt && new Date(m.progress.lastDoAt) >= today)

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Nhiệm vụ & Điểm danh</h1>

        {/* Điểm danh */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Điểm danh hàng ngày</p>
              <p className="text-2xl font-bold mt-1">+5 giọt nước</p>
              <p className="text-xs opacity-75 mt-1">{checkedToday ? 'Bạn đã điểm danh hôm nay ✓' : 'Điểm danh mỗi ngày để nhận thưởng'}</p>
            </div>
            <button
              onClick={handleCheckin}
              disabled={checkingIn || checkedToday}
              className="bg-white text-green-700 font-semibold px-6 py-3 rounded-lg hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {checkingIn ? 'Đang...' : checkedToday ? 'Đã điểm danh' : 'Điểm danh'}
            </button>
          </div>
        </div>

        {/* Missions */}
        <h2 className="font-semibold text-lg mb-3">Các nhiệm vụ khác</h2>
        <div className="space-y-3">
          {missions.filter((m) => m.type !== 'DAILY_CHECKIN').map((m) => {
            const done = m.isDaily && m.progress?.lastDoAt && new Date(m.progress.lastDoAt) >= today
            return (
              <div key={m.id} className="bg-white rounded-xl border p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-2xl">
                  {m.type === 'SHARE_CAMPAIGN' ? '📢' : m.type === 'SHARE_POST' ? '📝' : m.type === 'BUY_GREEN_PRODUCT' ? '🛒' : m.type === 'WATER_FRIEND' ? '💧' : m.type === 'COMPLETE_TREE' ? '🌳' : '🎯'}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{m.name}</p>
                  <p className="text-sm text-stone-500">{m.description || 'Hoàn thành để nhận thưởng'}</p>
                  <p className="text-xs text-green-600 mt-1">+{m.reward} giọt</p>
                </div>
                <button
                  onClick={() => handleComplete(m.id)}
                  disabled={completing === m.id || done}
                  className="btn-primary text-sm whitespace-nowrap"
                >
                  {completing === m.id ? 'Đang...' : done ? 'Đã xong' : 'Nhận thưởng'}
                </button>
              </div>
            )
          })}
        </div>

        <p className="text-center text-sm text-stone-400 mt-8">
          Một số nhiệm vụ tự động hoàn thành khi bạn thực hiện hành động (chia sẻ, mua hàng...)
        </p>
      </main>
    </div>
  )
}
