import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { searchParams } = new URL(req.url)
  const q = (searchParams.get('q') || '').trim()
  const stage = searchParams.get('stage')
  const where: any = {}
  if (stage && stage !== 'ALL') where.stage = stage
  if (q) where.OR = [{ code: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }]
  const trees = await prisma.tree.findMany({
    where, orderBy: { updatedAt: 'desc' }, take: 100,
    include: {
      owner: { select: { name: true, userCode: true, email: true } },
      species: { select: { name: true, region: true } },
    },
  })
  return NextResponse.json({ trees })
}
