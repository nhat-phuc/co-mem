import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(req: Request) {
  try {
    const data = await req.formData();
    const file = data.get('file') as File;
    if (!file) return NextResponse.json({ success: false }, { status: 400 });
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = Date.now() + '-' + file.name.replace(/\s+/g, '-');
    await writeFile(join(process.cwd(), 'public/uploads', filename), buffer);
    return NextResponse.json({ success: true, url: '/uploads/' + filename });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
