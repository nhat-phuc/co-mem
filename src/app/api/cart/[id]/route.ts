import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const item = await prisma.cartItem.findUnique({ where: { id: params.id }, include: { product: true } })
    if (!item || item.userId !== userId) return NextResponse.json({ error: 'Không tìm thấy' }, { status: 404 })

    const body = await req.json()
    const quantity = parseInt(body.quantity)
    if (isNaN(quantity) || quantity < 1) return NextResponse.json({ error: 'Số lượng không hợp lệ' }, { status: 400 })
    if (quantity > item.product.stock) return NextResponse.json({ error: `Chỉ còn ${item.product.stock} sản phẩm` }, { status: 400 })

    const updated = await prisma.cartItem.update({ where: { id: params.id }, data: { quantity } })
    return NextResponse.json({ success: true, item: updated })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const item = await prisma.cartItem.findUnique({ where: { id: params.id } })
    if (!item || item.userId !== userId) return NextResponse.json({ error: 'Không tìm thấy' }, { status: 404 })

    await prisma.cartItem.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
