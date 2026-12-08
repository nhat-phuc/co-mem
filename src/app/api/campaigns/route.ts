import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const now = new Date()
    const campaigns = await prisma.campaign.findMany({
      where: {
        isActive: true,
        OR: [
          { endAt: null },
          { endAt: { gt: now } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })
    return NextResponse.json({ campaigns })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
