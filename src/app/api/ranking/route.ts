import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Top theo tổng đã tưới
    const byWatered = await prisma.user.findMany({
      where: { isActive: true, role: 'USER' },
      select: {
        id: true,
        name: true,
        userCode: true,
        avatar: true,
        totalWatered: true,
        waterBalance: true,
        _count: { select: { trees: true } },
      },
      orderBy: { totalWatered: 'desc' },
      take: 20,
    })

    // Top theo số cây hoàn thành
    const completedTrees = await prisma.tree.groupBy({
      by: ['ownerId'],
      where: { stage: 'COMPLETED' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 20,
    })

    const ownerIds = completedTrees.map((t) => t.ownerId)
    const owners = await prisma.user.findMany({
      where: { id: { in: ownerIds } },
      select: { id: true, name: true, userCode: true, avatar: true },
    })
    const ownerMap = Object.fromEntries(owners.map((o) => [o.id, o]))

    const byCompleted = completedTrees.map((t) => ({
      ...ownerMap[t.ownerId],
      completedCount: t._count.id,
    }))

    return NextResponse.json({
      byWatered,
      byCompleted,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 })
  }
}

export const dynamic = "force-dynamic"
