'use client'
import { getStageLabel } from '@/lib/utils'

export function TreeProgress({
  waterDrops,
  stage,
  showLabel = true,
  className = '',
}: {
  waterDrops: number
  stage: string
  showLabel?: boolean
  className?: string
}) {
  const percent = waterDrops >= 300 ? 100 : Math.min(100, Math.round((waterDrops / 300) * 100))
  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between text-sm mb-1">
          <span>{getStageLabel(stage)}</span>
          <span className="font-medium text-green-700">{waterDrops}/300 giọt</span>
        </div>
      )}
      <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
