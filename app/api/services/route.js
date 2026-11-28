// app/api/services/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { sanitizeString, sanitizeStringArray } from '@/lib/validation'

const ALLOWED_ICONS = ['FaCode', 'FaCloud', 'FaPalette', 'FaShoppingCart', 'FaServer', 'FaTools', 'FaMobileAlt', 'FaDesktop', 'FaDatabase']

export async function GET() {
  try {
    const services = await prisma.service.findMany({ orderBy: { order: 'asc' } })
    return NextResponse.json(services)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 })
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const title = sanitizeString(body.title, 120)
    const description = sanitizeString(body.description, 1000)

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const icon = ALLOWED_ICONS.includes(body.icon) ? body.icon : 'FaCode'
    const order = Number.isFinite(Number(body.order)) ? parseInt(body.order, 10) : 0

    const service = await prisma.service.create({
      data: {
        title,
        description,
        icon,
        points: sanitizeStringArray(body.points, 10, 120),
        order,
      },
    })

    revalidatePath('/')
    return NextResponse.json(service, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 })
  }
}
