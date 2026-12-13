import { NextResponse } from 'next/server';
import path from 'node:path';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.aac',
]);

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    const ext = path.extname(file.name || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload JPG/PNG/WEBP images or MP3/WAV/OGG/M4A audio.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds 15MB limit.' }, { status: 400 });
    }

    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    await fs.writeFile(path.join(uploadsDir, filename), Buffer.from(bytes));

    return NextResponse.json({
      url: `/uploads/${filename}`,
      originalName: file.name,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Upload failed.' }, { status: 500 });
  }
}
