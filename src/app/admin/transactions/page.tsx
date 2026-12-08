'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
const TYPES = ['ALL','REGISTER_BONUS','DAILY_CHECKIN','SHARE_CAMPAIGN','SHARE_POST','GREEN_PURCHASE','WATER_OTHER','RECEIVE_WATER','ADMIN_ADJUST','REFUND']
export default function AdminTransactionsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [type, setType] = useState('ALL')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
  }, [status, session])
  useEffect(() => {
    if ((session?.user as any)?.role === 'ADMIN') {
      setLoading(true)
      fetch(`/api/admin/transactions?type=${type}`)
        .then((r) => r.json())
        .then((d) => setItems(d.transactions || []))
        .finally(() => setLoading(false))
    }
  }, [session, type])
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-3">Lịch sử giao dịch giọt nước</h1>
        <div className="flex gap-2 mb-3 flex-wrap">
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)}
              className={`text-xs px-2 py-1 rounded border ${type === t ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300'}`}>
              {t === 'ALL' ? 'Tất cả' : t.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Thời gian</th><th className="px-3 py-2">User</th>
            <th className="px-3 py-2">Loại</th><th className="px-3 py-2">Số giọt</th>
            <th className="px-3 py-2">Số dư sau</th><th className="px-3 py-2">Mô tả</th>
          </tr></thead>
          <tbody>{items.map((t) => (
            <tr key={t.id} className="border-t">
              <td className="px-3 py-2 text-xs">{new Date(t.createdAt).toLocaleString('vi-VN')}</td>
              <td className="px-3 py-2">{t.user.name || t.user.userCode}</td>
              <td className="px-3 py-2 text-xs">{t.type}</td>
              <td className={`px-3 py-2 font-medium ${t.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {t.amount > 0 ? '+' : ''}{t.amount}
              </td>
              <td className="px-3 py-2">{t.balanceAfter}</td>
              <td className="px-3 py-2 text-xs text-stone-500">{t.description || '—'}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </main>
    </div>
  )
}
