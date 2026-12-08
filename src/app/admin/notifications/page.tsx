'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
export default function AdminNotificationsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ title: '', content: '', type: 'admin_broadcast', target: 'all', userId: '', roleName: 'USER' })
  const [users, setUsers] = useState<any[]>([])
  const [sending, setSending] = useState(false)

  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/notifications')
    const d = await r.json()
    setItems(d.notifications || [])
    setLoading(false)
  }
  useEffect(() => {
    load()
    fetch('/api/admin/users').then(r => r.json()).then(d => setUsers(d.users || [])).catch(() => {})
  }, [])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const r = await fetch('/api/admin/notifications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const d = await r.json()
      if (!r.ok) { toast.error(d.error); return }
      toast.success(`Đã gửi ${d.count} thông báo`)
      setForm({ ...form, title: '', content: '' })
      load()
    } catch { toast.error('Lỗi') }
    finally { setSending(false) }
  }

  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Gửi thông báo</h1>
      <form onSubmit={send} className="bg-white rounded-xl border p-5 mb-6 space-y-3">
        <input className="w-full px-3 py-2 border rounded-lg" placeholder="Tiêu đề *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="w-full px-3 py-2 border rounded-lg" rows={3} placeholder="Nội dung *" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-stone-500 mb-1">Đối tượng nhận</label>
            <select className="w-full px-3 py-2 border rounded-lg text-sm" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}>
              <option value="all">Tất cả thành viên</option>
              <option value="user">1 thành viên cụ thể</option>
              <option value="role">Theo vai trò</option>
            </select>
          </div>
          {form.target === 'user' && (
            <div>
              <label className="block text-xs text-stone-500 mb-1">Chọn user</label>
              <select className="w-full px-3 py-2 border rounded-lg text-sm" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
                <option value="">-- Chọn --</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name || u.userCode} ({u.email})</option>)}
              </select>
            </div>
          )}
          {form.target === 'role' && (
            <div>
              <label className="block text-xs text-stone-500 mb-1">Vai trò</label>
              <select className="w-full px-3 py-2 border rounded-lg text-sm" value={form.roleName} onChange={(e) => setForm({ ...form, roleName: e.target.value })}>
                {['SUPER_ADMIN','ADMIN','PRODUCT_MANAGER','CONTENT_MANAGER','COMMUNITY_MANAGER','SUPPORT_STAFF'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          )}
        </div>
        <button type="submit" disabled={sending} className="btn-primary">{sending ? 'Đang gửi...' : 'Gửi thông báo'}</button>
      </form>

      <h2 className="font-semibold mb-3">Lịch sử thông báo ({items.length})</h2>
      {loading ? <p>Đang tải...</p> : (
        <div className="bg-white rounded-xl border divide-y">
          {items.slice(0, 20).map((n) => (
            <div key={n.id} className="p-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-stone-500">{n.content}</p>
                  <p className="text-xs text-stone-400 mt-1">→ {n.user?.name || n.user?.userCode} • {new Date(n.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <span className={'text-xs ' + (n.isRead ? 'text-stone-400' : 'text-green-600')}>{n.isRead ? 'Đã đọc' : 'Chưa đọc'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
