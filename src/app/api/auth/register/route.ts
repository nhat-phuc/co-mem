import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateUserCode } from '@/lib/utils'
import { adjustWater } from '@/lib/water'

const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  name: z.string().min(2, 'Tên tối thiểu 2 ký tự').optional(),
  phone: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = registerSchema.parse(body)

    const existing = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Email đã được sử dụng' },
        { status: 400 }
      )
    }

    const passwordHash = await bcrypt.hash(data.password, 12)
    let userCode = generateUserCode()
    // đảm bảo unique
    while (await prisma.user.findUnique({ where: { userCode } })) {
      userCode = generateUserCode()
    }

    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        name: data.name || null,
        phone: data.phone || null,
        userCode,
        waterBalance: 0,
      },
    })

    // Thưởng 10 giọt đăng ký
    await adjustWater(
      user.id,
      10,
      'REGISTER_BONUS',
      'Thưởng đăng ký tài khoản'
    )

    return NextResponse.json({
      success: true,
      message: 'Đăng ký thành công. Bạn nhận được 10 giọt nước!',
      user: {
        id: user.id,
        email: user.email,
        userCode: user.userCode,
        name: user.name,
      },
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: error.errors[0]?.message || 'Dữ liệu không hợp lệ' },
        { status: 400 }
      )
    }
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Có lỗi xảy ra, vui lòng thử lại' },
      { status: 500 }
    )
  }
}

export const dynamic = "force-dynamic"
