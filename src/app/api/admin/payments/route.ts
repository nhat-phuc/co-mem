import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const where: any = {}
  if (status && status !== 'ALL') where.status = status
  const payments = await prisma.payment.findMany({
    where, orderBy: { createdAt: 'desc' }, take: 100,
    include: { order: { select: { code: true, totalAmount: true, userId: true } } },
  })
  return NextResponse.json({ payments })
}
