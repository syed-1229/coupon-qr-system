import React, { useState } from 'react';
import { CheckCircle, XCircle, Search, QrCode, RotateCcw } from 'lucide-react';
import { verifyService } from '../services/verify.service';
import { VerifyResult } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { formatDate } from '../utils/date';

type CheckMode = 'check' | 'use';

export const VerifyCoupon: React.FC = () => {
  const [couponCode, setCouponCode] = useState('');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<CheckMode>('check');
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setIsLoading(true);
    setResult(null);
    setError('');

    try {
      let res: VerifyResult;
      if (mode === 'check') {
        res = await verifyService.checkCoupon(code);
      } else {
        res = await verifyService.verifyCoupon(code);
      }
      setResult(res);
    } catch {
      setError('Failed to connect to verification server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCouponCode('');
    setResult(null);
    setError('');
  };

  const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Mode Toggle */}
      <div className="bg-white rounded-xl border border-gray-200 p-1.5 shadow-sm inline-flex">
        <button
          onClick={() => setMode('check')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'check'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Check Only
        </button>
        <button
          onClick={() => setMode('use')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'use'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Verify & Use
        </button>
      </div>

      {mode === 'use' && (
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-700">
          <XCircle size={16} />
          <span><strong>Verify & Use</strong> mode will mark the coupon as USED permanently.</span>
        </div>
      )}

      {/* Input Form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <QrCode size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800">Coupon Verification</h2>
            <p className="text-xs text-gray-400">
              {mode === 'check' ? 'Check coupon status without using it' : 'Scan or enter to mark as used'}
            </p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code (e.g. OFFER00001)"
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl font-mono text-lg font-bold text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 transition-colors uppercase tracking-widest"
              autoFocus
              autoComplete="off"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading || !couponCode.trim()}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  {mode === 'check' ? 'Check Coupon' : 'Verify & Use'}
                </>
              )}
            </button>
            {(result || couponCode) && (
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-3 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 transition-colors"
                title="Reset"
              >
                <RotateCcw size={18} />
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            <XCircle size={16} />
            {error}
          </div>
        )}
      </div>

      {/* Result Display */}
      {result && (
        <div
          className={`rounded-2xl border-2 p-6 shadow-lg transition-all animate-slide-up ${
            result.valid
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-red-300 bg-red-50'
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                result.valid ? 'bg-emerald-100' : 'bg-red-100'
              }`}
            >
              {result.valid ? (
                <CheckCircle size={30} className="text-emerald-600" />
              ) : (
                <XCircle size={30} className="text-red-600" />
              )}
            </div>
            <div className="flex-1">
              <h3
                className={`text-2xl font-bold ${
                  result.valid ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {result.valid ? 'VALID' : 'INVALID'}
              </h3>
              <p className={`text-sm mt-1 ${result.valid ? 'text-emerald-600' : 'text-red-600'}`}>
                {result.message}
              </p>

              {result.couponCode && (
                <div className="mt-3 space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Code:</span>
                    <span className="font-mono font-bold text-gray-800 bg-white px-2 py-0.5 rounded border">
                      {result.couponCode}
                    </span>
                  </div>
                  {result.campaignName && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Campaign:</span>
                      <span className="text-gray-700">{result.campaignName}</span>
                    </div>
                  )}
                  {result.status && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Status:</span>
                      <span className="capitalize font-medium text-gray-700">{result.status}</span>
                    </div>
                  )}
                  {result.usedAt && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Used at:</span>
                      <span className="text-gray-700">
                        {formatDate(result.usedAt, 'MMM d, yyyy HH:mm:ss')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* QR Preview for valid coupon */}
            {result.valid && result.couponCode && (
              <div className="flex-shrink-0 p-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                <QRCodeSVG
                  value={`${BASE_URL}/api/verify/${result.couponCode}`}
                  size={80}
                  level="H"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scan Log note */}
      <div className="text-center text-xs text-gray-400 mt-4">
        All verification attempts are logged for fraud detection.
        View logs in <a href="/scan-logs" className="text-blue-500 hover:underline">Scan Logs</a>.
      </div>
    </div>
  );
};
