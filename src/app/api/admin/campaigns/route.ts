import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ campaigns })
}
export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const campaign = await prisma.campaign.create({ data: {
    title: b.title, slug: b.slug, content: b.content || null,
    image: b.image || null, startAt: b.startAt ? new Date(b.startAt) : null,
    endAt: b.endAt ? new Date(b.endAt) : null, isActive: !!b.isActive,
    shareReward: b.shareReward ?? 15,
  }})
  return NextResponse.json({ success: true, campaign })
}
