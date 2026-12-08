'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
const STAGES = ['ALL','SEED','SEEDLING','GROWING','COMPLETED']
const LABEL: Record<string,string> = { ALL:'Tất cả', SEED:'Gieo hạt', SEEDLING:'Cây con', GROWING:'Trưởng thành', COMPLETED:'Hoàn thành' }
export default function AdminMemberTreesPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [stage, setStage] = useState('ALL')
  const [edit, setEdit] = useState<any>(null)

  const load = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (stage !== 'ALL') params.set('stage', stage)
    const r = await fetch('/api/admin/member-trees?' + params.toString())
    const d = await r.json()
    setItems(d.trees || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [stage])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await fetch(`/api/admin/member-trees/${edit.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ waterDrops: edit.waterDrops, name: edit.name, isPublic: edit.isPublic }),
    })
    if (r.ok) { toast.success('Đã cập nhật'); setEdit(null); load() }
    else toast.error('Lỗi')
  }

  const del = async (id: string) => {
    if (!confirm('Xóa cây này?')) return
    const r = await fetch(`/api/admin/member-trees/${id}`, { method: 'DELETE' })
    if (r.ok) { toast.success('Đã xóa'); load() }
  }

  return (
    <main className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Cây của thành viên</h1>
        <div className="flex gap-2">
          <input className="px-3 py-1.5 border rounded-lg text-sm" placeholder="Tìm mã/tên cây..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
          <button onClick={load} className="btn-primary text-sm">Tìm</button>
        </div>
      </div>
      <div className="flex gap-2 mb-3 flex-wrap">
        {STAGES.map((s) => (
          <button key={s} onClick={() => setStage(s)} className={'text-xs px-3 py-1 rounded-full border ' + (stage === s ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300')}>{LABEL[s]}</button>
        ))}
      </div>
      {loading ? <p>Đang tải...</p> : (
        <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr>
            <th className="px-3 py-2">Mã</th><th className="px-3 py-2">Tên</th>
            <th className="px-3 py-2">Chủ</th><th className="px-3 py-2">Loài</th>
            <th className="px-3 py-2">Giọt</th><th className="px-3 py-2">Giai đoạn</th><th></th>
          </tr></thead>
          <tbody>{items.map((t) => (
            <tr key={t.id} className="border-t">
              <td className="px-3 py-2 text-xs font-mono">{t.code}</td>
              <td className="px-3 py-2">{t.name}</td>
              <td className="px-3 py-2 text-xs">{t.owner?.name || t.owner?.userCode}</td>
              <td className="px-3 py-2 text-xs">{t.species?.name}</td>
              <td className="px-3 py-2">{t.waterDrops}/300</td>
              <td className="px-3 py-2 text-xs">{LABEL[t.stage]}</td>
              <td className="px-3 py-2 text-right space-x-2">
                <button onClick={() => setEdit(t)} className="text-green-600 text-xs">Sửa</button>
                <button onClick={() => del(t.id)} className="text-red-600 text-xs">Xóa</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {edit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={save} className="bg-white rounded-xl max-w-md w-full p-6 space-y-2">
            <h2 className="font-bold mb-2">Điều chỉnh cây: {edit.code}</h2>
            <input className="w-full px-3 py-2 border rounded" placeholder="Tên cây" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            <input type="number" className="w-full px-3 py-2 border rounded" placeholder="Số giọt (0-300)" value={edit.waterDrops} onChange={(e) => setEdit({ ...edit, waterDrops: parseInt(e.target.value) || 0 })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isPublic} onChange={(e) => setEdit({ ...edit, isPublic: e.target.checked })} /> Công khai</label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEdit(null)} className="btn-secondary flex-1">Hủy</button>
              <button type="submit" className="btn-primary flex-1">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
