import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  const user = s?.user as any
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const n = await prisma.notification.findUnique({ where: { id: params.id } })
  if (!n || n.userId !== user.id) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await prisma.notification.update({ where: { id: params.id }, data: { isRead: true } })
  return NextResponse.json({ success: true })
}
