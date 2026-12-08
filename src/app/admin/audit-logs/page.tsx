'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
export default function AdminAuditLogsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') {
      fetch('/api/admin/audit-logs').then((r) => r.json()).then((d) => setItems(d.logs || [])).finally(() => setLoading(false))
    }
  }, [status, session])
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-4">Nhật ký hoạt động Admin</h1>
        {items.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center text-stone-500">Chưa có log nào</div>
        ) : (
          <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-stone-50 text-left"><tr>
              <th className="px-3 py-2">Thời gian</th><th className="px-3 py-2">Admin</th>
              <th className="px-3 py-2">Hành động</th><th className="px-3 py-2">Đối tượng</th><th className="px-3 py-2">IP</th>
            </tr></thead>
            <tbody>{items.map((l) => (
              <tr key={l.id} className="border-t">
                <td className="px-3 py-2 text-xs">{new Date(l.createdAt).toLocaleString('vi-VN')}</td>
                <td className="px-3 py-2">{l.user?.name || l.user?.userCode}</td>
                <td className="px-3 py-2"><code className="text-xs bg-stone-100 px-1 rounded">{l.action}</code></td>
                <td className="px-3 py-2 text-xs">{l.entityType} {l.entityId ? '#' + l.entityId.slice(0, 8) : ''}</td>
                <td className="px-3 py-2 text-xs text-stone-400">{l.ip || '—'}</td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </main>
    </div>
  )
}
