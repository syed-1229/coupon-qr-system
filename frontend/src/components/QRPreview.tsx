import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Eye, X } from 'lucide-react';

interface QRPreviewProps {
  couponCode: string;
  qrCodeUrl?: string;
  size?: number;
}

const BASE_VERIFY_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export const QRPreview: React.FC<QRPreviewProps> = ({
  couponCode,
  qrCodeUrl,
  size = 128,
}) => {
  const [showModal, setShowModal] = useState(false);
  const verifyUrl = `${BASE_VERIFY_URL}/api/verify/${couponCode}`;

  return (
    <>
      <div className="flex items-center gap-2">
        {qrCodeUrl ? (
          <img
            src={qrCodeUrl}
            alt={`QR for ${couponCode}`}
            className="rounded border border-gray-200"
            style={{ width: size, height: size }}
          />
        ) : (
          <div className="p-1 bg-white border border-gray-200 rounded">
            <QRCodeSVG value={verifyUrl} size={size} level="H" />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <button
            onClick={() => setShowModal(true)}
            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="Preview QR"
          >
            <Eye size={16} />
          </button>
          {qrCodeUrl && (
            <a
              href={qrCodeUrl}
              download={`${couponCode}.png`}
              className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
              title="Download QR"
            >
              <Download size={16} />
            </a>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4 relative max-w-sm w-full mx-4">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
            <h3 className="font-semibold text-gray-800 text-lg">QR Code Preview</h3>
            <div className="p-4 bg-white border-2 border-gray-100 rounded-xl shadow-inner">
              <QRCodeSVG value={verifyUrl} size={220} level="H" includeMargin />
            </div>
            <div className="text-center">
              <p className="font-mono font-bold text-gray-800 text-lg tracking-wider">
                {couponCode}
              </p>
              <p className="text-xs text-gray-400 mt-1 break-all">{verifyUrl}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
