import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const coupon = await prisma.coupon.update({ where: { id: params.id }, data: {
    code: b.code?.toUpperCase(), description: b.description, type: b.type, value: b.value,
    minOrder: b.minOrder, maxDiscount: b.maxDiscount, usageLimit: b.usageLimit,
    startAt: b.startAt ? new Date(b.startAt) : null, endAt: b.endAt ? new Date(b.endAt) : null,
    isActive: b.isActive,
  }})
  return NextResponse.json({ success: true, coupon })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.coupon.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
