import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)
    const skip = (page - 1) * limit

    const [posts, publicTrees, totalPosts, totalTrees] = await Promise.all([
      prisma.post.findMany({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          author: { select: { id: true, name: true, userCode: true, avatar: true } },
        },
      }),
      prisma.tree.findMany({
        where: { isPublic: true, stage: { not: 'SEED' } },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
        include: {
          species: { select: { name: true, region: true } },
          owner: { select: { id: true, name: true, userCode: true, avatar: true } },
        },
      }),
      prisma.post.count({ where: { isActive: true } }),
      prisma.tree.count({ where: { isPublic: true, stage: { not: 'SEED' } } }),
    ])

    const feed = [
      ...posts.map((p) => ({ type: 'post' as const, createdAt: p.createdAt, data: p })),
      ...publicTrees.map((t) => ({ type: 'tree' as const, createdAt: t.updatedAt, data: t })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return NextResponse.json({
      feed,
      pagination: { page, limit, totalPosts, totalTrees, hasMore: feed.length === limit },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
