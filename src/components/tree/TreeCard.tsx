'use client'
import Link from 'next/link'
import { TreeProgress } from './TreeProgress'
import { getRegionLabel } from '@/lib/utils'

export interface TreeCardData {
  id: string
  code: string
  name: string
  waterDrops: number
  stage: string
  species: { name: string; region: string }
  owner?: { name: string | null; userCode: string }
}

export function TreeCard({ tree, href }: { tree: TreeCardData; href?: string }) {
  const stageEmoji =
    tree.stage === 'SEED' ? '🌱' :
    tree.stage === 'SEEDLING' ? '🌿' :
    tree.stage === 'GROWING' ? '🌳' : '🌲'

  const content = (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 hover:shadow-md transition-shadow h-full">
      <div className="aspect-square bg-green-50 rounded-lg mb-3 flex items-center justify-center text-6xl">
        {stageEmoji}
      </div>
      <h3 className="font-semibold text-lg text-stone-800">{tree.name}</h3>
      <p className="text-sm text-stone-500">
        {tree.species.name} • {getRegionLabel(tree.species.region)}
      </p>
      <p className="text-xs text-stone-400 mt-1">Mã: {tree.code}</p>
      {tree.owner && (
        <p className="text-xs text-stone-400 mt-0.5">
          Chủ: {tree.owner.name || tree.owner.userCode}
        </p>
      )}
      <TreeProgress waterDrops={tree.waterDrops} stage={tree.stage} className="mt-3" />
    </div>
  )

  return href ? <Link href={href}>{content}</Link> : content
}
