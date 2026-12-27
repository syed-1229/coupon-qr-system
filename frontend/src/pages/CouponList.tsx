import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCoupons, useBlockCoupon, useCouponStats } from '../hooks/useCoupons';
import { useCampaigns } from '../hooks/useCampaigns';
import { CouponTable } from '../components/CouponTable';
import { MetricCard } from '../components/MetricCard';
import { Ticket, CheckCircle, Clock, Ban } from 'lucide-react';

export const CouponList: React.FC = () => {
  const [searchParams] = useSearchParams();
  const defaultCampaign = searchParams.get('campaignId') || '';

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [campaignFilter, setCampaignFilter] = useState(defaultCampaign);
  const [search, setSearch] = useState('');

  const { data: couponsData, isLoading } = useCoupons({
    page,
    limit: 50,
    status: statusFilter || undefined,
    campaignId: campaignFilter || undefined,
    search: search || undefined,
  });

  const { data: stats } = useCouponStats(campaignFilter || undefined);
  const { data: campaignsData } = useCampaigns({ limit: 100 });
  const { mutate: blockCoupon } = useBlockCoupon();

  return (
    <div className="space-y-5">
      {/* Stats Row */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Total" value={stats.total || 0} icon={Ticket} color="blue" />
          <MetricCard title="Unused" value={stats.unused || 0} icon={Clock} color="indigo" />
          <MetricCard title="Used" value={stats.used || 0} icon={CheckCircle} color="green" />
          <MetricCard title="Blocked" value={stats.blocked || 0} icon={Ban} color="red" />
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search by coupon code..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="unused">Unused</option>
            <option value="used">Used</option>
            <option value="expired">Expired</option>
            <option value="blocked">Blocked</option>
          </select>
          <select
            value={campaignFilter}
            onChange={(e) => { setCampaignFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          >
            <option value="">All Campaigns</option>
            {campaignsData?.campaigns.map((c) => (
              <option key={c._id} value={c._id}>{c.name} ({c.prefix})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100">
          <p className="text-sm text-gray-500">
            {couponsData?.pagination?.total?.toLocaleString() || 0} coupons found
          </p>
        </div>
        <div className="p-4">
          <CouponTable
            coupons={couponsData?.coupons || []}
            isLoading={isLoading}
            onBlock={(id) => blockCoupon(id)}
          />
        </div>

        {/* Pagination */}
        {couponsData?.pagination && couponsData.pagination.totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Showing {((page - 1) * 50) + 1}–{Math.min(page * 50, couponsData.pagination.total)} of {couponsData.pagination.total.toLocaleString()}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= couponsData.pagination.totalPages}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs disabled:opacity-40 hover:bg-gray-50 transition-colors"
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
