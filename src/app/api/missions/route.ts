import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  const user = session?.user as any

  const missions = await prisma.mission.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  if (!user) return NextResponse.json({ missions: missions.map((m) => ({ ...m, progress: null })) })

  const progressList = await prisma.missionProgress.findMany({
    where: { userId: user.id },
  })

  const progressMap = Object.fromEntries(progressList.map((p) => [p.missionId, p]))

  const result = missions.map((m) => ({
    ...m,
    progress: progressMap[m.id] || null,
  }))

  return NextResponse.json({ missions: result })
}
