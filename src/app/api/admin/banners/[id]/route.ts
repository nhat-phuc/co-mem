import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const banner = await prisma.banner.update({ where: { id: params.id }, data: {
    title: b.title, image: b.image, link: b.link, sortOrder: b.sortOrder, isActive: b.isActive,
  }})
  return NextResponse.json({ success: true, banner })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.banner.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
