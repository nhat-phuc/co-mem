'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function AdminSettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [settings, setSettings] = useState<any[]>([])
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/settings'); const d = await r.json()
    setSettings(d.settings || [])
    setValues(Object.fromEntries((d.settings || []).map((s: any) => [s.key, s.value])))
    setLoading(false)
  }
  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
    else if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
    else if (status === 'authenticated') load()
  }, [status, session])
  const save = async () => {
    setSaving(true)
    const updates = Object.entries(values).map(([key, value]) => ({ key, value }))
    const r = await fetch('/api/admin/settings', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates }),
    })
    setSaving(false)
    if (r.ok) toast.success('Đã lưu cài đặt')
    else toast.error('Lỗi lưu')
  }
  if (status === 'loading' || loading) return <div className="p-8">Đang tải...</div>
  const groups = Array.from(new Set(settings.map((s) => s.group)))
  return (
    <div className="min-h-screen bg-stone-100">
<main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Cài đặt hệ thống</h1>
          <button onClick={save} disabled={saving} className="btn-primary text-sm">{saving ? 'Đang lưu...' : 'Lưu tất cả'}</button>
        </div>
        {groups.map((g) => (
          <div key={g} className="bg-white rounded-xl border p-4 mb-4">
            <h2 className="font-semibold mb-3 capitalize">{g}</h2>
            <div className="space-y-3">
              {settings.filter((s) => s.group === g).map((s) => (
                <div key={s.key}>
                  <label className="block text-xs text-stone-500 mb-1">{s.label || s.key} <code className="text-stone-400">({s.key})</code></label>
                  <input className="w-full px-3 py-2 border rounded-lg text-sm" value={values[s.key] || ''} onChange={(e) => setValues({ ...values, [s.key]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </main>
    
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Tỷ lệ cộng nước (VNĐ / 1 giọt)</label>
        <input type="number" name="WATER_RATE" defaultValue={settings?.WATER_RATE || 10000} className="w-full px-3 py-2 border rounded" placeholder="VD: 10000" />
        <p className="text-xs text-gray-500 mt-1">Cứ số tiền này sẽ được cộng 1 giọt nước khi mua hàng.</p>
      </div>
      </div>
  )
}
