"use client";

import React, { useState, useEffect } from 'react';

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

interface Props {
  buyers: Buyer[];
  onResults: (filtered: Buyer[]) => void;
}

export default function FullTextSearch({ buyers, onResults }: Props) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!query.trim()) {
      onResults(buyers);
      return;
    }

    const filtered = buyers.filter(buyer => {
      const searchFields = [
        buyer.fullName,
        buyer.email,
        buyer.phone,
        buyer.city,
        buyer.propertyType,
        buyer.bhk,
        buyer.purpose,
        buyer.timeline,
        buyer.source,
        buyer.status,
        buyer.notes,
        buyer.tags || ''
      ].filter(Boolean);

      return searchFields.some(field => 
        field?.toString().toLowerCase().includes(query.toLowerCase())
      );
    });

    onResults(filtered);
  }, [query, buyers, onResults]);

  const clearSearch = () => {
    setQuery('');
    onResults(buyers);
  };

  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full pl-10 pr-12 py-3 border-2 border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
          placeholder="Search by name, email, phone, city, status, notes, tags..."
          aria-label="Search buyer leads"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Clear search"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      {query && (
        <div className="mt-2 text-sm text-gray-600">
          {buyers.filter(buyer => {
            const searchFields = [
              buyer.fullName,
              buyer.email,
              buyer.phone,
              buyer.city,
              buyer.propertyType,
              buyer.bhk,
              buyer.purpose,
              buyer.timeline,
              buyer.source,
              buyer.status,
              buyer.notes,
              buyer.tags || ''
            ].filter(Boolean);

            return searchFields.some(field => 
              field?.toString().toLowerCase().includes(query.toLowerCase())
            );
          }).length} results found for &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
