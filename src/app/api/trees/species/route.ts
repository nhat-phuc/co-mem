import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const region = searchParams.get('region') as 'NORTH' | 'CENTRAL' | 'SOUTH' | null

    const where: any = { isActive: true }
    if (region) where.region = region

    const species = await prisma.treeSpecies.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ species })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 })
  }
}

export const dynamic = "force-dynamic"
