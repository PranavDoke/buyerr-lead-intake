'use client'

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import StatusQuickActions from './StatusQuickActions';
import FullTextSearch from './FullTextSearch';
import { formatDate } from '@/utils/dateFormat';

interface Buyer {
  id: string;
  fullName: string;
  email?: string | null;
  phone: string;
  city: string;
  propertyType: string;
  bhk?: string | null;
  purpose: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  timeline: string;
  source: string;
  status: string;
  notes?: string | null;
  tags?: string | null;
  attachmentUrl?: string | null;
  updatedAt: Date | string;
  ownerId: string;
}


interface Session {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
  };
}

interface Props {
  buyers: Buyer[];
  total: number;
  page: number;
  pageSize: number;
  session?: Session;
  onStatusUpdate?: (buyerId: string, status: string) => void;
}

export default function BuyerList({ buyers, total, page, pageSize, session, onStatusUpdate }: Props) {
  const [filteredBuyers, setFilteredBuyers] = useState(buyers);
  const [sortBy, setSortBy] = useState<'updatedAt' | 'fullName' | 'status'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCity, setFilterCity] = useState<string>('all');

  // Get unique values for filters
  const uniqueStatuses = Array.from(new Set(buyers.map(b => b.status)));
  const uniqueCities = Array.from(new Set(buyers.map(b => b.city)));

  // Apply filters and sorting
  const processedBuyers = useMemo(() => {
    let result = [...filteredBuyers];

    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(buyer => buyer.status === filterStatus);
    }

    // Apply city filter
    if (filterCity !== 'all') {
      result = result.filter(buyer => buyer.city === filterCity);
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal: string | number | Date | undefined = a[sortBy];
      let bVal: string | number | Date | undefined = b[sortBy];

      if (sortBy === 'updatedAt') {
        const aTime = new Date(aVal as string | Date).getTime();
        const bTime = new Date(bVal as string | Date).getTime();
        return sortOrder === 'asc' ? aTime - bTime : bTime - aTime;
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }

      // Fallback for other types
      return 0;
    });

    return result;
  }, [filteredBuyers, sortBy, sortOrder, filterStatus, filterCity]);

  const formatBudget = (min?: number | null, max?: number | null) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `₹${(min / 100000).toFixed(1)}L - ₹${(max / 100000).toFixed(1)}L`;
    if (min) return `₹${(min / 100000).toFixed(1)}L+`;
    if (max) return `Up to ₹${(max / 100000).toFixed(1)}L`;
    return 'Not specified';
  };

  const formatTimeline = (timeline: string) => {
    const timelineMap: Record<string, string> = {
      'ZeroToThreeMonths': '0-3 Months',
      'ThreeToSixMonths': '3-6 Months',
      'OverSixMonths': '6+ Months',
      'Exploring': 'Exploring'
    };
    return timelineMap[timeline] || timeline;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'New': 'bg-blue-100 text-blue-800',
      'Qualified': 'bg-green-100 text-green-800',
      'Contacted': 'bg-yellow-100 text-yellow-800',
      'Visited': 'bg-purple-100 text-purple-800',
      'Negotiation': 'bg-orange-100 text-orange-800',
      'Converted': 'bg-emerald-100 text-emerald-800',
      'Dropped': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (timeline: string) => {
    if (timeline === 'ZeroToThreeMonths') return 'border-l-red-500';
    if (timeline === 'ThreeToSixMonths') return 'border-l-yellow-500';
    return 'border-l-blue-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Buyer Leads</h1>
              <p className="text-gray-600">Manage and track your property buyer leads</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0">
              <Link
                href="/buyers/import"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                Import CSV
              </Link>
              <Link
                href="/buyers/export"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Export CSV
              </Link>
              <Link
                href="/buyers/new"
                className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add New Lead
              </Link>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <div className="space-y-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Search Leads</label>
                <FullTextSearch 
                  buyers={buyers} 
                  onResults={setFilteredBuyers}
                />
              </div>

              {/* Filters and Sort */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Filter by Status</label>
                  <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
                  >
                    <option value="all" className="text-gray-900 font-medium">All Status</option>
                    {uniqueStatuses.map(status => (
                      <option key={status} value={status} className="text-gray-900 font-medium">{status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Filter by City</label>
                  <select 
                    value={filterCity}
                    onChange={(e) => setFilterCity(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
                  >
                    <option value="all" className="text-gray-900 font-medium">All Cities</option>
                    {uniqueCities.map(city => (
                      <option key={city} value={city} className="text-gray-900 font-medium">{city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">Sort Options</label>
                  <select 
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setSortBy(field as typeof sortBy);
                      setSortOrder(order as typeof sortOrder);
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
                  >
                    <option value="createdAt-desc" className="text-gray-900 font-medium">Newest First</option>
                    <option value="createdAt-asc" className="text-gray-900 font-medium">Oldest First</option>
                    <option value="fullName-asc" className="text-gray-900 font-medium">Name A-Z</option>
                    <option value="fullName-desc" className="text-gray-900 font-medium">Name Z-A</option>
                    <option value="status-asc" className="text-gray-900 font-medium">Status A-Z</option>
                    <option value="status-desc" className="text-gray-900 font-medium">Status Z-A</option>
                  </select>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{processedBuyers.length}</div>
                  <div className="text-sm text-gray-500">Total Leads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {processedBuyers.filter(b => b.status === 'Converted').length}
                  </div>
                  <div className="text-sm text-gray-500">Converted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {processedBuyers.filter(b => ['Qualified', 'Contacted', 'Visited', 'Negotiation'].includes(b.status)).length}
                  </div>
                  <div className="text-sm text-gray-500">In Progress</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {processedBuyers.filter(b => b.timeline === 'ZeroToThreeMonths').length}
                  </div>
                  <div className="text-sm text-gray-500">Hot Leads</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Buyers Grid */}
        {processedBuyers.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No leads found</h3>
            <p className="mt-2 text-gray-500">Get started by creating your first buyer lead.</p>
            <Link 
              href="/buyers/new"
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create New Lead
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {processedBuyers.map((buyer) => (
              <div 
                key={buyer.id} 
                className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(buyer.timeline)} hover:shadow-md transition-shadow duration-200`}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {buyer.fullName}
                      </h3>
                      <div className="flex items-center text-sm text-gray-500 space-x-4">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {buyer.phone}
                        </span>
                        {buyer.email && (
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            {buyer.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(buyer.status)}`}>
                      {buyer.status}
                    </span>
                  </div>

                  {/* Property Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Property</span>
                      <span className="text-sm font-medium text-gray-900">
                        {buyer.propertyType} {buyer.bhk && `(${buyer.bhk} BHK)`} in {buyer.city}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Purpose</span>
                      <span className="text-sm font-medium text-gray-900">{buyer.purpose}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Budget</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatBudget(buyer.budgetMin, buyer.budgetMax)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Timeline</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatTimeline(buyer.timeline)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Source</span>
                      <span className="text-sm font-medium text-gray-900">
                        {buyer.source.replace('_', '-')}
                      </span>
                    </div>
                  </div>

                  {/* Tags */}
                  {buyer.tags && buyer.tags.trim() && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {buyer.tags.split(',').slice(0, 3).map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-blue-100 text-blue-800">
                            {tag.trim()}
                          </span>
                        ))}
                        {buyer.tags.split(',').length > 3 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-600">
                            +{buyer.tags.split(',').length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {buyer.notes && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 line-clamp-2">{buyer.notes}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex space-x-2">
                      <Link 
                        href={`/buyers/${buyer.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View
                      </Link>
                      <Link 
                        href={`/buyers/${buyer.id}/edit`}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </Link>
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(buyer.updatedAt)}
                    </div>
                  </div>

                  {/* Quick Status Actions */}
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <StatusQuickActions 
                      status={buyer.status} 
                      onChange={async (newStatus) => {
                        await fetch(`/api/buyers/${buyer.id}/status`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ status: newStatus }),
                        });
                        window.location.reload();
                      }} 
                    />
                  </div>

                  {/* Attachments indicator */}
                  {buyer.attachmentUrl && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                        1 attachment
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 flex justify-between items-center">
          <div className="text-sm text-gray-700">
            Showing page {page} of {Math.ceil(total / pageSize)} ({total} total leads)
          </div>
          <div className="flex space-x-2">
            {page > 1 && (
              <Link 
                href={`?page=${page - 1}`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Previous
              </Link>
            )}
            {page * pageSize < total && (
              <Link 
                href={`?page=${page + 1}`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
