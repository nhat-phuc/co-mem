import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ coupons })
}
export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const coupon = await prisma.coupon.create({ data: {
    code: b.code.toUpperCase(), description: b.description || null,
    type: b.type, value: b.value, minOrder: b.minOrder || 0,
    maxDiscount: b.maxDiscount || null, usageLimit: b.usageLimit || null,
    startAt: b.startAt ? new Date(b.startAt) : null, endAt: b.endAt ? new Date(b.endAt) : null,
    isActive: b.isActive ?? true,
  }})
  return NextResponse.json({ success: true, coupon })
}
