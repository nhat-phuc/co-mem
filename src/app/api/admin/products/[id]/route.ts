import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if ((session?.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const body = await req.json()
    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: body.name, slug: body.slug, description: body.description,
        price: body.price, comparePrice: body.comparePrice,
        stock: body.stock, images: body.images,
        isGreen: body.isGreen, isActive: body.isActive,
        categoryId: body.categoryId,
      },
    })
    return NextResponse.json({ success: true, product })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if ((session?.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    // Ẩn thay vì xóa nếu đã có order
    const orderCount = await prisma.orderItem.count({ where: { productId: params.id } })
    if (orderCount > 0) {
      await prisma.product.update({ where: { id: params.id }, data: { isActive: false } })
      return NextResponse.json({ success: true, message: 'Đã ẩn sản phẩm (đã có trong đơn)' })
    }
    await prisma.product.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
