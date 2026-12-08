import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const campaign = await prisma.campaign.update({ where: { id: params.id }, data: {
    title: b.title, slug: b.slug, content: b.content, image: b.image,
    startAt: b.startAt ? new Date(b.startAt) : undefined,
    endAt: b.endAt ? new Date(b.endAt) : undefined,
    isActive: b.isActive, shareReward: b.shareReward,
  }})
  return NextResponse.json({ success: true, campaign })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.campaign.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
