import React from 'react';
import Link from 'next/link';

export default function ExportBuyersPage() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Export Buyers CSV</h2>
      <Link href="/api/buyers/export" className="bg-blue-500 text-white px-4 py-2">Download CSV</Link>
    </div>
  );
}
