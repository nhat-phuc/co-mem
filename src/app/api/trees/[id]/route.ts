import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/trees/[id]
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tree = await prisma.tree.findUnique({
      where: { id: params.id },
      include: {
        species: true,
        owner: { select: { id: true, name: true, userCode: true, avatar: true } },
        waterActions: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            sender: { select: { id: true, name: true, userCode: true, avatar: true } },
          },
        },
      },
    })
    if (!tree) return NextResponse.json({ error: 'Cây không tồn tại' }, { status: 404 })

    // Nếu cây không public, chỉ chủ cây hoặc admin xem được
    if (!tree.isPublic) {
      const session = await getServerSession(authOptions)
      const user = session?.user as any
      if (!user || (user.id !== tree.ownerId && user.role !== 'ADMIN')) {
        return NextResponse.json({ error: 'Không có quyền xem' }, { status: 403 })
      }
    }

    return NextResponse.json({ tree })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// PATCH /api/trees/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const tree = await prisma.tree.findUnique({ where: { id: params.id } })
    if (!tree) return NextResponse.json({ error: 'Cây không tồn tại' }, { status: 404 })
    if (tree.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
    }

    const body = await req.json()
    const { name, isPublic } = body

    const updated = await prisma.tree.update({
      where: { id: params.id },
      data: {
        name: typeof name === 'string' ? name.slice(0, 50) : undefined,
        isPublic: typeof isPublic === 'boolean' ? isPublic : undefined,
      },
      include: { species: true },
    })
    return NextResponse.json({ success: true, tree: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// DELETE /api/trees/[id] — chỉ xóa cây chưa hoàn thành
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const tree = await prisma.tree.findUnique({ where: { id: params.id } })
    if (!tree) return NextResponse.json({ error: 'Cây không tồn tại' }, { status: 404 })
    if (tree.ownerId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
    }
    if (tree.stage === 'COMPLETED') {
      return NextResponse.json({ error: 'Không thể xóa cây đã hoàn thành' }, { status: 400 })
    }

    await prisma.tree.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true, message: 'Đã xóa cây' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
