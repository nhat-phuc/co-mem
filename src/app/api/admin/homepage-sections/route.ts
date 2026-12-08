import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const sections = await prisma.homepageSection.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json({ sections })
}

export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const section = await prisma.homepageSection.create({ data: body })
  return NextResponse.json({ success: true, section })
}
