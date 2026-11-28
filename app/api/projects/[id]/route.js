// app/api/projects/[id]/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { parsePositiveInt, sanitizeString, sanitizeStringArray, sanitizeUrl } from '@/lib/validation'

export async function GET(request, { params }) {
  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 })

  try {
    const project = await prisma.project.findUnique({ where: { id } })
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(project)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 })
  }
}

export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 })

  try {
    const body = await request.json()
    const data = {
      ...(body.title !== undefined && { title: sanitizeString(body.title, 150) }),
      ...(body.description !== undefined && { description: sanitizeString(body.description, 2000) }),
      ...(body.image !== undefined && { image: sanitizeUrl(body.image) }),
      ...(body.tags !== undefined && { tags: sanitizeStringArray(body.tags, 15, 40) }),
      ...(body.liveUrl !== undefined && { liveUrl: sanitizeUrl(body.liveUrl) }),
      ...(body.githubUrl !== undefined && { githubUrl: sanitizeUrl(body.githubUrl) }),
      ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
      ...(body.order !== undefined && {
        order: Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0,
      }),
    }

    const project = await prisma.project.update({ where: { id }, data })
    revalidatePath('/')
    return NextResponse.json(project)
  } catch {
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 })

  try {
    await prisma.project.delete({ where: { id } })
    revalidatePath('/')
    return NextResponse.json({ message: 'Deleted successfully' })
  } catch {
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
