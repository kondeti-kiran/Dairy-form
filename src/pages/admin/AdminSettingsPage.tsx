import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useOrders } from '../../context/OrdersContext';
import { AdminUpiQrScanner } from '../../components/ui/AdminUpiQrScanner';

export function AdminSettingsPage() {
  const { adminUpiConfig, updateAdminUpiConfig } = useOrders();
  const [hubName, setHubName] = useState('Greenfield Creamery & Cold Hub');
  const [cutoffTime, setCutoffTime] = useState('21:30');
  const [targetTemp, setTargetTemp] = useState('3.2');
  const [bottleDeposit, setBottleDeposit] = useState('0.00');
  const [merchantName, setMerchantName] = useState(adminUpiConfig.merchantName);
  const [upiId, setUpiId] = useState(adminUpiConfig.upiId);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantName.trim() || !upiId.trim()) {
      setError('Merchant display name and Admin UPI ID are required.');
      setSaved(false);
      return;
    }
    setError(null);
    updateAdminUpiConfig({ merchantName: merchantName.trim(), upiId: upiId.trim() });
    setSaved(true);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-5 border-b border-[#E5DFD3]">
        <h1 className="text-2xl font-semibold text-[#11382B]">Plant & Payment Settings</h1>
        <p className="mt-1 text-sm text-[#52665C]">
          Configure regional hub defaults, cold-vault targets, and the Admin UPI QR Scanner shown to
          customers during online payment.
        </p>
      </div>

      {error && (
        <div
          className="p-3.5 rounded-xl bg-[#FEF7F5] border border-[#F3D2CA] text-xs text-[#B91C1C]"
          role="alert"
        >
          {error}
        </div>
      )}

      {saved && (
        <div
          className="p-3.5 rounded-xl bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center gap-2"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Plant and Admin UPI QR settings updated.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        noValidate
        className="bg-white border border-[#E5DFD3] rounded-xl p-6 space-y-6"
      >
        <div>
          <label htmlFor="hub-name" className="block text-xs font-medium text-[#11382B]">
            Creamery Hub Name
          </label>
          <input
            id="hub-name"
            type="text"
            value={hubName}
            onChange={(e) => {
              setHubName(e.target.value);
              setSaved(false);
            }}
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cutoff-time" className="block text-xs font-medium text-[#11382B]">
              Next-Day Order Cutoff
            </label>
            <input
              id="cutoff-time"
              type="time"
              value={cutoffTime}
              onChange={(e) => {
                setCutoffTime(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
            />
          </div>

          <div>
            <label htmlFor="target-temp" className="block text-xs font-medium text-[#11382B]">
              Cold Vault Target (°C)
            </label>
            <input
              id="target-temp"
              type="text"
              value={targetTemp}
              onChange={(e) => {
                setTargetTemp(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
            />
          </div>

          <div>
            <label htmlFor="bottle-deposit" className="block text-xs font-medium text-[#11382B]">
              Bottle Deposit ($)
            </label>
            <input
              id="bottle-deposit"
              type="text"
              value={bottleDeposit}
              onChange={(e) => {
                setBottleDeposit(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-[#E5DFD3] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#11382B] font-sans">
              Admin Online Payment & UPI Scanner
            </h2>
            <p className="text-xs text-[#52665C] mt-0.5">
              Displayed to customers who select Online Payment (PhonePe, Google Pay, or QR Scan)
              after confirming an order.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="merchant-name" className="block text-xs font-medium text-[#11382B]">
                Merchant Display Name
              </label>
              <input
                id="merchant-name"
                type="text"
                value={merchantName}
                onChange={(e) => {
                  setMerchantName(e.target.value);
                  setSaved(false);
                }}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
              />
            </div>

            <div>
              <label htmlFor="admin-upi-id" className="block text-xs font-medium text-[#11382B]">
                Admin UPI ID
              </label>
              <input
                id="admin-upi-id"
                type="text"
                value={upiId}
                onChange={(e) => {
                  setUpiId(e.target.value);
                  setSaved(false);
                }}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm font-mono text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
              />
            </div>
          </div>

          <AdminUpiQrScanner
            upiId={upiId || adminUpiConfig.upiId}
            merchantName={merchantName || adminUpiConfig.merchantName}
            showAppButtons={false}
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
