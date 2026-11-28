// app/api/messages/[id]/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { parsePositiveInt } from '@/lib/validation'

export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid message ID' }, { status: 400 })

  try {
    const message = await prisma.message.update({
      where: { id },
      data: { read: true },
    })
    return NextResponse.json(message)
  } catch {
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = parsePositiveInt(params.id)
  if (!id) return NextResponse.json({ error: 'Invalid message ID' }, { status: 400 })

  try {
    await prisma.message.delete({ where: { id } })
    return NextResponse.json({ message: 'Deleted' })
  } catch {
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}
