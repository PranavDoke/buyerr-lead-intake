import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/next-auth';
import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate, formatDateTime } from '@/utils/dateFormat';

const prisma = new PrismaClient();

export default async function BuyerViewPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const { id } = await Promise.resolve(params);
  
  if (!session?.user?.id) {
    return <div className="p-4 text-red-500">Please log in to view this page.</div>;
  }

  const buyer = await prisma.buyer.findUnique({
    where: { id },
    include: {
      owner: {
        select: { email: true, name: true }
      }
    }
  });

  if (!buyer) {
    notFound();
  }

  // Get buyer history (last 5 changes)
  const history = await prisma.buyerHistory.findMany({
    where: { buyerId: id },
    include: {
      user: {
        select: { email: true, name: true }
      }
    },
    orderBy: { changedAt: 'desc' },
    take: 5
  });

  const canEdit = buyer.ownerId === session.user.id || session.user.role === 'admin';

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Buyer Lead: {buyer.fullName}</h1>
        <div className="space-x-2">
          <Link href="/buyers" className="bg-gray-500 text-white px-4 py-2 rounded">
            Back to List
          </Link>
          {canEdit && (
            <Link href={`/buyers/${id}/edit`} className="bg-blue-500 text-white px-4 py-2 rounded">
              Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Buyer Details */}
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
          <div className="space-y-3">
            <div>
              <label className="font-medium text-gray-700">Full Name:</label>
              <p className="text-gray-900">{buyer.fullName}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Email:</label>
              <p className="text-gray-900">{buyer.email || 'Not provided'}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Phone:</label>
              <p className="text-gray-900">{buyer.phone}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Owner:</label>
              <p className="text-gray-900">{buyer.owner.name || buyer.owner.email}</p>
            </div>
          </div>
        </div>

        {/* Property Requirements */}
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Property Requirements</h2>
          <div className="space-y-3">
            <div>
              <label className="font-medium text-gray-700">City:</label>
              <p className="text-gray-900">{buyer.city}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Property Type:</label>
              <p className="text-gray-900">{buyer.propertyType}</p>
            </div>
            {buyer.bhk && (
              <div>
                <label className="font-medium text-gray-700">BHK:</label>
                <p className="text-gray-900">{buyer.bhk}</p>
              </div>
            )}
            <div>
              <label className="font-medium text-gray-700">Purpose:</label>
              <p className="text-gray-900">{buyer.purpose}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Budget:</label>
              <p className="text-gray-900">
                {buyer.budgetMin ? `₹${buyer.budgetMin.toLocaleString()}` : 'Min: Not specified'} - 
                {buyer.budgetMax ? ` ₹${buyer.budgetMax.toLocaleString()}` : ' Max: Not specified'}
              </p>
            </div>
          </div>
        </div>

        {/* Status & Timeline */}
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Status & Timeline</h2>
          <div className="space-y-3">
            <div>
              <label className="font-medium text-gray-700">Status:</label>
              <span className={`inline-block px-2 py-1 rounded text-sm font-medium ml-2 ${
                buyer.status === 'New' ? 'bg-blue-100 text-blue-800' :
                buyer.status === 'Qualified' ? 'bg-green-100 text-green-800' :
                buyer.status === 'Contacted' ? 'bg-yellow-100 text-yellow-800' :
                buyer.status === 'Converted' ? 'bg-green-100 text-green-800' :
                buyer.status === 'Dropped' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {buyer.status}
              </span>
            </div>
            <div>
              <label className="font-medium text-gray-700">Timeline:</label>
              <p className="text-gray-900">{buyer.timeline}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Source:</label>
              <p className="text-gray-900">{buyer.source}</p>
            </div>
            <div>
              <label className="font-medium text-gray-700">Last Updated:</label>
              <p className="text-gray-900">{formatDate(buyer.updatedAt)}</p>
            </div>
          </div>
        </div>

        {/* Notes & Tags */}
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Additional Information</h2>
          <div className="space-y-3">
            <div>
              <label className="font-medium text-gray-700">Notes:</label>
              <p className="text-gray-900 whitespace-pre-wrap">{buyer.notes || 'No notes provided'}</p>
            </div>
            {buyer.tags && (
              <div>
                <label className="font-medium text-gray-700">Tags:</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {buyer.tags.split(',').filter(Boolean).map((tag, idx) => (
                    <span key={idx} className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-sm">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {buyer.attachmentUrl && (
              <div>
                <label className="font-medium text-gray-700">Attachment:</label>
                <a 
                  href={buyer.attachmentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 underline ml-2"
                >
                  View Attachment
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <div className="mt-8 bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Changes</h2>
          <div className="space-y-3">
            {history.map((change) => (
              <div key={change.id} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600">
                      Changed by: {change.user.name || change.user.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(change.changedAt)}
                    </p>
                  </div>
                </div>
                {/* You could expand this to show detailed diff information */}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}