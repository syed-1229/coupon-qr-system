import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Play, Eye, Pause, CheckCircle } from 'lucide-react';
import { useCampaigns, useCreateCampaign, useGenerateCoupons, useUpdateCampaignStatus } from '../hooks/useCampaigns';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/date';
import { Campaign } from '../types';

const createSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  prefix: z
    .string()
    .min(2)
    .max(10)
    .regex(/^[A-Z0-9]+$/i, 'Prefix must be alphanumeric')
    .transform((v) => v.toUpperCase()),
  totalCoupons: z.coerce.number().min(1).max(1_000_000),
  startNumber: z.coerce.number().min(1).default(1),
  description: z.string().max(500).optional(),
});

type CreateFormData = z.infer<typeof createSchema>;

export const CampaignCreator: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useCampaigns({
    page,
    limit: 10,
    search: search || undefined,
    status: statusFilter || undefined,
  });

  const { mutate: createCampaign, isPending: isCreating } = useCreateCampaign();
  const { mutate: generateCoupons, isPending: isGenerating } = useGenerateCoupons();
  const { mutate: updateStatus } = useUpdateCampaignStatus();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreateFormData>({ resolver: zodResolver(createSchema) });

  const prefix = watch('prefix', '');
  const count = watch('totalCoupons', 0);
  const start = watch('startNumber', 1);

  const onSubmit = (data: CreateFormData) => {
    createCampaign(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
        refetch();
      },
    });
  };

  const previewCodes = prefix && count > 0
    ? Array.from({ length: Math.min(3, count) }, (_, i) => {
        const num = (start || 1) + i;
        const padded = String(num).padStart(5, '0');
        return `${prefix.toUpperCase()}${padded}`;
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="generating">Generating</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
        >
          <Plus size={16} />
          New Campaign
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-bold text-gray-800 mb-5">Create New Campaign</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Campaign Name *
                </label>
                <input
                  {...register('name')}
                  placeholder="e.g. Summer Sale 2026"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              {/* Prefix */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Coupon Prefix * (e.g. OFFER, SALE2026)
                </label>
                <input
                  {...register('prefix')}
                  placeholder="OFFER"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.prefix && <p className="text-red-500 text-xs mt-1">{errors.prefix.message}</p>}
              </div>

              {/* Total Coupons */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Coupons *
                </label>
                <input
                  {...register('totalCoupons')}
                  type="number"
                  min={1}
                  max={1000000}
                  placeholder="10000"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.totalCoupons && <p className="text-red-500 text-xs mt-1">{errors.totalCoupons.message}</p>}
              </div>

              {/* Start Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Number
                </label>
                <input
                  {...register('startNumber')}
                  type="number"
                  min={1}
                  defaultValue={1}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                {...register('description')}
                rows={2}
                placeholder="Campaign details..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
              />
            </div>

            {/* Preview */}
            {previewCodes.length > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">PREVIEW (first {previewCodes.length} codes)</p>
                <div className="flex flex-wrap gap-2">
                  {previewCodes.map((code) => (
                    <span key={code} className="font-mono text-sm bg-white border border-gray-300 px-3 py-1 rounded-lg text-gray-800 font-bold shadow-sm">
                      {code}
                    </span>
                  ))}
                  {count > 3 && (
                    <span className="text-sm text-gray-400 px-2 py-1">
                      ... +{(count - 3).toLocaleString()} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isCreating}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium"
              >
                {isCreating ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                {isCreating ? 'Creating...' : 'Create Campaign'}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); reset(); }}
                className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Campaigns Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-sm text-gray-500">
            {data?.pagination?.total || 0} campaigns found
          </p>
        </div>

        {isLoading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : !data?.campaigns.length ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">📢</p>
            <p className="font-medium">No campaigns yet</p>
            <p className="text-sm mt-1">Create your first campaign above</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Name</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Prefix</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Coupons</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Generated</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Created</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.campaigns.map((campaign: Campaign) => (
                  <tr key={campaign._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-gray-800">{campaign.name}</p>
                        {campaign.description && (
                          <p className="text-xs text-gray-400 truncate max-w-[200px]">{campaign.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-bold">
                        {campaign.prefix}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {campaign.totalCoupons.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {campaign.generatedCount.toLocaleString()}
                      {campaign.status === 'generating' && (
                        <span className="ml-2 text-xs text-purple-600 animate-pulse">generating...</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={campaign.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">
                      {formatDate(campaign.createdAt, 'MMM d, yyyy')}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        {campaign.status === 'pending' && (
                          <button
                            onClick={() => generateCoupons(campaign._id)}
                            disabled={isGenerating}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs font-medium disabled:opacity-50"
                            title="Generate coupons & QR codes"
                          >
                            <Play size={12} />
                            Generate
                          </button>
                        )}
                        {campaign.status === 'active' && (
                          <button
                            onClick={() => updateStatus({ id: campaign._id, status: 'paused' })}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors text-xs font-medium"
                          >
                            <Pause size={12} />
                            Pause
                          </button>
                        )}
                        {campaign.status === 'paused' && (
                          <button
                            onClick={() => updateStatus({ id: campaign._id, status: 'active' })}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-xs font-medium"
                          >
                            <CheckCircle size={12} />
                            Resume
                          </button>
                        )}
                        <Link
                          to={`/coupons?campaignId=${campaign._id}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-xs font-medium"
                        >
                          <Eye size={12} />
                          View
                        </Link>
                      </div>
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
              Page {data.pagination.page} of {data.pagination.totalPages}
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
                disabled={page >= data.pagination.totalPages}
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
