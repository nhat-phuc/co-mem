import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getTreeStage } from '@/lib/utils'
export const dynamic = 'force-dynamic'
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const data: any = {}
  if (typeof b.waterDrops === 'number') {
    data.waterDrops = b.waterDrops
    data.stage = getTreeStage(b.waterDrops)
    if (b.waterDrops >= 300) data.completedAt = new Date()
  }
  if (typeof b.isPublic === 'boolean') data.isPublic = b.isPublic
  if (b.name) data.name = b.name
  const tree = await prisma.tree.update({ where: { id: params.id }, data })
  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: (s?.user as any).id,
      action: 'admin.tree.update',
      entityType: 'Tree',
      entityId: params.id,
      newValue: b,
    },
  })
  return NextResponse.json({ success: true, tree })
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.tree.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
