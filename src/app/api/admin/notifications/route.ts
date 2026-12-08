import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' }, take: 100,
    include: { user: { select: { name: true, userCode: true, email: true } } },
  })
  return NextResponse.json({ notifications })
}
export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const { title, content, type, target, userId } = b
  if (!title || !content) return NextResponse.json({ error: 'Thiếu tiêu đề/nội dung' }, { status: 400 })

  let users: string[] = []
  if (target === 'all') {
    const all = await prisma.user.findMany({ where: { isActive: true }, select: { id: true } })
    users = all.map((u) => u.id)
  } else if (target === 'user') {
    if (!userId) return NextResponse.json({ error: 'Chọn user' }, { status: 400 })
    users = [userId]
  } else if (target === 'role') {
    const roleName = b.roleName
    const role = await prisma.role.findUnique({ where: { name: roleName }, include: { users: { select: { id: true } } } })
    if (role) users = role.users.map((u) => u.id)
  }

  await prisma.notification.createMany({
    data: users.map((uid) => ({ userId: uid, title, content, type: type || 'admin_broadcast' })),
  })

  return NextResponse.json({ success: true, count: users.length })
}
