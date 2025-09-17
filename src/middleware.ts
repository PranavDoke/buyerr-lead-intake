import { NextRequest, NextResponse } from 'next/server';

const RATE_LIMIT = 10; // max 10 create/update per minute
const WINDOW = 60 * 1000;
const ipMap = new Map<string, { count: number; timestamp: number }>();

export function middleware(req: NextRequest) {
  if (req.method === 'POST' || req.method === 'PUT') {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const entry = ipMap.get(ip) || { count: 0, timestamp: now };
    if (now - entry.timestamp < WINDOW) {
      if (entry.count >= RATE_LIMIT) {
        return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
      }
      entry.count++;
    } else {
      entry.count = 1;
      entry.timestamp = now;
    }
    ipMap.set(ip, entry);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/buyers/:path*'],
};
