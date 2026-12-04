import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-mono text-[#1F8A4C]">404 · Route Not Found</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#11382B]">
        This dairy route does not exist
      </h1>
      <p className="mt-2 text-sm text-[#4A5E54] max-w-md">
        The page you requested could not be found. Return to the Milk Team homepage or jump
        directly into a portal shell.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>
        <Link
          to="/products"
          className="px-4 py-2.5 rounded-lg border border-[#D8D1C4] text-sm font-medium text-[#11382B] hover:bg-[#FAF8F4]"
        >
          Browse Milk Products
        </Link>
      </div>
    </div>
  );
}
