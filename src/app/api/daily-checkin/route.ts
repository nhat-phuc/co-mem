import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.dailyCheckin.findUnique({
      where: { userId_date: { userId: user.id, date: today } },
    })
    if (existing) return NextResponse.json({ error: 'Bạn đã điểm danh hôm nay' }, { status: 400 })

    const result = await prisma.$transaction(async (tx) => {
      await tx.dailyCheckin.create({ data: { userId: user.id, date: today, reward: 5 } })
      const u = await tx.user.update({
        where: { id: user.id },
        data: { waterBalance: { increment: 5 }, lastCheckin: new Date() },
      })
      await tx.waterTransaction.create({
        data: {
          userId: user.id,
          amount: 5,
          type: 'DAILY_CHECKIN',
          description: 'Điểm danh hàng ngày',
          balanceAfter: u.waterBalance,
        },
      })
      return u
    })

    return NextResponse.json({ success: true, message: 'Điểm danh thành công! +5 giọt', waterBalance: result.waterBalance })
  } catch (error: any) {
    console.error(error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
