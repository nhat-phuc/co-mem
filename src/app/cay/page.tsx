'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { getStageLabel, getRegionLabel } from '@/lib/utils'
import { TreeImage } from '@/components/tree/TreeImage'

interface Tree {
  id: string
  code: string
  name: string
  waterDrops: number
  stage: string
  species: {
    name: string
    region: string
    imageSeed?: string
    imageSeedling?: string
    imageGrowing?: string
    imageCompleted?: string
  }
}

export default function MyTreesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [trees, setTrees] = useState<Tree[]>([])
  const [loading, setLoading] = useState(true)
  const [showPlant, setShowPlant] = useState(false)
  const [species, setSpecies] = useState<any[]>([])
  const [region, setRegion] = useState<'NORTH' | 'CENTRAL' | 'SOUTH'>('NORTH')
  const [plantForm, setPlantForm] = useState({ name: '', speciesId: '' })
  const [checkingIn, setCheckingIn] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dang-nhap')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchTrees()
    }
  }, [session])

  const fetchTrees = async () => {
    try {
      const res = await fetch('/api/trees?mine=true')
      const data = await res.json()
      setTrees(data.trees || [])
    } catch {
      toast.error('Không tải được danh sách cây')
    } finally {
      setLoading(false)
    }
  }

  const fetchSpecies = async (r: string) => {
    const res = await fetch(`/api/trees/species?region=${r}`)
    const data = await res.json()
    setSpecies(data.species || [])
    if (data.species?.length) {
      setPlantForm((f) => ({ ...f, speciesId: data.species[0].id }))
    }
  }

  useEffect(() => {
    if (showPlant) fetchSpecies(region)
  }, [showPlant, region])

  const handleCheckin = async () => {
    setCheckingIn(true)
    try {
      const res = await fetch('/api/checkin', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error)
      } else {
        toast.success(data.message)
        // refresh session water balance if needed
      }
    } catch {
      toast.error('Lỗi điểm danh')
    } finally {
      setCheckingIn(false)
    }
  }

  const handlePlant = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/trees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...plantForm, region }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error)
        return
      }
      toast.success('Trồng cây thành công!')
      setShowPlant(false)
      setPlantForm({ name: '', speciesId: '' })
      fetchTrees()
    } catch {
      toast.error('Không thể trồng cây')
    }
  }

  const getStageImage = (tree: Tree) => {
    const s = tree.species
    if (tree.stage === 'COMPLETED') return s.imageCompleted
    if (tree.stage === 'GROWING') return s.imageGrowing
    if (tree.stage === 'SEEDLING') return s.imageSeedling
    return s.imageSeed
  }

  const progressPercent = (drops: number) => {
    if (drops >= 300) return 100
    return Math.min(100, Math.round((drops / 300) * 100))
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-green-600">Đang tải...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Simple header */}
<main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-stone-800">Cây của tôi</h1>
          <button onClick={() => setShowPlant(true)} className="btn-primary">
            + Trồng cây mới
          </button>
        </div>

        {trees.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">🌱</div>
            <p className="text-stone-600 mb-4">Bạn chưa trồng cây nào</p>
            <button onClick={() => setShowPlant(true)} className="btn-primary">
              Trồng cây đầu tiên
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trees.map((tree) => (
              <div key={tree.id} className="card hover:shadow-md transition-shadow">
                <div className="aspect-square bg-green-50 rounded-lg mb-3">
                  <TreeImage stage={tree.stage} species={tree.species} className="w-full h-full" />
                </div>
                <h3 className="font-semibold text-lg">{tree.name}</h3>
                <p className="text-sm text-stone-500">
                  {tree.species.name} • {getRegionLabel(tree.species.region)}
                </p>
                <p className="text-xs text-stone-400 mt-1">Mã: {tree.code}</p>

                <div className="mt-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span>{getStageLabel(tree.stage)}</span>
                    <span className="font-medium text-green-700">{tree.waterDrops}/300 giọt</span>
                  </div>
                  <div className="tree-progress">
                    <div
                      className="tree-progress-bar"
                      style={{ width: `${progressPercent(tree.waterDrops)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Plant modal */}
      {showPlant && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Trồng cây mới</h2>
            <form onSubmit={handlePlant} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Chọn miền</label>
                <div className="flex gap-2">
                  {(['NORTH', 'CENTRAL', 'SOUTH'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRegion(r)}
                      className={`flex-1 py-2 rounded-lg text-sm border ${
                        region === r
                          ? 'bg-green-600 text-white border-green-600'
                          : 'border-stone-300 hover:border-green-400'
                      }`}
                    >
                      {getRegionLabel(r)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Loài cây</label>
                <select
                  className="input"
                  value={plantForm.speciesId}
                  onChange={(e) => setPlantForm({ ...plantForm, speciesId: e.target.value })}
                  required
                >
                  {species.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tên cây của bạn</label>
                <input
                  className="input"
                  value={plantForm.name}
                  onChange={(e) => setPlantForm({ ...plantForm, name: e.target.value })}
                  placeholder="Ví dụ: Cây hy vọng"
                  required
                  maxLength={50}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPlant(false)}
                  className="btn-secondary flex-1"
                >
                  Hủy
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Trồng cây
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
