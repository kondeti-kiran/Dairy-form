import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, RefreshCw, Truck } from 'lucide-react';
import { HERO_MEDIA } from '../../data/mockDairyData';
import { MediaFrame } from '../../components/ui/MediaFrame';

const PARTNER_FARMS = [
  {
    name: 'Meadowbrook Pasture Co-op',
    region: 'North Valley · 18 miles from hub',
    specialty: 'Rotational grass-fed Holstein & Guernsey whole milk',
  },
  {
    name: 'Clover Ridge Heritage Herd',
    region: 'East Ridge · 24 miles from hub',
    specialty: 'DNA-verified A2 Gir cow dairy & cultured buttermilk',
  },
  {
    name: 'Riverbend Dairy Commons',
    region: 'River Basin · 14 miles from hub',
    specialty: 'High-butterfat farm buffalo milk',
  },
  {
    name: 'Oak Hollow Jersey Dairy',
    region: 'Oak Hollow · 29 miles from hub',
    specialty: 'Single-herd Jersey cream-top reserve',
  },
];

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Editorial Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium text-[#1F8A4C]">Our Story & Cooperative Model</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#11382B] tracking-tight">
            Built to bring honest, traceable morning milk back to neighborhood doorsteps.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#4A5E54] leading-relaxed">
            Milk Team connects regional family dairy farms directly with households through a
            single-night cold-chain network. By eliminating multi-week warehouse transit and
            single-use plastic cartons, we deliver richer taste and fairer farm-gate pricing.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors"
            >
              <span>Browse Morning Milk</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] text-[#11382B] text-sm font-medium hover:bg-[#F3EFE6] transition-colors"
            >
              <span>Partner With Us</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E5DFD3]">
            <MediaFrame
              src={HERO_MEDIA.morningTable}
              alt="Milk Team glass bottles overlooking pasture"
              aspectClass="aspect-[16/10]"
            />
          </div>
        </div>
      </section>

      {/* Operating Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-6">
          <Leaf className="w-5 h-5 text-[#1F8A4C]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[#11382B] font-sans">
            Pasture-First Herd Care
          </h2>
          <p className="mt-2 text-sm text-[#4A5E54] leading-relaxed">
            Partner farms maintain open-grazing schedules, balanced mineral forage, and veterinary
            audits with zero routine growth hormones.
          </p>
        </div>

        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-6">
          <RefreshCw className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[#11382B] font-sans">
            Closed-Loop Glass Bottles
          </h2>
          <p className="mt-2 text-sm text-[#4A5E54] leading-relaxed">
            Every glass bottle averages 35 reuse cycles. Drivers collect rinsed empties on the next
            morning drop for high-pressure thermal sanitization.
          </p>
        </div>

        <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl p-6">
          <Truck className="w-5 h-5 text-[#11382B]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[#11382B] font-sans">
            Pre-Sunrise Neighborhood Routes
          </h2>
          <p className="mt-2 text-sm text-[#4A5E54] leading-relaxed">
            Dedicated route captains serve fixed neighborhoods between 5:30 AM and 7:30 AM,
            honoring quiet gate instructions and insulated porch boxes.
          </p>
        </div>
      </section>

      {/* Partner Farms */}
      <section>
        <div className="pb-6 border-b border-[#E5DFD3]">
          <p className="text-xs font-medium text-[#1F8A4C]">Sourcing Cooperative</p>
          <h2 className="mt-1 text-2xl font-semibold text-[#11382B]">Partner Dairy Farms</h2>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {PARTNER_FARMS.map((farm) => (
            <div
              key={farm.name}
              className="bg-white border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-[#52665C]">{farm.region}</p>
                <h3 className="mt-1 text-base font-semibold text-[#11382B] font-sans">
                  {farm.name}
                </h3>
                <p className="mt-2 text-sm text-[#4A5E54]">{farm.specialty}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
