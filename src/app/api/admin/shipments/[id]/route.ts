import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const shipment = await prisma.shipment.update({ where: { id: params.id }, data: {
    trackingCode: b.trackingCode, carrier: b.carrier, status: b.status,
    shippedAt: b.status === 'IN_TRANSIT' ? new Date() : undefined,
    deliveredAt: b.status === 'DELIVERED' ? new Date() : undefined,
  }})
  return NextResponse.json({ success: true, shipment })
}
