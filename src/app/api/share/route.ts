import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { adjustWater } from '@/lib/water'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const schema = z.object({
  type: z.enum(['campaign', 'post']),
  id: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { type, id } = schema.parse(body)

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const key = type === 'campaign' ? 'campaignId' : 'postId'
    const existing = await prisma.waterTransaction.findFirst({
      where: {
        userId: user.id,
        type: type === 'campaign' ? 'SHARE_CAMPAIGN' : 'SHARE_POST',
        createdAt: { gte: today },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Bạn đã chia sẻ nội dung này hôm nay rồi' },
        { status: 400 }
      )
    }

    if (type === 'campaign') {
      const c = await prisma.campaign.findUnique({ where: { id } })
      if (!c || !c.isActive) return NextResponse.json({ error: 'Chiến dịch không tồn tại' }, { status: 404 })
    } else {
      const p = await prisma.post.findUnique({ where: { id } })
      if (!p || !p.isActive) return NextResponse.json({ error: 'Bài viết không tồn tại' }, { status: 404 })
    }

    const reward = 15
    const updated = await adjustWater(
      user.id,
      reward,
      type === 'campaign' ? 'SHARE_CAMPAIGN' : 'SHARE_POST',
      'Chia sẻ ' + (type === 'campaign' ? 'chiến dịch' : 'bài viết'),
      type === 'campaign' ? { campaignId: id } : { postId: id }
    )

    return NextResponse.json({
      success: true,
      message: 'Chia sẻ thành công! Bạn nhận ' + reward + ' giọt nước.',
      waterBalance: updated.waterBalance,
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
