'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { TreeProgress } from '@/components/tree/TreeProgress'
import { getRegionLabel, getStageLabel } from '@/lib/utils'
import { TreeImage } from '@/components/tree/TreeImage'

interface Detail {
  id: string
  code: string
  name: string
  waterDrops: number
  stage: string
  isPublic: boolean
  ownerId: string
  species: {
    name: string
    region: string
    description?: string
    imageSeed?: string | null
    imageSeedling?: string | null
    imageGrowing?: string | null
    imageCompleted?: string | null
  }
  owner: { id: string; name: string | null; userCode: string; avatar: string | null }
  waterActions: Array<{
    id: string
    amount: number
    message: string | null
    createdAt: string
    sender: { name: string | null; userCode: string; avatar: string | null }
  }>
}

export default function TreeDetailPage({ params }: { params: { id: string } }) {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [tree, setTree] = useState<Detail | null>(null)
  const [loading, setLoading] = useState(true)
  const [showWater, setShowWater] = useState(false)
  const [amount, setAmount] = useState(5)
  const [message, setMessage] = useState('')
  const [watering, setWatering] = useState(false)

  const fetchTree = async () => {
    try {
      const res = await fetch(`/api/trees/${params.id}`)
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Không tải được cây')
        router.push('/cay')
        return
      }
      setTree(data.tree)
    } catch {
      toast.error('Lỗi kết nối')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTree() }, [params.id])

  const handleWater = async () => {
    if (!tree) return
    setWatering(true)
    try {
      const res = await fetch('/api/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ treeId: tree.id, amount, message: message || undefined }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success(data.message || 'Tưới thành công!')
      setShowWater(false)
      setMessage('')
      await fetchTree()
      await update({})
    } catch { toast.error('Lỗi tưới nước') }
    finally { setWatering(false) }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  }
  if (!tree) return null

  const isOwner = (session?.user as any)?.id === tree.ownerId
  const canWater = session && !isOwner && tree.stage !== 'COMPLETED'
  const stageEmoji =
    tree.stage === 'SEED' ? '🌱' :
    tree.stage === 'SEEDLING' ? '🌿' :
    tree.stage === 'GROWING' ? '🌳' : '🌲'

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 aspect-video">
            <TreeImage stage={tree.stage} species={tree.species} className="w-full h-full" />
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h1 className="text-2xl font-bold text-stone-800">{tree.name}</h1>
                <p className="text-sm text-stone-500 mt-1">
                  {tree.species.name} • {getRegionLabel(tree.species.region)}
                </p>
                <p className="text-xs text-stone-400 mt-1">Mã: {tree.code}</p>
              </div>
              {!tree.isPublic && (
                <span className="text-xs bg-stone-200 text-stone-600 px-2 py-1 rounded-full">
                  Riêng tư
                </span>
              )}
            </div>

            {tree.species.description && (
              <p className="text-sm text-stone-600 mb-4">{tree.species.description}</p>
            )}

            <TreeProgress waterDrops={tree.waterDrops} stage={tree.stage} className="mb-6" />

            <div className="flex gap-3 flex-wrap">
              {canWater && (
                <button onClick={() => setShowWater(true)} className="btn-primary">
                  💧 Tưới nước cho cây này
                </button>
              )}
              {isOwner && (
                <Link href="/cay" className="btn-secondary">
                  Về cây của tôi
                </Link>
              )}
              {!session && (
                <Link href="/dang-nhap" className="btn-primary">
                  Đăng nhập để tưới
                </Link>
              )}
            </div>

            <div className="mt-4 text-sm text-stone-500">
              Chủ cây: <b>{tree.owner.name || tree.owner.userCode}</b>
            </div>
          </div>
        </div>

        {/* Lịch sử tưới */}
        <div className="bg-white rounded-xl border shadow-sm p-6 mt-6">
          <h2 className="font-semibold text-lg mb-4">Lịch sử tưới nước</h2>
          {tree.waterActions.length === 0 ? (
            <p className="text-sm text-stone-500">Chưa có ai tưới cho cây này</p>
          ) : (
            <div className="space-y-3">
              {tree.waterActions.map((a) => (
                <div key={a.id} className="flex items-start gap-3 text-sm border-b pb-3 last:border-0">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    {(a.sender.name || a.sender.userCode)[0]}
                  </div>
                  <div className="flex-1">
                    <p>
                      <b>{a.sender.name || a.sender.userCode}</b> đã tưới{' '}
                      <span className="text-green-700 font-medium">{a.amount} giọt</span>
                    </p>
                    {a.message && <p className="text-stone-500 italic">"{a.message}"</p>}
                    <p className="text-xs text-stone-400 mt-0.5">
                      {new Date(a.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showWater && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h2 className="text-lg font-bold mb-3">Tưới nước cho {tree.name}</h2>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-2">Số giọt</label>
              <div className="flex gap-2 mb-2">
                {[1, 3, 5, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAmount(n)}
                    className={`flex-1 py-2 rounded-lg border text-sm ${
                      amount === n ? 'bg-green-600 text-white border-green-600' : 'border-stone-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <input
                type="number" min={1} max={50}
                className="w-full px-3 py-2 border rounded-lg"
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value) || 1)}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Lời nhắn</label>
              <input
                className="w-full px-3 py-2 border rounded-lg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Chúc cây lớn nhanh!"
                maxLength={200}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowWater(false)} className="btn-secondary flex-1">Hủy</button>
              <button onClick={handleWater} disabled={watering} className="btn-primary flex-1">
                {watering ? 'Đang tưới...' : `Tưới ${amount} giọt`}
              </button>
            </div>
          </div>
        </div>
      )}
    
      {/* KHỐI HIỂN THỊ ẢNH CÁC GIAI ĐOẠN PHÁT TRIỂN */}
      <div className="mt-8 bg-white rounded-2xl p-6 border shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Các giai đoạn phát triển</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tree.species.imageSeed && (
            <div className="text-center">
              <img src={tree.species.imageSeed} alt="Hạt giống" className="w-full h-32 object-cover rounded-lg border mb-2" />
              <p className="text-sm font-medium text-gray-600">Hạt giống</p>
            </div>
          )}
          {tree.species.imageSeedling && (
            <div className="text-center">
              <img src={tree.species.imageSeedling} alt="Cây mầm" className="w-full h-32 object-cover rounded-lg border mb-2" />
              <p className="text-sm font-medium text-gray-600">Cây mầm</p>
            </div>
          )}
          {tree.species.imageGrowing && (
            <div className="text-center">
              <img src={tree.species.imageGrowing} alt="Đang lớn" className="w-full h-32 object-cover rounded-lg border mb-2" />
              <p className="text-sm font-medium text-gray-600">Đang lớn</p>
            </div>
          )}
          {tree.species.imageCompleted && (
            <div className="text-center">
              <img src={tree.species.imageCompleted} alt="Trưởng thành" className="w-full h-32 object-cover rounded-lg border mb-2" />
              <p className="text-sm font-medium text-gray-600">Trưởng thành</p>
            </div>
          )}
        </div>
      </div>
</div>
  )
}
