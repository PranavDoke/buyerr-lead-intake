import React from 'react';

const STATUS_OPTIONS = ['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped'];

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    'New': 'bg-blue-50 text-blue-700 border-blue-200',
    'Qualified': 'bg-green-50 text-green-700 border-green-200',
    'Contacted': 'bg-yellow-50 text-yellow-700 border-yellow-200',
    'Visited': 'bg-purple-50 text-purple-700 border-purple-200',
    'Negotiation': 'bg-orange-50 text-orange-700 border-orange-200',
    'Converted': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Dropped': 'bg-red-50 text-red-700 border-red-200'
  };
  return colors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
};

export default function StatusQuickActions({ status, onChange }: { status: string; onChange: (status: string) => void }) {
  return (
    <div className="relative">
      <label className="block text-xs font-semibold text-gray-700 mb-1">Quick Status Update</label>
      <select 
        value={status} 
        onChange={e => onChange(e.target.value)} 
        className={`w-full px-3 py-2 border-2 rounded-lg text-sm font-semibold transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${getStatusColor(status)}`}
      >
        {STATUS_OPTIONS.map(s => (
          <option key={s} value={s} className="text-gray-900 font-semibold bg-white">
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}
