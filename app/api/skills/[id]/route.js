// app/api/skills/[id]/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { parsePositiveInt, sanitizeString, sanitizeUrl } from '@/lib/validation'

const ALLOWED_CATEGORIES = ['Salesforce', 'Frontend', 'Backend', 'Mobile & Desktop', 'WordPress']

export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid skill ID' }, { status: 400 })

  try {
    const body = await request.json()
    const data = {}

    if (body.name !== undefined) data.name = sanitizeString(body.name, 80)
    if (body.category !== undefined) {
      const cat = sanitizeString(body.category, 40)
      if (!ALLOWED_CATEGORIES.includes(cat)) {
        return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
      }
      data.category = cat
    }
    if (body.icon !== undefined) data.icon = sanitizeUrl(body.icon)
    if (body.level !== undefined) {
      const levelNum = Number(body.level)
      data.level = Number.isFinite(levelNum) ? Math.min(100, Math.max(0, parseInt(levelNum, 10))) : 80
    }
    if (body.order !== undefined) {
      data.order = Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0
    }

    const skill = await prisma.skill.update({ where: { id }, data })
    revalidatePath('/')
    return NextResponse.json(skill)
  } catch {
    return NextResponse.json({ error: 'Failed to update skill' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid skill ID' }, { status: 400 })

  try {
    await prisma.skill.delete({ where: { id } })
    revalidatePath('/')
    return NextResponse.json({ message: 'Deleted' })
  } catch {
    return NextResponse.json({ error: 'Failed to delete skill' }, { status: 500 })
  }
}
