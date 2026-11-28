// app/api/profile/route.js
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { isValidEmail, sanitizeString, sanitizeUrl } from '@/lib/validation'

export async function GET() {
  try {
    let profile = await prisma.profile.findFirst()
    if (!profile) {
      profile = await prisma.profile.create({ data: {} })
    }
    return NextResponse.json(profile)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

export async function PUT(request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const email = sanitizeString(body.email, 254)
    if (email && !isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
    }

    const data = {
      ...(body.name !== undefined && { name: sanitizeString(body.name, 120) }),
      ...(body.title !== undefined && { title: sanitizeString(body.title, 200) }),
      ...(body.bio !== undefined && { bio: sanitizeString(body.bio, 2000) }),
      ...(body.photo !== undefined && { photo: sanitizeUrl(body.photo) || '/images/profile.png' }),
      ...(body.email !== undefined && { email }),
      ...(body.phone !== undefined && { phone: sanitizeString(body.phone, 40) }),
      ...(body.location !== undefined && { location: sanitizeString(body.location, 120) }),
      ...(body.linkedin !== undefined && { linkedin: sanitizeUrl(body.linkedin) }),
      ...(body.github !== undefined && { github: sanitizeUrl(body.github) }),
      ...(body.facebook !== undefined && { facebook: sanitizeUrl(body.facebook) }),
      ...(body.resumeUrl !== undefined && { resumeUrl: sanitizeUrl(body.resumeUrl) || '#' }),
    }

    let profile = await prisma.profile.findFirst()

    if (!profile) {
      profile = await prisma.profile.create({ data })
    } else {
      profile = await prisma.profile.update({ where: { id: profile.id }, data })
    }

    revalidatePath('/')
    return NextResponse.json(profile)
  } catch {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
