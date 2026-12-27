import React from 'react';
import { Coupon } from '../types';
import { StatusBadge } from './StatusBadge';
import { QRPreview } from './QRPreview';
import { Shield, ShieldOff } from 'lucide-react';
import { formatDate } from '../utils/date';

interface CouponTableProps {
  coupons: Coupon[];
  onBlock?: (id: string) => void;
  isLoading?: boolean;
}

export const CouponTable: React.FC<CouponTableProps> = ({
  coupons,
  onBlock,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!coupons.length) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-4xl mb-3">🎫</p>
        <p className="font-medium">No coupons found</p>
        <p className="text-sm mt-1">Generate coupons from the Campaign Manager</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Coupon Code</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">QR Code</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Campaign</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Created</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Used At</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {coupons.map((coupon) => {
            const campaign = typeof coupon.campaignId === 'object' ? coupon.campaignId : null;
            return (
              <tr key={coupon._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-mono font-semibold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-xs">
                    {coupon.couponCode}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <QRPreview
                    couponCode={coupon.couponCode}
                    qrCodeUrl={coupon.qrCodeUrl || undefined}
                    size={40}
                  />
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {campaign?.name || '—'}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={coupon.status} size="sm" />
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {formatDate(coupon.createdAt, 'MMM d, yyyy')}
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {formatDate(coupon.usedAt, 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-4 py-3">
                  {onBlock && coupon.status !== 'blocked' && (
                    <button
                      onClick={() => onBlock(coupon._id)}
                      className="flex items-center gap-1 px-2 py-1 text-xs text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                      title="Block coupon"
                    >
                      <ShieldOff size={12} />
                      Block
                    </button>
                  )}
                  {coupon.status === 'blocked' && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Shield size={12} />
                      Blocked
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
