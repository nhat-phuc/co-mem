import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateTreeCode } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    const { searchParams } = new URL(req.url)
    const mine = searchParams.get('mine') === 'true'
    const isPublic = searchParams.get('public') === 'true'
    const limit = Math.min(parseInt(searchParams.get('limit') || '30'), 50)

    const where: any = {}
    if (mine) {
      if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      where.ownerId = userId
    } else if (isPublic) {
      where.isPublic = true
    }

    const trees = await prisma.tree.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        species: true,
        owner: { select: { id: true, name: true, userCode: true, avatar: true } },
      },
    })
    return NextResponse.json({ trees })
  } catch (error) {
    console.error('GET trees error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { name, speciesId } = body
    if (!name || !speciesId) {
      return NextResponse.json({ error: 'Thiếu tên cây hoặc loài cây' }, { status: 400 })
    }

    const species = await prisma.treeSpecies.findUnique({ where: { id: speciesId } })
    if (!species) {
      const first = await prisma.treeSpecies.findFirst({ where: { isActive: true } })
      if (!first) return NextResponse.json({ error: 'Không có loài cây nào' }, { status: 400 })
      const code = generateTreeCode()
      const tree = await prisma.tree.create({
        data: { code, name: String(name).slice(0, 50), ownerId: userId, speciesId: first.id, stage: 'SEED', isPublic: true },
        include: { species: true },
      })
      return NextResponse.json({ success: true, tree })
    }

    let code = generateTreeCode()
    while (await prisma.tree.findUnique({ where: { code } })) code = generateTreeCode()

    const tree = await prisma.tree.create({
      data: { code, name: String(name).slice(0, 50), ownerId: userId, speciesId, stage: 'SEED', isPublic: true },
      include: { species: true },
    })
    return NextResponse.json({ success: true, tree })
  } catch (error: any) {
    console.error('POST trees error:', error.message, error.code)
    return NextResponse.json({ error: error.message || 'Không thể trồng cây' }, { status: 500 })
  }
}
