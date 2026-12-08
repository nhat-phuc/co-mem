import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [users, trees, orders, transactions, products, completedTrees] = await Promise.all([
      prisma.user.count(),
      prisma.tree.count(),
      prisma.order.count(),
      prisma.waterTransaction.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.tree.count({ where: { stage: 'COMPLETED' } }),
    ])

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, userCode: true } } },
    })

    return NextResponse.json({
      stats: { users, trees, orders, transactions, products, completedTrees },
      recentOrders,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export const dynamic = "force-dynamic"
