import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const sp = await prisma.treeSpecies.update({ where: { id: params.id }, data: {
    name: b.name, scientific: b.scientific, description: b.description, region: b.region,
    imageSeed: b.imageSeed, imageSeedling: b.imageSeedling,
    imageGrowing: b.imageGrowing, imageCompleted: b.imageCompleted, isActive: b.isActive,
  }})
  return NextResponse.json({ success: true, species: sp })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const count = await prisma.tree.count({ where: { speciesId: params.id } })
  if (count > 0) return NextResponse.json({ error: 'Không thể xóa — đang có cây sử dụng' }, { status: 400 })
  await prisma.treeSpecies.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
