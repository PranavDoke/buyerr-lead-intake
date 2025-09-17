"use client";

import React, { useState } from 'react';
import { buyerSchema } from '@/validation/buyer';
import Papa from 'papaparse';

export default function CSVImportForm() {
  const [file, setFile] = useState<File | null>(null);
  interface BuyerCSVRow {
    fullName: string;
    email?: string;
    phone: string;
    city: string;
    propertyType: string;
    bhk?: string;
    purpose: string;
    budgetMin?: number;
    budgetMax?: number;
    timeline: string;
    source: string;
    status?: string;
    notes?: string;
    tags?: string[];
  }

  interface CSVImportFormErrors {
    file?: string;
    validation?: string[];
    form?: string;
  }

  const [preview, setPreview] = useState<BuyerCSVRow[]>([]);
  const [errors, setErrors] = useState<CSVImportFormErrors>({});
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState<string>('');

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setErrors({});
    setPreview([]);
    setSuccess('');

    if (selectedFile) {
      // Validate file type and size
      if (!selectedFile.name.endsWith('.csv')) {
        setErrors({ file: 'Please select a CSV file' });
        return;
      }
      
      if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
        setErrors({ file: 'File size must be less than 10MB' });
        return;
      }

      // Parse and preview CSV
  Papa.parse(selectedFile as any, {
        header: true,
        complete: (parsed: Papa.ParseResult<BuyerCSVRow>) => {
          const rows = parsed.data.filter((row) => 
            row.fullName && row.fullName.trim() !== ''
          ).slice(0, 200); // Limit to 200 rows
          
          if (rows.length === 0) {
            setErrors({ file: 'No valid data found in CSV file' });
            return;
          }

          // Validate rows
          const validationErrors: string[] = [];
          const validRows: BuyerCSVRow[] = [];

          rows.forEach((row, idx) => {
            const result = buyerSchema.safeParse({
              ...row,
              budgetMin: row.budgetMin ? parseInt(String(row.budgetMin)) : undefined,
              budgetMax: row.budgetMax ? parseInt(String(row.budgetMax)) : undefined,
              tags: row.tags ? String(row.tags).split(',').map((t: string) => t.trim()) : [],
            });

            if (!result.success) {
              const issues = result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join(', ');
              validationErrors.push(`Row ${idx + 1}: ${issues}`);
            } else {
              validRows.push(result.data as BuyerCSVRow);
            }
          });

          setPreview(validRows);
          if (validationErrors.length > 0) {
            setErrors({ validation: validationErrors });
          }
        },
        // PapaParse does not support 'error' in config for File parsing, so handle errors in 'complete' callback if needed
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || preview.length === 0) return;

    setUploading(true);
    setErrors({});

    try {
      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyers: preview }),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccess(`Successfully imported ${result.count} buyer leads!`);
        setFile(null);
        setPreview([]);
        
        // Redirect after success
        setTimeout(() => {
          window.location.href = '/buyers';
        }, 2000);
      } else {
        const error = await response.json();
        setErrors({ form: error.error || 'Failed to import data' });
      }
    } catch (error) {
      setErrors({ form: 'Network error. Please try again.' });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Import Buyer Leads</h1>
          <p className="text-gray-600">Upload a CSV file to bulk import buyer leads</p>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8">
            {/* File Upload Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <div className="w-2 h-6 bg-blue-500 rounded-full mr-3"></div>
                CSV File Upload
              </h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div>
                    <p className="text-lg text-gray-600 mb-2">
                      <span className="font-medium text-blue-600 hover:text-blue-500">Click to upload CSV file</span> or drag and drop
                    </p>
                    <p className="text-sm text-gray-500">CSV files only, up to 10MB</p>
                  </div>
                </label>
                
                {file && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center">
                      <svg className="w-8 h-8 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div className="text-left">
                        <p className="text-sm font-medium text-blue-900">{file.name}</p>
                        <p className="text-xs text-blue-700">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {errors.file && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.file}
                </p>
              )}
            </div>

            {/* Preview Section */}
            {preview.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="w-2 h-6 bg-green-500 rounded-full mr-3"></div>
                  Data Preview
                </h2>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      Found <span className="font-semibold text-gray-900">{preview.length}</span> records in your CSV file.
                      Showing first 5 rows for preview:
                    </p>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {preview.slice(0, 5).map((row, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">{row.fullName}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{row.phone}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{row.email || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{row.city}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{row.propertyType}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {preview.length > 5 && (
                    <p className="mt-3 text-sm text-gray-500 text-center">
                      ... and {preview.length - 5} more records
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Instructions Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <div className="w-2 h-6 bg-yellow-500 rounded-full mr-3"></div>
                CSV Format Instructions
              </h2>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-yellow-900 mb-3">Required Columns</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-yellow-800 mb-2">Required Fields:</h4>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        <li>• <code className="bg-yellow-200 px-1 rounded">fullName</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">phone</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">city</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">propertyType</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">purpose</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">timeline</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">source</code></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-yellow-800 mb-2">Optional Fields:</h4>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        <li>• <code className="bg-yellow-200 px-1 rounded">email</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">bhk</code> (for Apartment/Villa)</li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">budgetMin</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">budgetMax</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">status</code> (defaults to 'New')</li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">notes</code></li>
                        <li>• <code className="bg-yellow-200 px-1 rounded">tags</code> (comma-separated)</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-yellow-900 mb-3">Valid Values</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div>
                      <strong className="text-yellow-800">City:</strong>
                      <p className="text-yellow-700">Chandigarh, Mohali, Zirakpur, Panchkula, Other</p>
                    </div>
                    <div>
                      <strong className="text-yellow-800">Property Type:</strong>
                      <p className="text-yellow-700">Apartment, Villa, Plot, Office, Retail</p>
                    </div>
                    <div>
                      <strong className="text-yellow-800">Purpose:</strong>
                      <p className="text-yellow-700">Buy, Rent</p>
                    </div>
                    <div>
                      <strong className="text-yellow-800">Timeline:</strong>
                      <p className="text-yellow-700">ZeroToThreeMonths, ThreeToSixMonths, OverSixMonths, Exploring</p>
                    </div>
                    <div>
                      <strong className="text-yellow-800">Source:</strong>
                      <p className="text-yellow-700">Website, Referral, Walk_in, Call, Other</p>
                    </div>
                    <div>
                      <strong className="text-yellow-800">BHK:</strong>
                      <p className="text-yellow-700">Studio, One, Two, Three, Four</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-yellow-300">
                  <p className="text-sm text-yellow-700">
                    <strong>Note:</strong> The first row should contain column headers exactly as shown above. 
                    Phone numbers should be 10 digits. Email addresses should be valid format.
                  </p>
                </div>
              </div>
            </div>

            {/* Validation Errors */}
            {errors.validation && errors.validation.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-red-900 mb-6 flex items-center">
                  <div className="w-2 h-6 bg-red-500 rounded-full mr-3"></div>
                  Validation Errors
                </h2>
                
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <p className="text-sm text-red-700 mb-4">
                    Please fix the following errors before importing:
                  </p>
                  <ul className="space-y-2">
                    {errors.validation.map((error, idx) => (
                      <li key={idx} className="flex items-start text-sm text-red-700">
                        <svg className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        {error}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-6 border-t border-gray-200 space-y-3 sm:space-y-0">
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                >
                  Cancel
                </button>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={uploading || !file || preview.length === 0 || (errors.validation && errors.validation.length > 0)}
                  className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Importing {preview.length} leads...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                      </svg>
                      Import {preview.length} Leads
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Success Message */}
            {success && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <p className="ml-3 text-sm text-green-700">{success}</p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errors.form && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="ml-3 text-sm text-red-700">{errors.form}</p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
