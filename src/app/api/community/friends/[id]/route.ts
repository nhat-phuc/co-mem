import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// PATCH: chấp nhận hoặc từ chối
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { action } = body // 'accept' | 'reject'

    const friendship = await prisma.friendship.findUnique({ where: { id: params.id } })
    if (!friendship) return NextResponse.json({ error: 'Không tìm thấy' }, { status: 404 })
    if (friendship.receiverId !== user.id) {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
    }
    if (friendship.status !== 'PENDING') {
      return NextResponse.json({ error: 'Lời mời đã được xử lý' }, { status: 400 })
    }

    const newStatus = action === 'accept' ? 'ACCEPTED' : 'REJECTED'
    const updated = await prisma.friendship.update({
      where: { id: params.id },
      data: { status: newStatus },
    })

    if (newStatus === 'ACCEPTED') {
      await prisma.notification.create({
        data: {
          userId: friendship.senderId,
          title: 'Lời mời kết bạn được chấp nhận',
          content: `${user.name || user.userCode} đã chấp nhận lời mời kết bạn của bạn`,
          type: 'friend_accepted',
        },
      })
    }

    return NextResponse.json({ success: true, friendship: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// DELETE: xóa bạn hoặc hủy lời mời
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const friendship = await prisma.friendship.findUnique({ where: { id: params.id } })
    if (!friendship) return NextResponse.json({ error: 'Không tìm thấy' }, { status: 404 })
    if (friendship.senderId !== user.id && friendship.receiverId !== user.id) {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
    }

    await prisma.friendship.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true, message: 'Đã xóa' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
