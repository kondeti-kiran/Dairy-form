import React, { useState } from 'react';
import { CheckCircle2, Moon, Sun } from 'lucide-react';
import { DELIVERY_SLOTS_BY_PERIOD, type DeliveryPeriod } from '../../context/CartContext';

export function CustomerProfilePage() {
  const [name, setName] = useState('Ananya Deshmukh');
  const [email, setEmail] = useState('ananya.d@example.com');
  const [phone, setPhone] = useState('+1 (555) 234-8910');
  const [period, setPeriod] = useState<DeliveryPeriod>('Morning');
  const [slot, setSlot] = useState<string>(DELIVERY_SLOTS_BY_PERIOD.Morning[0]);
  const [quietDrop, setQuietDrop] = useState(true);
  const [saved, setSaved] = useState(false);

  const handlePeriodChange = (nextPeriod: DeliveryPeriod) => {
    setPeriod(nextPeriod);
    setSlot(DELIVERY_SLOTS_BY_PERIOD[nextPeriod][0]);
    setSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="pb-5 border-b border-[#E5DFD3]">
        <h1 className="text-2xl font-semibold text-[#11382B]">Household Profile</h1>
        <p className="mt-1 text-sm text-[#52665C]">
          Manage morning or evening delivery preferences and returnable glass bottle balance.
        </p>
      </div>

      <div className="bg-white border border-[#E5DFD3] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-[#52665C]">Subscription Plan</p>
          <p className="mt-1 text-sm font-semibold text-[#11382B]">Daily {period} Plan</p>
        </div>
        <div>
          <p className="text-xs text-[#52665C]">Assigned Route</p>
          <p className="mt-1 text-sm font-semibold text-[#11382B] font-mono">R-04 North Ridge</p>
        </div>
        <div>
          <p className="text-xs text-[#52665C]">Glass Bottles Held</p>
          <p className="mt-1 text-sm font-semibold text-[#1F8A4C] font-mono tabular-nums">
            4 bottles
          </p>
        </div>
      </div>

      {saved && (
        <div
          className="p-3.5 rounded-xl bg-[#F2F7F4] border border-[#BBF7D0] text-xs text-[#176D3B] flex items-center gap-2"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Preferences updated: {period} shift ({slot}).
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E5DFD3] rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cust-name" className="block text-xs font-medium text-[#11382B]">
              Full Name
            </label>
            <input
              id="cust-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B]"
            />
          </div>
          <div>
            <label htmlFor="cust-phone" className="block text-xs font-medium text-[#11382B]">
              Mobile Number
            </label>
            <input
              id="cust-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cust-email" className="block text-xs font-medium text-[#11382B]">
              Email Address
            </label>
            <input
              id="cust-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSaved(false);
              }}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#11382B]">Preferred Shift</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(['Morning', 'Evening'] as DeliveryPeriod[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePeriodChange(p)}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                    period === p
                      ? 'bg-[#11382B] text-white border-[#11382B]'
                      : 'bg-[#FAF8F4] text-[#11382B] border-[#D8D1C4]'
                  }`}
                >
                  {p === 'Morning' ? (
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{p}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="cust-slot" className="block text-xs font-medium text-[#11382B]">
            Preferred {period} Window
          </label>
          <select
            id="cust-slot"
            value={slot}
            onChange={(e) => {
              setSlot(e.target.value);
              setSaved(false);
            }}
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B]"
          >
            {DELIVERY_SLOTS_BY_PERIOD[period].map((windowOption) => (
              <option key={windowOption} value={windowOption}>
                {windowOption}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#11382B] cursor-pointer">
          <input
            type="checkbox"
            checked={quietDrop}
            onChange={(e) => {
              setQuietDrop(e.target.checked);
              setSaved(false);
            }}
            className="w-4 h-4 accent-[#1F8A4C] rounded"
          />
          <span>Quiet doorstep drop (do not ring doorbell before 7:00 AM)</span>
        </label>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] cursor-pointer"
        >
          Save Preferences
        </button>
      </form>
    </div>
  );
}
