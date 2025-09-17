import { NextRequest } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  const data = await req.formData();
  const file = data.get('file') as File;
  if (!file) {
    return new Response(JSON.stringify({ error: 'No file uploaded.' }), { status: 400 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}_${file.name}`;
  const uploadPath = path.join(process.cwd(), 'public', 'uploads', filename);
  await writeFile(uploadPath, buffer);
  const url = `/uploads/${filename}`;
  return new Response(JSON.stringify({ url }), { status: 200 });
}
