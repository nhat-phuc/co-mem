'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

export default function AdminUsersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [editUser, setEditUser] = useState<any>(null)
  const [adjust, setAdjust] = useState('')
  const [reason, setReason] = useState('')

  const load = async () => {
    setLoading(true)
    const res = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`)
    const d = await res.json()
    setUsers(d.users || [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])

  const handleToggleActive = async (u: any) => {
    if (!confirm(`${u.isActive ? 'Khóa' : 'Mở khóa'} tài khoản ${u.email}?`)) return
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !u.isActive }),
    })
    const d = await res.json()
    if (!res.ok) { toast.error(d.error); return }
    toast.success('Đã cập nhật')
    load()
  }

  const handleAdjust = async () => {
    const amount = parseInt(adjust)
    if (!amount) { toast.error('Số giọt không hợp lệ'); return }
    const res = await fetch(`/api/admin/users/${editUser.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ waterAdjust: amount, adjustReason: reason || 'Admin điều chỉnh' }),
    })
    const d = await res.json()
    if (!res.ok) { toast.error(d.error); return }
    toast.success('Đã điều chỉnh ví')
    setEditUser(null); setAdjust(''); setReason('')
    load()
  }

  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Quản lý người dùng</h1>
          <div className="flex gap-2">
            <input className="px-3 py-1.5 border rounded-lg text-sm"
              placeholder="Tìm email / tên / mã..." value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()} />
            <button onClick={load} className="btn-primary text-sm">Tìm</button>
          </div>
        </div>
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left">
              <tr>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Mã</th>
                <th className="px-3 py-2">Ví</th>
                <th className="px-3 py-2">Cây</th>
                <th className="px-3 py-2">Đơn</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Trạng thái</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="px-3 py-2">{u.email}</td>
                  <td className="px-3 py-2 text-xs">{u.userCode}</td>
                  <td className="px-3 py-2">{u.waterBalance} 💧</td>
                  <td className="px-3 py-2">{u._count.trees}</td>
                  <td className="px-3 py-2">{u._count.orders}</td>
                  <td className="px-3 py-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-stone-100'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.isActive ? 'Hoạt động' : 'Khóa'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right space-x-2">
                    <button onClick={() => setEditUser(u)} className="text-green-600 hover:underline text-xs">Ví</button>
                    <button onClick={() => handleToggleActive(u)} className="text-stone-600 hover:underline text-xs">
                      {u.isActive ? 'Khóa' : 'Mở'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {editUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h2 className="font-bold mb-3">Điều chỉnh ví: {editUser.email}</h2>
            <p className="text-sm mb-2">Số dư hiện tại: <b>{editUser.waterBalance} 💧</b></p>
            <input type="number" className="w-full px-3 py-2 border rounded-lg mb-2"
              placeholder="Số giọt (+ cộng / - trừ)" value={adjust}
              onChange={(e) => setAdjust(e.target.value)} />
            <input className="w-full px-3 py-2 border rounded-lg mb-3"
              placeholder="Lý do" value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={() => setEditUser(null)} className="btn-secondary flex-1">Hủy</button>
              <button onClick={handleAdjust} className="btn-primary flex-1">Áp dụng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
