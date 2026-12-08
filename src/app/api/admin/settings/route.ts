import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const settings = await prisma.systemSetting.findMany({ orderBy: { group: 'asc' } })
  return NextResponse.json({ settings })
}
export async function PATCH(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { updates } = await req.json() // [{ key, value }]
  await prisma.$transaction(
    updates.map((u: any) =>
      prisma.systemSetting.upsert({
        where: { key: u.key },
        update: { value: String(u.value) },
        create: { key: u.key, value: String(u.value), type: 'string', group: 'general' },
      })
    )
  )
  return NextResponse.json({ success: true })
}
