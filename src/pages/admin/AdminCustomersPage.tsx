import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ADMIN_CUSTOMERS } from '../../data/mockDairyData';
import { StatusText } from '../../components/ui/StatusText';
import { EmptyState } from '../../components/ui/DataStateView';

export function AdminCustomersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Paused'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ADMIN_CUSTOMERS.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.zone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E5DFD3]">
        <h1 className="text-2xl font-semibold text-[#11382B]">Household Subscribers</h1>
        <p className="mt-1 text-sm text-[#52665C]">
          Directory of active milk delivery plans, route zones, and glass bottle balances.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="w-4 h-4 text-[#52665C] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or zone..."
            aria-label="Search customers"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#FAF8F4] rounded-lg border border-[#E5DFD3] self-start">
          {(['All', 'Active', 'Paused'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-[#11382B] shadow-xs'
                  : 'text-[#52665C] hover:text-[#11382B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No subscribers match your search"
          description="Clear search filters to inspect all household accounts."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Subscriber</th>
                <th className="py-3 px-4">Zone</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4 text-right">Bottles Held</th>
                <th className="py-3 px-4 text-right">Monthly Spend</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE6] text-sm">
              {filtered.map((customer) => (
                <tr key={customer.id} className="hover:bg-[#FAF8F4]/70">
                  <td className="py-3 px-4 font-mono text-xs text-[#52665C]">{customer.id}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#11382B]">{customer.name}</p>
                    <p className="text-xs text-[#52665C]">{customer.email}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4A5E54]">{customer.zone}</td>
                  <td className="py-3 px-4 text-xs text-[#11382B]">{customer.planType}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {customer.bottlesHeld}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-medium text-[#11382B] tabular-nums">
                    ${customer.monthlySpend.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={customer.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
