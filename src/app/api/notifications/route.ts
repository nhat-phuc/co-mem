import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const s = await getServerSession(authOptions)
  const user = s?.user as any
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100)
  const where: any = { userId: user.id }
  if (searchParams.get('unread') === '1') where.isRead = false
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, take: limit }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ])
  return NextResponse.json({ notifications, unreadCount })
}
export async function PATCH() {
  const s = await getServerSession(authOptions)
  const user = s?.user as any
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } })
  return NextResponse.json({ success: true })
}
