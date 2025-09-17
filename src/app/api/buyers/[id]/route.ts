import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/next-auth';

const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }
  const buyer = await prisma.buyer.findUnique({ where: { id: resolvedParams.id } });
  if (!buyer) {
    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
  }
  // Only owner or admin can edit
  if (buyer.ownerId !== session.user.id && session.user.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
  const data = await req.json();
  // Concurrency check
  if (data.updatedAt && new Date(data.updatedAt).getTime() !== new Date(buyer.updatedAt).getTime()) {
    return new Response(JSON.stringify({ error: 'Record changed, please refresh' }), { status: 409 });
  }
  // Update buyer
  const updated = await prisma.buyer.update({ where: { id: resolvedParams.id }, data });
  // Write to history
  await prisma.buyerHistory.create({ data: {
    buyerId: buyer.id,
    changedBy: session.user.id,
    diff: data,
  }});
  return new Response(JSON.stringify(updated), { status: 200 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }
  const buyer = await prisma.buyer.findUnique({ where: { id: resolvedParams.id } });
  if (!buyer) {
    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
  }
  if (buyer.ownerId !== session.user.id && session.user.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
  await prisma.buyer.delete({ where: { id: resolvedParams.id } });
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}
