import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateOrderCode } from '@/lib/utils'
import { rewardGreenPurchase } from '@/lib/water'
import { z } from 'zod'

const createSchema = z.object({
  shippingName: z.string().min(2),
  shippingPhone: z.string().min(9, "Yeu cau 9 so").max(15),
  shippingAddress: z.string().min(10),
  note: z.string().max(500).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
    }
    const userId = (session.user as any).id
    const isAdmin = (session.user as any).role === 'ADMIN'
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    const where: any = isAdmin ? {} : { userId }
    if (status) where.status = status

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: { include: { product: { select: { name: true, images: true, isGreen: true } } } },
        user: isAdmin ? { select: { id: true, name: true, email: true, userCode: true } } : false,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
    }
    const userId = (session.user as any).id
    const body = await req.json()
    const data = createSchema.parse(body)

    // Lấy giỏ hàng
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Giỏ hàng trống' }, { status: 400 })
    }

    // Kiểm tra tồn kho
    for (const item of cartItems) {
      if (!item.product.isActive) {
        return NextResponse.json(
          { error: `Sản phẩm ${item.product.name} không còn kinh doanh` },
          { status: 400 }
        )
      }
      if (item.quantity > item.product.stock) {
        return NextResponse.json(
          { error: `Sản phẩm ${item.product.name} không đủ tồn kho` },
          { status: 400 }
        )
      }
    }

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )

    // Áp dụng coupon
    const couponCode = (data as any).couponCode
    let discountAmount = 0
    let couponId: string | null = null
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } })
      if (coupon && coupon.isActive) {
        const now = new Date()
        const valid = (!coupon.startAt || now >= coupon.startAt) && (!coupon.endAt || now <= coupon.endAt)
        const underLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit
        const meetMin = subtotal >= coupon.minOrder
        if (valid && underLimit && meetMin) {
          discountAmount = coupon.type === 'PERCENT' ? Math.floor(subtotal * coupon.value / 100) : coupon.value
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) discountAmount = coupon.maxDiscount
          if (discountAmount > subtotal) discountAmount = subtotal
          couponId = coupon.id
        }
      }
    }

    const discountedTotal = subtotal - discountAmount
    const shippingFee = discountedTotal >= 300000 ? 0 : 30000
    const finalTotal = discountedTotal + shippingFee
    const paymentMethod = (data as any).paymentMethod || 'COD'


    let code = generateOrderCode()
    while (await prisma.order.findUnique({ where: { code } })) {
      code = generateOrderCode()
    }

    const order = await prisma.$transaction(async (tx) => {
      // Tạo đơn
      const createdOrder = await tx.order.create({
        data: {
          code,
          userId,
          status: paymentMethod === 'COD' ? 'PENDING_CONFIRMATION' : 'PENDING_PAYMENT',
          totalAmount: finalTotal,
          discountAmount,
          shippingFee,
          shippingName: data.shippingName,
          shippingPhone: data.shippingPhone,
          shippingAddress: data.shippingAddress,
          note: data.note,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: { items: true },
      })

      // Trừ tồn kho + tăng soldCount
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        })
      }

      // Tạo Payment
      await tx.payment.create({
        data: {
          orderId: createdOrder.id,
          method: paymentMethod,
          status: 'PENDING',
          amount: finalTotal,
        },
      })

      // Tạo Shipment
      await tx.shipment.create({
        data: { orderId: createdOrder.id, status: 'PENDING' },
      })

      // Ghi coupon usage
      if (couponId) {
        await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } })
        await tx.couponUsage.create({
          data: { userId, couponId, orderId: createdOrder.id, discount: discountAmount },
        })
      }

      // Xóa giỏ hàng
      await tx.cartItem.deleteMany({ where: { userId } })

      // Log
      await tx.activityLog.create({
        data: {
          userId,
          action: 'CREATE_ORDER',
          detail: `Tạo đơn ${code} - ${finalTotal}đ`
        },
      })

      return createdOrder
    })

    return NextResponse.json({
      success: true,
      message: paymentMethod === 'COD' ? 'Đặt hàng thành công! Thanh toán khi nhận hàng.' : 'Đặt hàng thành công! Vui lòng thanh toán.',
      order: { id: order.id, code: order.code, totalAmount: order.totalAmount },
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Không thể đặt hàng' }, { status: 500 })
  }
}

// Admin cập nhật trạng thái đơn
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
    }

    const body = await req.json()
    const { orderId, status } = body
    const allowed = ['PENDING_PAYMENT', 'PAID', 'PENDING_CONFIRMATION', 'PREPARING', 'SHIPPING', 'DELIVERED', 'CANCELLED', 'REFUNDING', 'REFUNDED']
    if (!orderId || !allowed.includes(status)) {
      return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return NextResponse.json({ error: 'Đơn không tồn tại' }, { status: 404 })
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        paidAt: status === 'PENDING_CONFIRMATION' && !order.paidAt ? new Date() : undefined,
        cancelledAt: ['CANCELLED', 'REFUNDED'].includes(status) ? new Date() : undefined,
      },
    })

    // Thưởng giọt khi DELIVERED (hoặc CONFIRMED tùy business - ở đây dùng DELIVERED)
    if (status === 'DELIVERED' && !order.waterRewarded) {
      try {
        await rewardGreenPurchase(orderId)
      } catch (e) {
        console.error('Reward water error:', e)
      }
    }

    // Nếu hủy/hoàn và đã trừ stock thì hoàn stock (đơn giản)
    if (['CANCELLED', 'REFUNDED'].includes(status) && !['CANCELLED', 'REFUNDED'].includes(order.status)) {
      const items = await prisma.orderItem.findMany({ where: { orderId } })
      for (const item of items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            soldCount: { decrement: item.quantity },
          },
        })
      }
    }

    return NextResponse.json({ success: true, order: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Lỗi cập nhật đơn' }, { status: 500 })
  }
}

export const dynamic = "force-dynamic"
