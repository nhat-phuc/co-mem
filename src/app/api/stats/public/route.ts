import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [users, trees, completedTrees, totalWatered] = await Promise.all([
      prisma.user.count({ where: { isActive: true } }),
      prisma.tree.count(),
      prisma.tree.count({ where: { stage: 'COMPLETED' } }),
      prisma.user.aggregate({ _sum: { totalWatered: true } }),
    ])
    return NextResponse.json({
      users,
      trees,
      completedTrees,
      totalWatered: totalWatered._sum.totalWatered || 0,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
