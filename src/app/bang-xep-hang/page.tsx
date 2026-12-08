'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function RankingPage() {
  const [data, setData] = useState<{ byWatered: any[]; byCompleted: any[] } | null>(null)
  const [tab, setTab] = useState<'watered' | 'completed'>('watered')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/ranking')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  const list = tab === 'watered' ? data?.byWatered || [] : data?.byCompleted || []

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Bảng xếp hạng</h1>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('watered')}
            className={`px-4 py-2 rounded-lg text-sm ${
              tab === 'watered' ? 'bg-green-600 text-white' : 'bg-white border'
            }`}
          >
            Tổng giọt đã tưới
          </button>
          <button
            onClick={() => setTab('completed')}
            className={`px-4 py-2 rounded-lg text-sm ${
              tab === 'completed' ? 'bg-green-600 text-white' : 'bg-white border'
            }`}
          >
            Số cây hoàn thành
          </button>
        </div>

        {loading ? (
          <p className="text-center text-stone-500">Đang tải...</p>
        ) : list.length === 0 ? (
          <div className="card text-center py-12">Chưa có dữ liệu</div>
        ) : (
          <div className="space-y-2">
            {list.map((user: any, index: number) => (
              <div
                key={user.id || index}
                className="card flex items-center gap-4 py-3"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0
                      ? 'bg-yellow-400 text-yellow-900'
                      : index === 1
                      ? 'bg-stone-300 text-stone-700'
                      : index === 2
                      ? 'bg-amber-600 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {index + 1}
                </div>
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  {(user.name || user.userCode)?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.name || user.userCode}</p>
                  <p className="text-xs text-stone-400">{user.userCode}</p>
                </div>
                <div className="text-right">
                  {tab === 'watered' ? (
                    <>
                      <p className="font-semibold text-green-700">{user.totalWatered}</p>
                      <p className="text-xs text-stone-400">giọt đã tưới</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-green-700">{user.completedCount}</p>
                      <p className="text-xs text-stone-400">cây hoàn thành</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
