import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { waterOtherTree } from '@/lib/water'
import { z } from 'zod'

const waterSchema = z.object({
  treeId: z.string().min(1),
  amount: z.number().int().positive().max(100),
  message: z.string().max(200).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
    }

    const body = await req.json()
    const data = waterSchema.parse(body)
    const senderId = (session.user as any).id

    // Chỉ cho phép các mức cố định hoặc tùy chọn hợp lý
    const allowed = [1, 3, 5, 10]
    if (!allowed.includes(data.amount) && (data.amount < 1 || data.amount > 50)) {
      return NextResponse.json(
        { error: 'Số giọt không hợp lệ (cho phép 1, 3, 5, 10 hoặc 1-50)' },
        { status: 400 }
      )
    }

    const result = await waterOtherTree(
      senderId,
      data.treeId,
      data.amount,
      data.message
    )

    const { success, ...rest } = result
    return NextResponse.json({
      success: true,
      message: `Đã tưới ${data.amount} giọt thành công!`,
      ...rest,
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: error.message || 'Không thể tưới nước' },
      { status: 400 }
    )
  }
}

export const dynamic = "force-dynamic"
