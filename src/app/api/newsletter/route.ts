import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const schema = z.object({ email: z.string().email('Email không hợp lệ') })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = schema.parse(body)

    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) {
      if (existing.isActive) return NextResponse.json({ success: true, message: 'Email đã đăng ký trước đó' })
      await prisma.newsletterSubscriber.update({ where: { id: existing.id }, data: { isActive: true } })
      return NextResponse.json({ success: true, message: 'Đã đăng ký lại thành công' })
    }

    await prisma.newsletterSubscriber.create({ data: { email: email.toLowerCase() } })
    return NextResponse.json({ success: true, message: 'Đăng ký nhận tin thành công!' })
  } catch (error: any) {
    if (error.name === 'ZodError') return NextResponse.json({ error: error.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
