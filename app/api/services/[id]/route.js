// app/api/services/[id]/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { parsePositiveInt, sanitizeString, sanitizeStringArray } from '@/lib/validation'

const ALLOWED_ICONS = ['FaCode', 'FaCloud', 'FaPalette', 'FaShoppingCart', 'FaServer', 'FaTools', 'FaMobileAlt', 'FaDesktop', 'FaDatabase']

export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid service ID' }, { status: 400 })

  try {
    const body = await request.json()
    const data = {
      ...(body.title !== undefined && { title: sanitizeString(body.title, 120) }),
      ...(body.description !== undefined && { description: sanitizeString(body.description, 1000) }),
      ...(body.icon !== undefined && { icon: ALLOWED_ICONS.includes(body.icon) ? body.icon : 'FaCode' }),
      ...(body.points !== undefined && { points: sanitizeStringArray(body.points, 10, 120) }),
      ...(body.order !== undefined && {
        order: Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0,
      }),
    }

    const service = await prisma.service.update({ where: { id }, data })
    revalidatePath('/')
    return NextResponse.json(service)
  } catch {
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid service ID' }, { status: 400 })

  try {
    await prisma.service.delete({ where: { id } })
    revalidatePath('/')
    return NextResponse.json({ message: 'Deleted' })
  } catch {
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 })
  }
}
