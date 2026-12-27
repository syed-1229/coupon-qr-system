import React from 'react';
import { CouponStatus, CampaignStatus } from '../types';

type Status = CouponStatus | CampaignStatus;

const STATUS_STYLES: Record<string, string> = {
  unused: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  used: 'bg-blue-100 text-blue-800 border border-blue-200',
  expired: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  blocked: 'bg-red-100 text-red-800 border border-red-200',
  pending: 'bg-gray-100 text-gray-700 border border-gray-200',
  generating: 'bg-purple-100 text-purple-800 border border-purple-200',
  active: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  paused: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
};

interface StatusBadgeProps {
  status: Status;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const styles = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium capitalize ${sizeClass} ${styles}`}>
      {status === 'generating' && (
        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
      )}
      {status === 'active' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      )}
      {status}
    </span>
  );
};
