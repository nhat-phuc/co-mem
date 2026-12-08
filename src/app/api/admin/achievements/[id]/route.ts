import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const achievement = await prisma.achievement.update({ where: { id: params.id }, data: {
    code: b.code, name: b.name, description: b.description, icon: b.icon,
    condition: b.condition, rewardWater: b.rewardWater, isActive: b.isActive,
  }})
  return NextResponse.json({ success: true, achievement })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.achievement.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
