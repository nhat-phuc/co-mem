'use client'

interface Props {
  stage: string
  species: {
    imageSeed?: string | null
    imageSeedling?: string | null
    imageGrowing?: string | null
    imageCompleted?: string | null
  }
  className?: string
}

export function TreeImage({ stage, species, className = '' }: Props) {
  const src =
    stage === 'COMPLETED' ? species.imageCompleted :
    stage === 'GROWING' ? species.imageGrowing :
    stage === 'SEEDLING' ? species.imageSeedling :
    species.imageSeed

  const emoji = stage === 'SEED' ? '🌱' : stage === 'SEEDLING' ? '🌿' : stage === 'GROWING' ? '🌳' : '🌲'

  return (
    <div className={'flex items-center justify-center ' + className}>
      {src ? (
        <img src={src} alt={stage} className="w-full h-full object-contain" />
      ) : (
        <span className="text-6xl">{emoji}</span>
      )}
    </div>
  )
}
