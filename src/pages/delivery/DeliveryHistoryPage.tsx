import { DELIVERY_HISTORY } from '../../data/mockDairyData';
import { StatusText } from '../../components/ui/StatusText';

export function DeliveryHistoryPage() {
  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E5DFD3]">
        <h1 className="text-2xl font-semibold text-[#11382B]">Delivery Shift History</h1>
        <p className="mt-1 text-sm text-[#52665C]">
          Completed morning shifts, bottle return counts, and on-time drop percentages.
        </p>
      </div>

      <div className="bg-white border border-[#E5DFD3] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#E5DFD3] bg-[#FAF8F4] text-xs font-medium text-[#52665C]">
              <th className="py-3 px-4">Shift ID</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Route</th>
              <th className="py-3 px-4 text-right">Stops</th>
              <th className="py-3 px-4 text-right">Delivered</th>
              <th className="py-3 px-4 text-right">Empties Returned</th>
              <th className="py-3 px-4 text-right">On-Time</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EFE6] text-sm">
            {DELIVERY_HISTORY.map((shift) => (
              <tr key={shift.shiftId} className="hover:bg-[#FAF8F4]/70">
                <td className="py-3 px-4 font-mono text-xs font-medium text-[#11382B]">
                  {shift.shiftId}
                </td>
                <td className="py-3 px-4 text-xs text-[#11382B]">{shift.date}</td>
                <td className="py-3 px-4 text-xs text-[#52665C]">{shift.routeCode}</td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                  {shift.stopsCompleted} / {shift.totalStops}
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                  {shift.bottlesDelivered}
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                  {shift.emptyBottlesCollected}
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs font-medium text-[#176D3B] tabular-nums">
                  {shift.onTimeRate}
                </td>
                <td className="py-3 px-4">
                  <StatusText status="Delivered" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
