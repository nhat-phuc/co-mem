import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const requestSchema = z.object({
  receiverId: z.string().min(1),
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [friends, incoming, outgoing] = await Promise.all([
      prisma.friendship.findMany({
        where: {
          status: 'ACCEPTED',
          OR: [{ senderId: user.id }, { receiverId: user.id }],
        },
        include: {
          sender: { select: { id: true, name: true, userCode: true, avatar: true } },
          receiver: { select: { id: true, name: true, userCode: true, avatar: true } },
        },
      }),
      prisma.friendship.findMany({
        where: { receiverId: user.id, status: 'PENDING' },
        include: {
          sender: { select: { id: true, name: true, userCode: true, avatar: true } },
        },
      }),
      prisma.friendship.findMany({
        where: { senderId: user.id, status: 'PENDING' },
        include: {
          receiver: { select: { id: true, name: true, userCode: true, avatar: true } },
        },
      }),
    ])

    return NextResponse.json({ friends, incoming, outgoing })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { receiverId } = requestSchema.parse(body)

    if (receiverId === user.id) {
      return NextResponse.json({ error: 'Không thể kết bạn với chính mình' }, { status: 400 })
    }

    const target = await prisma.user.findUnique({ where: { id: receiverId } })
    if (!target || !target.isActive) {
      return NextResponse.json({ error: 'Người dùng không tồn tại' }, { status: 404 })
    }

    // Kiểm tra đã có quan hệ chưa (cả 2 chiều)
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: user.id, receiverId },
          { senderId: receiverId, receiverId: user.id },
        ],
      },
    })

    if (existing) {
      if (existing.status === 'ACCEPTED') {
        return NextResponse.json({ error: 'Đã là bạn bè' }, { status: 400 })
      }
      if (existing.status === 'PENDING') {
        return NextResponse.json({ error: 'Đã có lời mời đang chờ' }, { status: 400 })
      }
      // REJECTED/BLOCKED → cho phép gửi lại bằng cách xóa cũ
      await prisma.friendship.delete({ where: { id: existing.id } })
    }

    const friendship = await prisma.friendship.create({
      data: {
        senderId: user.id,
        receiverId,
        status: 'PENDING',
      },
    })

    // Tạo thông báo
    await prisma.notification.create({
      data: {
        userId: receiverId,
        title: 'Lời mời kết bạn',
        content: `${user.name || user.userCode} đã gửi lời mời kết bạn`,
        type: 'friend_request',
        metadata: { friendshipId: friendship.id, senderId: user.id },
      },
    })

    return NextResponse.json({ success: true, friendship })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
