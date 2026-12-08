import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { dailyCheckin } from '@/lib/water'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const updated = await dailyCheckin(userId)

    return NextResponse.json({
      success: true,
      message: 'Điểm danh thành công! +5 giọt nước',
      waterBalance: updated.waterBalance,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Không thể điểm danh' },
      { status: 400 }
    )
  }
}

export const dynamic = "force-dynamic"
