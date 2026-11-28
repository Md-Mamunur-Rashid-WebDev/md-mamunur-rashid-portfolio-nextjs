// app/api/skills/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { sanitizeString, sanitizeUrl } from '@/lib/validation'

const ALLOWED_CATEGORIES = ['Salesforce', 'Frontend', 'Backend', 'Mobile & Desktop', 'WordPress']

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] })
    return NextResponse.json(skills)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 })
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const name = sanitizeString(body.name, 80)
    const category = sanitizeString(body.category, 40)

    if (!name || !ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: 'Valid skill name and category are required' }, { status: 400 })
    }

    const levelNum = Number(body.level)
    const level = Number.isFinite(levelNum) ? Math.min(100, Math.max(0, parseInt(levelNum, 10))) : 80
    const order = Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0

    const skill = await prisma.skill.create({
      data: {
        name,
        category,
        icon: sanitizeUrl(body.icon),
        level,
        order,
      },
    })

    revalidatePath('/')
    return NextResponse.json(skill, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 })
  }
}
