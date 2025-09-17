import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { authOptions } from '@/auth/next-auth';
import BuyerList from '@/components/BuyerList';
import Link from 'next/link';

export default async function BuyersPage(props: { searchParams: any }) {
  const { searchParams: _searchParams } = props;
  const searchParams = await Promise.resolve(_searchParams);
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return (
      <div className="p-4">
        <p>Please log in to view buyer leads.</p>
        <Link href="/api/auth/signin" className="text-blue-600 underline">
          Sign In
        </Link>
      </div>
    );
  }

  const prisma = new PrismaClient();

  // Pagination, filters, search
  const page = Number(searchParams.page) || 1;
  const pageSize = 10;
  const filters: any = {};
  if (searchParams.city) filters.city = searchParams.city;
  if (searchParams.propertyType) filters.propertyType = searchParams.propertyType;
  if (searchParams.status) filters.status = searchParams.status;
  if (searchParams.timeline) filters.timeline = searchParams.timeline;
  let where = { ...filters };
  if (searchParams.q) {
    where.OR = [
      { fullName: { contains: searchParams.q, mode: 'insensitive' } },
      { phone: { contains: searchParams.q } },
      { email: { contains: searchParams.q, mode: 'insensitive' } },
    ];
  }
  const total = await prisma.buyer.count({ where });
  const buyers = await prisma.buyer.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return (
    <div className="p-4">
      {/* Navigation */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Buyer Leads</h1>
        <div className="space-x-2">
          <Link href="/buyers/new" className="bg-blue-500 text-white px-4 py-2 rounded">
            Create New Lead
          </Link>
          <Link href="/buyers/import" className="bg-green-500 text-white px-4 py-2 rounded">
            Import CSV
          </Link>
          <Link href="/buyers/export" className="bg-orange-500 text-white px-4 py-2 rounded">
            Export CSV
          </Link>
          {session.user.role === 'admin' && (
            <Link href="/admin" className="bg-purple-500 text-white px-4 py-2 rounded">
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <form method="GET" className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <input
            type="text"
            name="q"
            placeholder="Search name, email, phone..."
            defaultValue={searchParams.q || ''}
            className="border p-2 rounded"
          />
          <select name="city" defaultValue={searchParams.city || ''} className="border p-2 rounded">
            <option value="">All Cities</option>
            <option value="Chandigarh">Chandigarh</option>
            <option value="Mohali">Mohali</option>
            <option value="Zirakpur">Zirakpur</option>
            <option value="Panchkula">Panchkula</option>
            <option value="Other">Other</option>
          </select>
          <select name="propertyType" defaultValue={searchParams.propertyType || ''} className="border p-2 rounded">
            <option value="">All Property Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="Plot">Plot</option>
            <option value="Office">Office</option>
            <option value="Retail">Retail</option>
          </select>
          <select name="status" defaultValue={searchParams.status || ''} className="border p-2 rounded">
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Qualified">Qualified</option>
            <option value="Contacted">Contacted</option>
            <option value="Visited">Visited</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Converted">Converted</option>
            <option value="Dropped">Dropped</option>
          </select>
          <select name="timeline" defaultValue={searchParams.timeline || ''} className="border p-2 rounded">
            <option value="">All Timelines</option>
            <option value="ZeroToThreeMonths">0-3 Months</option>
            <option value="ThreeToSixMonths">3-6 Months</option>
            <option value="OverSixMonths">6+ Months</option>
            <option value="Exploring">Exploring</option>
          </select>
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Filter
          </button>
        </form>
        {/* Active filters display */}
        {(searchParams.q || searchParams.city || searchParams.propertyType || searchParams.status || searchParams.timeline) && (
          <div className="mt-2 flex gap-2 flex-wrap">
            <span className="text-sm text-gray-600">Active filters:</span>
            {searchParams.q && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                Search: {searchParams.q}
              </span>
            )}
            {searchParams.city && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                City: {searchParams.city}
              </span>
            )}
            {searchParams.propertyType && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                Type: {searchParams.propertyType}
              </span>
            )}
            {searchParams.status && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                Status: {searchParams.status}
              </span>
            )}
            {searchParams.timeline && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                Timeline: {searchParams.timeline}
              </span>
            )}
            <Link href="/buyers" className="text-red-600 text-sm underline">
              Clear all
            </Link>
          </div>
        )}
      </div>

      <BuyerList buyers={buyers} total={total} page={page} pageSize={pageSize} session={session} />
    </div>
  );
}
