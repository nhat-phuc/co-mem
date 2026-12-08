import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET: lấy giỏ hàng
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    })
    const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    return NextResponse.json({ items, total })
  } catch (error) {
    console.error('GET cart error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// POST: thêm vào giỏ
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    if (!userId) return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })

    const body = await req.json()
    const { productId, quantity = 1 } = body
    if (!productId) return NextResponse.json({ error: 'Thiếu productId' }, { status: 400 })

    // Kiểm tra product tồn tại
    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product || !product.isActive) {
      return NextResponse.json({ error: 'Sản phẩm không tồn tại hoặc đã ngừng bán' }, { status: 404 })
    }
    if (product.stock < quantity) {
      return NextResponse.json({ error: `Chỉ còn ${product.stock} sản phẩm` }, { status: 400 })
    }

    // Kiểm tra đã có trong giỏ chưa
    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    })

    let item
    if (existing) {
      const newQty = existing.quantity + quantity
      if (newQty > product.stock) {
        return NextResponse.json({ error: `Chỉ còn ${product.stock} sản phẩm` }, { status: 400 })
      }
      item = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQty },
        include: { product: true },
      })
    } else {
      item = await prisma.cartItem.create({
        data: { userId, productId, quantity },
        include: { product: true },
      })
    }

    return NextResponse.json({ success: true, item, message: 'Đã thêm vào giỏ' })
  } catch (error: any) {
    console.error('POST cart error:', error.message)
    return NextResponse.json({ error: error.message || 'Không thể thêm vào giỏ' }, { status: 500 })
  }
}
