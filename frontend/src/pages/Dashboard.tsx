import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Ticket,
  CheckCircle,
  Clock,
  Ban,
  Megaphone,
  AlertTriangle,
  ScanLine,
  RefreshCw,
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { authService } from '../services/auth.service';
import { useCampaigns } from '../hooks/useCampaigns';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/date';

export const Dashboard: React.FC = () => {
  const {
    data: stats,
    isLoading: statsLoading,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: authService.getDashboardStats,
    refetchInterval: 30_000,
    staleTime: 10_000,
  });

  const { data: campaignsData } = useCampaigns({ limit: 5 });

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
          <p className="text-sm text-gray-500 mt-0.5">Real-time coupon system metrics</p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Coupons"
          value={stats?.totalCoupons || 0}
          icon={Ticket}
          color="blue"
          subtitle="All generated coupons"
        />
        <MetricCard
          title="Used Coupons"
          value={stats?.usedCoupons || 0}
          icon={CheckCircle}
          color="green"
          subtitle="Successfully redeemed"
        />
        <MetricCard
          title="Remaining"
          value={stats?.remainingCoupons || 0}
          icon={Clock}
          color="indigo"
          subtitle="Unused & available"
        />
        <MetricCard
          title="Expired"
          value={stats?.expiredCoupons || 0}
          icon={Ban}
          color="yellow"
          subtitle="Past expiry date"
        />
        <MetricCard
          title="Blocked"
          value={stats?.blockedCoupons || 0}
          icon={Ban}
          color="red"
          subtitle="Manually blocked"
        />
        <MetricCard
          title="Campaigns"
          value={stats?.totalCampaigns || 0}
          icon={Megaphone}
          color="purple"
          subtitle="Active campaigns"
        />
        <MetricCard
          title="Invalid Scans"
          value={stats?.invalidScans || 0}
          icon={AlertTriangle}
          color="red"
          subtitle="Fraud attempts"
        />
        <MetricCard
          title="Total Scans"
          value={stats?.totalScans || 0}
          icon={ScanLine}
          color="blue"
          subtitle="All verification events"
        />
      </div>

      {/* Usage Rate Bar */}
      {stats && stats.totalCoupons > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-700">Redemption Rate</h3>
            <span className="text-2xl font-bold text-blue-600">
              {((stats.usedCoupons / stats.totalCoupons) * 100).toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-700"
              style={{
                width: `${(stats.usedCoupons / stats.totalCoupons) * 100}%`,
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>{stats.usedCoupons.toLocaleString()} used</span>
            <span>{stats.remainingCoupons.toLocaleString()} remaining</span>
          </div>
        </div>
      )}

      {/* Recent Campaigns */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">Recent Campaigns</h3>
          <a href="/campaigns" className="text-xs text-blue-600 hover:underline">
            View all
          </a>
        </div>
        {!campaignsData?.campaigns.length ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            No campaigns yet. Create your first campaign!
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {campaignsData.campaigns.map((campaign) => (
              <div key={campaign._id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-medium text-gray-800">{campaign.name}</p>
                  <p className="text-xs text-gray-400">
                    <span className="font-mono bg-gray-100 px-1 rounded">{campaign.prefix}</span>
                    {' · '}
                    {campaign.totalCoupons.toLocaleString()} coupons
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={campaign.status} size="sm" />
                  <span className="text-xs text-gray-400">
                    {formatDate(campaign.createdAt, 'MMM d')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
