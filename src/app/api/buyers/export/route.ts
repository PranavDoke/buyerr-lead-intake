import { PrismaClient } from '@prisma/client';
import { NextRequest } from 'next/server';
import { stringify } from 'csv-stringify/sync';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  // Parse filters from query
  const url = new URL(req.url);
  const filters: any = {};
  ['city', 'propertyType', 'status', 'timeline', 'q'].forEach((key) => {
    const val = url.searchParams.get(key);
    if (val) filters[key] = val;
  });
  let where = { ...filters };
  if (filters.q) {
    where.OR = [
      { fullName: { contains: filters.q, mode: 'insensitive' } },
      { phone: { contains: filters.q } },
      { email: { contains: filters.q, mode: 'insensitive' } },
    ];
    delete where.q;
  }
  const buyers = await prisma.buyer.findMany({ where, orderBy: { updatedAt: 'desc' } });
  const csv = stringify(buyers, { header: true });
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename=buyers.csv',
    },
  });
}
