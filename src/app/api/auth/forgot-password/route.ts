import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { randomBytes } from 'crypto'
import { prisma } from '@/lib/prisma'
import { sendResetPasswordEmail } from '@/lib/mail'
export const dynamic = 'force-dynamic'
const schema = z.object({ email: z.string().email('Email không hợp lệ') })
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = schema.parse(body)
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (!user || !user.isActive) return NextResponse.json({ success: true, message: 'Nếu email tồn tại, bạn sẽ nhận được link.' })
    const token = randomBytes(32).toString('hex')
    const expiry = new Date(Date.now() + 30 * 60 * 1000)
    await prisma.user.update({ where: { id: user.id }, data: { resetToken: token, resetTokenExpiry: expiry } })
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const resetUrl = `${appUrl}/dat-lai-mat-khau?token=${token}`
    await sendResetPasswordEmail(user.email, resetUrl)
    return NextResponse.json({
      success: true, message: 'Nếu email tồn tại, bạn sẽ nhận được link.',
      ...(process.env.NODE_ENV !== 'production' ? { devResetUrl: resetUrl } : {}),
    })
  } catch (error: any) {
    if (error.name === 'ZodError') return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Có lỗi xảy ra' }, { status: 500 })
  }
}
