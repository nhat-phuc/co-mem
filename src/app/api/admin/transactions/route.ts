import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200)
  const type = searchParams.get('type')
  const where: any = {}
  if (type && type !== 'ALL') where.type = type
  const [transactions, total] = await Promise.all([
    prisma.waterTransaction.findMany({
      where, orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit, take: limit,
      include: { user: { select: { name: true, userCode: true, email: true } } },
    }),
    prisma.waterTransaction.count({ where }),
  ])
  return NextResponse.json({ transactions, total, page, limit })
}
