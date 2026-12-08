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
    const { isActive, role, waterAdjust, adjustReason } = body

    // Nếu điều chỉnh ví, dùng transaction để ghi lịch sử
    if (typeof waterAdjust === 'number' && waterAdjust !== 0) {
      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.user.findUnique({ where: { id: params.id } })
        if (!u) throw new Error('User not found')
        const newBalance = u.waterBalance + waterAdjust
        if (newBalance < 0) throw new Error('Số dư không đủ để trừ')
        const updated = await tx.user.update({
          where: { id: params.id },
          data: { waterBalance: newBalance },
        })
        await tx.waterTransaction.create({
          data: {
            userId: params.id,
            amount: waterAdjust,
            type: 'ADMIN_ADJUST',
            description: adjustReason || 'Admin điều chỉnh',
            balanceAfter: newBalance,
          },
        })
        return updated
      })
      return NextResponse.json({ success: true, user: updated })
    }

    const user = await prisma.user.update({
      where: { id: params.id },
      data: {
        isActive: typeof isActive === 'boolean' ? isActive : undefined,
        role: role === 'ADMIN' || role === 'USER' ? role : undefined,
      },
    })

    return NextResponse.json({ success: true, user })
  } catch (error: any) {
    console.error(error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if ((session?.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if ((session?.user as any)?.id === params.id) {
      return NextResponse.json({ error: 'Không thể tự xóa mình' }, { status: 400 })
    }
    await prisma.user.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
