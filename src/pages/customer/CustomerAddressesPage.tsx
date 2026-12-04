import React, { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Plus } from 'lucide-react';
import type { CustomerAddress } from '../../types/dairy';
import { loadStoredAddresses, saveStoredAddresses } from '../../utils/addressesStorage';

export function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<CustomerAddress[]>(loadStoredAddresses);
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');
  const [gateNote, setGateNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    saveStoredAddresses(addresses);
  }, [addresses]);

  const setDefault = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !street.trim()) {
      setFormError('Please enter both an address label and a street address.');
      return;
    }
    const newAddr: CustomerAddress = {
      id: `addr-${Date.now()}`,
      label: label.trim(),
      recipient: 'Ananya Deshmukh',
      street: street.trim(),
      neighborhood: 'North Ridge',
      cityPostal: 'Greenfield, 94112',
      gateInstructions: gateNote.trim() || 'Place in insulated porch milk crate.',
      isDefault: false,
    };
    setAddresses((prev) => [...prev, newAddr]);
    setLabel('');
    setStreet('');
    setGateNote('');
    setFormError(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
        <div>
          <h1 className="text-2xl font-semibold text-[#11382B]">Delivery Addresses</h1>
          <p className="mt-1 text-sm text-[#52665C]">
            Manage doorstep drop points and quiet morning gate instructions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1F8A4C] text-white text-xs font-medium hover:bg-[#176D3B] cursor-pointer whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Address</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          noValidate
          className="bg-white border border-[#E5DFD3] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[#11382B] font-sans">New Drop-Off Address</h2>
          {formError && (
            <div
              className="p-3 rounded-lg bg-[#FEF7F5] border border-[#F3D2CA] text-xs text-[#B91C1C]"
              role="alert"
            >
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-label" className="block text-xs font-medium text-[#11382B]">
                Address Label
              </label>
              <input
                id="addr-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Studio or Cabin"
                className="mt-1 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="addr-street" className="block text-xs font-medium text-[#11382B]">
                Street Address
              </label>
              <input
                id="addr-street"
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="128 Meadow View Rd"
                className="mt-1 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="addr-gate" className="block text-xs font-medium text-[#11382B]">
              Morning Gate & Milk Box Instructions
            </label>
            <input
              id="addr-gate"
              type="text"
              value={gateNote}
              onChange={(e) => setGateNote(e.target.value)}
              placeholder="Leave in insulated box beside side door."
              className="mt-1 w-full px-3.5 py-2 rounded-lg border border-[#D8D1C4] text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#11382B] text-white text-xs font-medium hover:bg-[#0A221A] cursor-pointer"
            >
              Save Address
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-[#D8D1C4] text-xs font-medium text-[#52665C] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="bg-white border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#1F8A4C]" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-[#11382B] font-sans">{addr.label}</h2>
                </div>
                {addr.isDefault && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#176D3B]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Default Drop
                  </span>
                )}
              </div>

              <p className="mt-2.5 text-sm font-medium text-[#11382B]">{addr.recipient}</p>
              <p className="text-sm text-[#4A5E54]">{addr.street}</p>
              <p className="text-xs text-[#52665C]">
                {addr.neighborhood} · {addr.cityPostal}
              </p>

              <p className="mt-3 pt-3 border-t border-[#F3EFE6] text-xs text-[#4A5E54]">
                <span className="font-medium text-[#11382B]">Drop note:</span>{' '}
                {addr.gateInstructions}
              </p>
            </div>

            {!addr.isDefault && (
              <div>
                <button
                  type="button"
                  onClick={() => setDefault(addr.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] text-xs font-medium text-[#11382B] hover:bg-[#EFEAE0] cursor-pointer"
                >
                  Set as Default Address
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
