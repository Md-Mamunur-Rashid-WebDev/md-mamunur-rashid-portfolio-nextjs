// app/api/projects/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { sanitizeString, sanitizeStringArray, sanitizeUrl } from '@/lib/validation'

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(projects)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const title = sanitizeString(body.title, 150)
    const description = sanitizeString(body.description, 2000)

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        image: sanitizeUrl(body.image),
        tags: sanitizeStringArray(body.tags, 15, 40),
        liveUrl: sanitizeUrl(body.liveUrl),
        githubUrl: sanitizeUrl(body.githubUrl),
        featured: Boolean(body.featured),
        order: Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0,
      },
    })

    revalidatePath('/')
    return NextResponse.json(project, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
