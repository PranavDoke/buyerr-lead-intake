import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { buyerSchema } from '@/validation/buyer';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  const { buyers } = await req.json();
  if (!Array.isArray(buyers) || buyers.length === 0) {
    return new Response(JSON.stringify({ error: 'No buyers provided.' }), { status: 400 });
  }
  if (buyers.length > 200) {
    return new Response(JSON.stringify({ error: 'Max 200 rows allowed.' }), { status: 400 });
  }
  // Validate all rows
  for (const [i, buyer] of buyers.entries()) {
    const result = buyerSchema.safeParse(buyer);
    if (!result.success) {
      return new Response(JSON.stringify({ error: `Row ${i + 1}: ${result.error.issues.map(e => e.message).join(', ')}` }), { status: 400 });
    }
  }
  // Transactional insert
  try {
    await prisma.$transaction(
      buyers.map((buyer: any) =>
        prisma.buyer.create({ data: buyer })
      )
    );
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Database error.' }), { status: 500 });
  }
}
