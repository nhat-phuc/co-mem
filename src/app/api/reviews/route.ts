import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const schema = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  content: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const productId = searchParams.get('productId')
  const where: any = { isApproved: true }
  if (productId) where.productId = productId
  const reviews = await prisma.review.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { user: { select: { name: true, userCode: true, avatar: true } } },
  })
  return NextResponse.json({ reviews })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const data = schema.parse(body)

    // Chỉ cho review nếu đã mua hàng (đơn DELIVERED)
    const bought = await prisma.orderItem.findFirst({
      where: {
        productId: data.productId,
        order: { userId: user.id, status: 'DELIVERED' },
      },
    })
    if (!bought) return NextResponse.json({ error: 'Bạn cần mua sản phẩm này trước khi đánh giá' }, { status: 400 })

    const review = await prisma.review.create({
      data: { ...data, userId: user.id },
    })
    return NextResponse.json({ success: true, review })
  } catch (error: any) {
    if (error.name === 'ZodError') return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
