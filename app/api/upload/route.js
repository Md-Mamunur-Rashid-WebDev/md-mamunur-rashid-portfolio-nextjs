// app/api/upload/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { uploadImage } from '@/lib/cloudinary'

const ALLOWED_IMAGE_PREFIX = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 // 2 MB

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { image } = await request.json()
    if (!image || typeof image !== 'string') {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    if (!ALLOWED_IMAGE_PREFIX.test(image)) {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload PNG, JPG, WebP, GIF, or SVG.' },
        { status: 400 }
      )
    }

    const base64Body = image.split(',')[1] || ''
    const estimatedBytes = Math.floor((base64Body.length * 3) / 4)
    if (estimatedBytes > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Image size must be 2MB or smaller' }, { status: 413 })
    }

    const url = await uploadImage(image)
    return NextResponse.json({ url })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
