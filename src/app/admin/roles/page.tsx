'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
export default function AdminRolesPage() {
  const [roles, setRoles] = useState<any[]>([])
  const [permissions, setPermissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any>(null)
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/admin/roles')
    const d = await r.json()
    setRoles(d.roles || [])
    setPermissions(d.permissions || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const selectRole = (role: any) => {
    setSelected(role)
    setChecked(new Set(role.permissions.map((p: any) => p.permissionId)))
  }

  const toggle = (pid: string) => {
    const next = new Set(checked)
    if (next.has(pid)) next.delete(pid); else next.add(pid)
    setChecked(next)
  }

  const toggleModule = (module: string, allChecked: boolean) => {
    const next = new Set(checked)
    const ids = permissions.filter(p => p.module === module).map(p => p.id)
    if (allChecked) ids.forEach(id => next.delete(id)); else ids.forEach(id => next.add(id))
    setChecked(next)
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    const r = await fetch(`/api/admin/roles/${selected.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissionIds: Array.from(checked) }),
    })
    setSaving(false)
    if (r.ok) { toast.success('Đã lưu phân quyền'); load(); setSelected(null) }
    else toast.error('Lỗi')
  }

  if (loading) return <div className="p-8">Đang tải...</div>

  const modules = Array.from(new Set(permissions.map(p => p.module)))

  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Phân quyền</h1>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <h2 className="font-semibold mb-3">Vai trò ({roles.length})</h2>
          <div className="space-y-1">
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => selectRole(r)}
                className={'w-full text-left px-3 py-2 rounded-lg text-sm ' + (selected?.id === r.id ? 'bg-green-600 text-white' : 'hover:bg-stone-50')}
              >
                <p className="font-medium">{r.label}</p>
                <p className={'text-xs ' + (selected?.id === r.id ? 'text-green-100' : 'text-stone-400')}>{r._count?.users || 0} user • {r.permissions.length} quyền</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border p-4">
          {!selected ? (
            <p className="text-stone-500 text-center py-12">Chọn vai trò bên trái để xem quyền</p>
          ) : (
            <>
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-semibold">{selected.label} ({checked.size} quyền)</h2>
                <button onClick={save} disabled={saving} className="btn-primary text-sm">{saving ? 'Đang lưu...' : 'Lưu'}</button>
              </div>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {modules.map((m) => {
                  const modPerms = permissions.filter(p => p.module === m)
                  const allChecked = modPerms.every(p => checked.has(p.id))
                  return (
                    <div key={m} className="border rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" checked={allChecked} onChange={() => toggleModule(m, allChecked)} />
                        <p className="font-medium text-sm capitalize">{m}</p>
                        <span className="text-xs text-stone-400">({modPerms.filter(p => checked.has(p.id)).length}/{modPerms.length})</span>
                      </div>
                      <div className="flex flex-wrap gap-2 ml-6">
                        {modPerms.map((p) => (
                          <label key={p.id} className={'flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer border ' + (checked.has(p.id) ? 'bg-green-50 border-green-300' : 'bg-white')}>
                            <input type="checkbox" checked={checked.has(p.id)} onChange={() => toggle(p.id)} />
                            {p.action}
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
