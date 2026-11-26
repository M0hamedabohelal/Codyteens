export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import path from 'node:path';
import fs from 'node:fs';

/**
 * P0-D: Serves ONLY real PDF files from public/materials.
 * The generative dummy-PDF route has been removed.
 * Any filename that doesn't exist on disk returns 404.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!filename) {
    return NextResponse.json({ error: 'missing_filename' }, { status: 400 });
  }

  // Sanitize: only allow alphanumeric, dots, hyphens, underscores
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeFilename || safeFilename !== filename) {
    return NextResponse.json({ error: 'invalid_filename' }, { status: 400 });
  }

  // Prevent path traversal
  const materialsDir = path.join(process.cwd(), 'public', 'materials');
  const filePath = path.resolve(materialsDir, safeFilename);
  if (!filePath.startsWith(materialsDir)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  // Check file exists and is a real file (not the old 625-byte dummy)
  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: 'not_found', message: 'الملف المطلوب غير موجود.' },
      { status: 404 }
    );
  }

  const stat = fs.statSync(filePath);
  if (!stat.isFile() || stat.size < 1024) {
    // Files under 1KB are likely placeholder/dummy files
    return NextResponse.json(
      { error: 'not_found', message: 'الملف المطلوب غير متوفر حالياً.' },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${safeFilename}"`,
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
