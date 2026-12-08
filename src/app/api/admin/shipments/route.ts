import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const shipments = await prisma.shipment.findMany({
    orderBy: { createdAt: 'desc' }, take: 100,
    include: { order: { select: { code: true, shippingName: true, shippingPhone: true, shippingAddress: true } } },
  })
  return NextResponse.json({ shipments })
}
