import React, { useState } from 'react';
import { Download, FileArchive, FileText, FileType, AlertCircle, CheckCircle } from 'lucide-react';
import { useCampaigns } from '../hooks/useCampaigns';
import { StatusBadge } from '../components/StatusBadge';
import api from '../services/api';
import toast from 'react-hot-toast';

type ExportType = 'qr' | 'csv' | 'pdf';

interface ExportCard {
  type: ExportType;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  btnColor: string;
}

const EXPORT_CARDS: ExportCard[] = [
  {
    type: 'qr',
    title: 'QR Codes ZIP',
    description: 'Download all QR code PNG images as a ZIP archive',
    icon: FileArchive,
    color: 'bg-blue-50 border-blue-200',
    btnColor: 'bg-blue-600 hover:bg-blue-700',
  },
  {
    type: 'csv',
    title: 'CSV Export',
    description: 'Download coupon list as CSV for spreadsheet use',
    icon: FileText,
    color: 'bg-green-50 border-green-200',
    btnColor: 'bg-green-600 hover:bg-green-700',
  },
  {
    type: 'pdf',
    title: 'PDF Sheet',
    description: 'Download printable PDF sheet of coupon codes',
    icon: FileType,
    color: 'bg-purple-50 border-purple-200',
    btnColor: 'bg-purple-600 hover:bg-purple-700',
  },
];

export const QRDownloadCenter: React.FC = () => {
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [downloading, setDownloading] = useState<ExportType | null>(null);
  const { data: campaignsData } = useCampaigns({ limit: 100, status: 'active' });

  const handleDownload = async (type: ExportType) => {
    if (!selectedCampaign) {
      toast.error('Please select a campaign first');
      return;
    }

    setDownloading(type);
    try {
      const response = await api.get(`/export/${type}?campaignId=${selectedCampaign}`, {
        responseType: 'blob',
      });

      const mimeTypes: Record<ExportType, string> = {
        qr: 'application/zip',
        csv: 'text/csv',
        pdf: 'application/pdf',
      };
      const extensions: Record<ExportType, string> = {
        qr: 'zip',
        csv: 'csv',
        pdf: 'pdf',
      };

      const blob = new Blob([response.data as BlobPart], { type: mimeTypes[type] });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `coupons-${type}.${extensions[type]}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`${type.toUpperCase()} downloaded successfully!`);
    } catch {
      toast.error(`Failed to download ${type.toUpperCase()}`);
    } finally {
      setDownloading(null);
    }
  };

  const selectedCampaignData = campaignsData?.campaigns.find(
    (c) => c._id === selectedCampaign
  );

  return (
    <div className="space-y-6">
      {/* Campaign Selector */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-700 mb-3">Select Campaign</h2>
        <select
          value={selectedCampaign}
          onChange={(e) => setSelectedCampaign(e.target.value)}
          className="w-full md:w-96 px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        >
          <option value="">-- Choose a campaign --</option>
          {campaignsData?.campaigns.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} ({c.prefix}) — {c.generatedCount.toLocaleString()} coupons
            </option>
          ))}
        </select>

        {selectedCampaignData && (
          <div className="mt-4 flex flex-wrap gap-3 items-center text-sm">
            <StatusBadge status={selectedCampaignData.status} />
            <span className="text-gray-500">
              <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">
                {selectedCampaignData.prefix}
              </span>
            </span>
            <span className="text-gray-500">
              {selectedCampaignData.generatedCount.toLocaleString()} / {selectedCampaignData.totalCoupons.toLocaleString()} generated
            </span>
          </div>
        )}

        {selectedCampaignData?.generatedCount === 0 && (
          <div className="mt-3 flex items-center gap-2 text-yellow-600 bg-yellow-50 rounded-lg px-3 py-2 text-sm">
            <AlertCircle size={16} />
            No coupons generated yet. Generate coupons from Campaign Manager first.
          </div>
        )}
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {EXPORT_CARDS.map(({ type, title, description, icon: Icon, color, btnColor }) => (
          <div key={type} className={`rounded-xl border p-5 shadow-sm ${color}`}>
            <div className="flex items-center gap-3 mb-3">
              <Icon size={22} className="text-gray-700" />
              <h3 className="font-semibold text-gray-800">{title}</h3>
            </div>
            <p className="text-sm text-gray-500 mb-5">{description}</p>
            <button
              onClick={() => handleDownload(type)}
              disabled={!selectedCampaign || downloading !== null}
              className={`w-full flex items-center justify-center gap-2 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${btnColor}`}
            >
              {downloading === type ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Download {title}
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle size={18} className="text-blue-600" />
          <h3 className="font-semibold text-blue-800">How to use</h3>
        </div>
        <ol className="space-y-1.5 text-sm text-blue-700">
          <li>1. Create a campaign in Campaign Manager</li>
          <li>2. Click <strong>Generate</strong> to create coupons and QR codes (runs as background job)</li>
          <li>3. Return here and select the campaign</li>
          <li>4. Download QR ZIP to get all QR images, or CSV for the full list</li>
          <li>5. Print the PDF sheet for in-store distribution</li>
        </ol>
      </div>
    </div>
  );
};
