// app/api/messages/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { checkRateLimit, getClientIp, isValidEmail, sanitizeString } from '@/lib/validation'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const messages = await prisma.message.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json(messages)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request)
    const { allowed } = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000)
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()

    // Silent honeypot check for spam bots
    if (body.website) {
      return NextResponse.json({ message: 'Received' }, { status: 201 })
    }

    const name = sanitizeString(body.name, 100)
    const email = sanitizeString(body.email, 254).toLowerCase()
    const message = sanitizeString(body.message, 2000)

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address' }, { status: 400 })
    }

    const msg = await prisma.message.create({ data: { name, email, message } })
    return NextResponse.json(msg, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
