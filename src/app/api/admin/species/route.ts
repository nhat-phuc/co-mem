import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const species = await prisma.treeSpecies.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ species })
}
export async function POST(req: NextRequest) {
  const s = await getServerSession(authOptions)
  if ((s?.user as any)?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const b = await req.json()
  const sp = await prisma.treeSpecies.create({ data: {
    name: b.name, scientific: b.scientific || null, description: b.description || null,
    region: b.region, imageSeed: b.imageSeed || null, imageSeedling: b.imageSeedling || null,
    imageGrowing: b.imageGrowing || null, imageCompleted: b.imageCompleted || null,
    isActive: b.isActive ?? true,
  }})
  return NextResponse.json({ success: true, species: sp })
}
