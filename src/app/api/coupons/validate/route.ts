import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { code, orderTotal } = await req.json()
    if (!code) return NextResponse.json({ error: 'Nhập mã' }, { status: 400 })
    const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } })
    if (!coupon || !coupon.isActive) return NextResponse.json({ error: 'Mã không tồn tại' }, { status: 400 })
    if (coupon.startAt && new Date() < coupon.startAt) return NextResponse.json({ error: 'Mã chưa có hiệu lực' }, { status: 400 })
    if (coupon.endAt && new Date() > coupon.endAt) return NextResponse.json({ error: 'Mã đã hết hạn' }, { status: 400 })
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return NextResponse.json({ error: 'Mã đã hết lượt' }, { status: 400 })
    if (orderTotal < coupon.minOrder) return NextResponse.json({ error: `Đơn tối thiểu ${coupon.minOrder.toLocaleString('vi-VN')}đ` }, { status: 400 })

    let discount = coupon.type === 'PERCENT' ? Math.floor(orderTotal * coupon.value / 100) : coupon.value
    if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount
    if (discount > orderTotal) discount = orderTotal

    return NextResponse.json({ success: true, coupon: { code: coupon.code, discount, type: coupon.type, value: coupon.value } })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
