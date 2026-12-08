import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const mission = await prisma.mission.findUnique({ where: { id: params.id } })
    if (!mission || !mission.isActive) return NextResponse.json({ error: 'Nhiệm vụ không tồn tại' }, { status: 404 })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.missionProgress.findUnique({
      where: { userId_missionId: { userId: user.id, missionId: mission.id } },
    })

    if (mission.isDaily && existing?.lastDoAt && existing.lastDoAt >= today) {
      return NextResponse.json({ error: 'Bạn đã hoàn thành nhiệm vụ này hôm nay' }, { status: 400 })
    }
    if (mission.maxTotal && existing && existing.count >= mission.maxTotal) {
      return NextResponse.json({ error: 'Đã đạt giới hạn nhiệm vụ' }, { status: 400 })
    }

    const reward = mission.reward

    await prisma.$transaction(async (tx) => {
      // Cập nhật progress
      if (existing) {
        await tx.missionProgress.update({
          where: { id: existing.id },
          data: { count: { increment: 1 }, lastDoAt: new Date(), completedAt: new Date() },
        })
      } else {
        await tx.missionProgress.create({
          data: { userId: user.id, missionId: mission.id, count: 1, lastDoAt: new Date(), completedAt: new Date() },
        })
      }
      // Cộng giọt
      if (reward > 0) {
        const u = await tx.user.update({
          where: { id: user.id },
          data: { waterBalance: { increment: reward } },
        })
        await tx.waterTransaction.create({
          data: {
            userId: user.id,
            amount: reward,
            type: 'MISSION_REWARD',
            description: `Hoàn thành nhiệm vụ: ${mission.name}`,
            balanceAfter: u.waterBalance,
            metadata: { missionId: mission.id },
          },
        })
      }
    })

    const finalUser = await prisma.user.findUnique({ where: { id: user.id } }); return NextResponse.json({ success: true, message: `Hoàn thành! Nhận ${reward} giọt`, reward, newBalance: finalUser?.waterBalance })
  } catch (error: any) {
    console.error(error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
