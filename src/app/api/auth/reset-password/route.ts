import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
const schema = z.object({ token: z.string().min(10), password: z.string().min(6) })
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { token, password } = schema.parse(body)
    const user = await prisma.user.findFirst({ where: { resetToken: token, resetTokenExpiry: { gt: new Date() } } })
    if (!user) return NextResponse.json({ error: 'Token không hợp lệ hoặc đã hết hạn' }, { status: 400 })
    const passwordHash = await bcrypt.hash(password, 12)
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash, resetToken: null, resetTokenExpiry: null } })
    return NextResponse.json({ success: true, message: 'Đặt lại mật khẩu thành công' })
  } catch (error: any) {
    if (error.name === 'ZodError') return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Có lỗi xảy ra' }, { status: 500 })
  }
}
