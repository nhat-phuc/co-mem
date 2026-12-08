import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { rewardGreenPurchase } from '@/lib/water'

export const dynamic = 'force-dynamic'

const VALID = ['PENDING_PAYMENT','PAID','PENDING_CONFIRMATION','PREPARING','SHIPPING','DELIVERED','CANCELLED','REFUNDING','REFUNDED']

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if ((session?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    const body = await req.json()
    const { status } = body
    if (!VALID.includes(status)) return NextResponse.json({ error: 'Trạng thái không hợp lệ' }, { status: 400 })

    const data: any = { status }
    if (status === 'PAID') data.paidAt = new Date()
    if (status === 'PENDING_CONFIRMATION') data.confirmedAt = new Date()
    if (status === 'SHIPPING') data.shippedAt = new Date()
    if (status === 'DELIVERED') data.deliveredAt = new Date()
    if (status === 'CANCELLED') data.cancelledAt = new Date()
    if (status === 'REFUNDED') data.refundedAt = new Date()

    const order = await prisma.order.update({ where: { id: params.id }, data })

    // Nếu PAID → cập nhật Payment
    if (status === 'PAID') {
      await prisma.payment.updateMany({ where: { orderId: params.id }, data: { status: 'SUCCESS', paidAt: new Date() } })
    }
    // Nếu SHIPPING → cập nhật Shipment
    if (status === 'SHIPPING') {
      await prisma.shipment.updateMany({ where: { orderId: params.id }, data: { status: 'IN_TRANSIT', shippedAt: new Date() } })
    }
    // Nếu DELIVERED → thưởng giọt xanh
    if (status === 'DELIVERED') {
      await prisma.shipment.updateMany({ where: { orderId: params.id }, data: { status: 'DELIVERED', deliveredAt: new Date() } })
      try { await rewardGreenPurchase(params.id) } catch (e: any) { console.log('Reward skip:', e.message) }
    }

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
