import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { orders } = await req.json() // [{ id, sortOrder }]
  await prisma.$transaction(
    orders.map((o: any) =>
      prisma.homepageSection.update({ where: { id: o.id }, data: { sortOrder: o.sortOrder } })
    )
  )
  return NextResponse.json({ success: true })
}
