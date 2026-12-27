import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { verifyService } from '../services/verify.service';
import { ScanLog } from '../types';
import { CheckCircle, XCircle, Shield, AlertTriangle } from 'lucide-react';
import { formatDate } from '../utils/date';

export const ScanLogs: React.FC = () => {
  const [page, setPage] = useState(1);
  const [validFilter, setValidFilter] = useState<string>('');
  const [couponSearch, setCouponSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['scan-logs', page, validFilter, couponSearch],
    queryFn: () =>
      verifyService.getScanLogs({
        page,
        limit: 50,
        valid: validFilter === '' ? undefined : validFilter === 'true',
        couponCode: couponSearch || undefined,
      }),
    staleTime: 10_000,
  });

  const invalidCount = data?.logs.filter((l: ScanLog) => !l.valid).length || 0;
  const validCount = data?.logs.filter((l: ScanLog) => l.valid).length || 0;

  return (
    <div className="space-y-5">
      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-blue-600">{data?.pagination?.total || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Total Scans (page)</p>
        </div>
        <div className="bg-emerald-50 rounded-xl border border-emerald-100 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-emerald-600">{validCount}</p>
          <p className="text-xs text-gray-500 mt-1">Valid Scans</p>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-100 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-red-600">{invalidCount}</p>
          <p className="text-xs text-gray-500 mt-1 flex items-center justify-center gap-1">
            <AlertTriangle size={12} /> Invalid / Fraud
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Filter by coupon code..."
          value={couponSearch}
          onChange={(e) => { setCouponSearch(e.target.value.toUpperCase()); setPage(1); }}
          className="flex-1 min-w-[200px] px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <select
          value={validFilter}
          onChange={(e) => { setValidFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        >
          <option value="">All Scans</option>
          <option value="true">Valid Only</option>
          <option value="false">Invalid Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : !data?.logs.length ? (
          <div className="p-12 text-center text-gray-400">
            <Shield size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No scan logs yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Result</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Coupon Code</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Scan Time</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">IP Address</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Device</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(data.logs as ScanLog[]).map((log) => (
                  <tr
                    key={log._id}
                    className={`hover:bg-gray-50 transition-colors ${
                      !log.valid ? 'bg-red-50/30' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      {log.valid ? (
                        <span className="flex items-center gap-1 text-emerald-600">
                          <CheckCircle size={14} /> Valid
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-500">
                          <XCircle size={14} /> Invalid
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded font-bold text-gray-800">
                        {log.couponCode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {formatDate(log.scanTime, 'MMM d, yyyy HH:mm:ss')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-gray-600">{log.ipAddress}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 max-w-[200px] truncate">
                      {log.deviceInfo}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {log.reason || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Page {page} of {data.pagination.totalPages} ({data.pagination.total.toLocaleString()} total)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= data.pagination.totalPages}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
