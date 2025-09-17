import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/next-auth';
import { buyerSchema } from '@/validation/buyer';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const data = await req.json();
  
  // Validate with Zod
  const result = buyerSchema.safeParse({
    ...data,
    ownerId: session.user.id,
    updatedAt: new Date()
  });
  
  if (!result.success) {
    return new Response(JSON.stringify({ 
      error: 'Validation failed', 
      issues: result.error.issues 
    }), { status: 400 });
  }

  try {
    // Create buyer
    const { attachmentUrls, ...buyerData } = result.data;
    const buyer = await prisma.buyer.create({
      data: {
        ...buyerData,
        tags: Array.isArray(result.data.tags) ? result.data.tags.join(',') : result.data.tags || '',
        updatedAt: new Date()
      }
    });

    // Create history entry
    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: session.user.id,
        diff: { action: 'created', data: result.data }
      }
    });

    return new Response(JSON.stringify(buyer), { status: 201 });
  } catch (error) {
    console.error('Error creating buyer:', error);
    return new Response(JSON.stringify({ error: 'Database error' }), { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const buyers = await prisma.buyer.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        owner: {
          select: { email: true, name: true }
        }
      }
    });

    return new Response(JSON.stringify(buyers), { status: 200 });
  } catch (error) {
    console.error('Error fetching buyers:', error);
    return new Response(JSON.stringify({ error: 'Database error' }), { status: 500 });
  }
}