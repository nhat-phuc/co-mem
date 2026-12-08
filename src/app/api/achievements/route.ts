import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET: danh sách thành tựu + user đã đạt
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any

    const [achievements, userAchievements] = await Promise.all([
      prisma.achievement.findMany({
        where: { isActive: true },
        orderBy: { rewardWater: 'desc' },
      }),
      user
        ? prisma.userAchievement.findMany({
            where: { userId: user.id },
            select: { achievementId: true, unlockedAt: true },
          })
        : Promise.resolve([]),
    ])

    const unlockedMap = new Map(userAchievements.map((u) => [u.achievementId, u.unlockedAt]))
    const result = achievements.map((a) => ({
      ...a,
      unlocked: unlockedMap.has(a.id),
      unlockedAt: unlockedMap.get(a.id) || null,
    }))

    return NextResponse.json({ achievements: result })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// POST: kiểm tra và mở khóa thành tựu (gọi từ client sau hành động)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Lấy số liệu hiện tại của user
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        _count: { select: { trees: true, orders: true } },
        trees: { where: { stage: 'COMPLETED' }, select: { id: true } },
      },
    })
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const allAchievements = await prisma.achievement.findMany({ where: { isActive: true } })
    const unlockedIds = new Set(
      (await prisma.userAchievement.findMany({ where: { userId: user.id } })).map(
        (u) => u.achievementId
      )
    )

    const newlyUnlocked: string[] = []
    for (const a of allAchievements) {
      if (unlockedIds.has(a.id)) continue
      const cond = a.condition as any
      let matched = false
      if (cond?.type === 'totalWatered' && dbUser.totalWatered >= cond.value) matched = true
      if (cond?.type === 'completedTrees' && dbUser.trees.length >= cond.value) matched = true
      if (cond?.type === 'orders' && dbUser._count.orders >= cond.value) matched = true
      if (cond?.type === 'trees' && dbUser._count.trees >= cond.value) matched = true

      if (matched) {
        await prisma.$transaction(async (tx) => {
          await tx.userAchievement.create({
            data: { userId: user.id, achievementId: a.id },
          })
          if (a.rewardWater > 0) {
            await tx.user.update({
              where: { id: user.id },
              data: { waterBalance: { increment: a.rewardWater } },
            })
            const updated = await tx.user.findUnique({ where: { id: user.id } })
            await tx.waterTransaction.create({
              data: {
                userId: user.id,
                amount: a.rewardWater,
                type: 'ADMIN_ADJUST',
                description: `Thưởng thành tựu: ${a.name}`,
                balanceAfter: updated?.waterBalance || 0,
              },
            })
          }
        })
        newlyUnlocked.push(a.name)
      }
    }

    return NextResponse.json({ success: true, newlyUnlocked })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
