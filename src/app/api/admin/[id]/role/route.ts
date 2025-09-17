import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const data = await req.formData();
  const role = data.get('role');
  if (!role) {
    return new Response(JSON.stringify({ error: 'No role provided.' }), { status: 400 });
  }
  await prisma.user.update({ where: { id: resolvedParams.id }, data: { role: String(role) } });
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}
