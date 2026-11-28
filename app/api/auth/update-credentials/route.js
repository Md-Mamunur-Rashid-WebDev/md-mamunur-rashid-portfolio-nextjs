// app/api/auth/update-credentials/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { isValidEmail } from '@/lib/validation'

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { type } = body

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (type === 'email') {
      const { newEmail, currentPassword } = body
      const normalizedEmail = typeof newEmail === 'string' ? newEmail.trim().toLowerCase() : ''

      if (!currentPassword || typeof currentPassword !== 'string') {
        return NextResponse.json({ error: 'Current password is required to change email' }, { status: 400 })
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password)
      if (!isMatch) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
      }

      if (!isValidEmail(normalizedEmail)) {
        return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
      }

      const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } })
      if (existing && existing.id !== user.id) {
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { email: normalizedEmail },
      })

      return NextResponse.json({ message: 'Email updated successfully' })
    }

    if (type === 'password') {
      const { currentPassword, newPassword } = body

      if (!currentPassword || !newPassword || typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
        return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
      }

      if (newPassword.length < 8 || newPassword.length > 128) {
        return NextResponse.json({ error: 'Password must be between 8 and 128 characters' }, { status: 400 })
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password)
      if (!isMatch) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
      }

      const hashed = await bcrypt.hash(newPassword, 12)

      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashed },
      })

      return NextResponse.json({ message: 'Password updated successfully' })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (error) {
    console.error('Update credentials error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
