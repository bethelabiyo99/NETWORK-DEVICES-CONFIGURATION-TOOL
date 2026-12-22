import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { BrandProfile, DeviceProfile } from '../types/network';

interface BrandsMatrixViewProps {
  brands: BrandProfile[];
  devices: DeviceProfile[];
  onInspectBrand: (brandId: string) => void;
}

export function BrandsMatrixView({
  brands,
  devices,
  onInspectBrand,
}: BrandsMatrixViewProps) {
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState('all');

  const publishedBrands = useMemo(
    () => brands.filter((b) => b.published),
    [brands],
  );

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedBrands.filter((brand) => {
      if (
        envFilter !== 'all' &&
        !brand.bestFitEnvironments.some((e) => e.toLowerCase().includes(envFilter))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        brand.name.toLowerCase().includes(q) ||
        brand.osFamily.toLowerCase().includes(q) ||
        brand.managementModel.toLowerCase().includes(q) ||
        brand.licensingModel.toLowerCase().includes(q) ||
        brand.summary.toLowerCase().includes(q)
      );
    });
  }, [publishedBrands, search, envFilter]);

  const countByBrand = useMemo(() => {
    const map = new Map<string, { ap: number; sw: number; rt: number }>();
    for (const dev of devices.filter((d) => d.published)) {
      const curr = map.get(dev.brandId) ?? { ap: 0, sw: 0, rt: 0 };
      if (dev.category === 'access-point') curr.ap += 1;
      if (dev.category === 'switch') curr.sw += 1;
      if (dev.category === 'router') curr.rt += 1;
      map.set(dev.brandId, curr);
    }
    return map;
  }, [devices]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-emerald-950/10 pb-5">
        <div>
          <p className="text-xs text-[#4C6556]">
            Vendor Architecture Comparison · {publishedBrands.length} Seeded Networking Ecosystems
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#102318] mt-1 text-balance">
            Multi-Vendor Brands Matrix
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B8575]" />
            <input
              type="search"
              aria-label="Filter networking vendors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search OS, licensing, vendor..."
              className="w-60 rounded-md border border-emerald-950/15 bg-white pl-9 pr-3 py-2 text-xs text-[#102318] placeholder:text-[#789182] focus:border-green-600 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter vendors by best-fit environment"
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            className="rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
          >
            <option value="all">All Environments</option>
            <option value="campus">Campus/Enterprise</option>
            <option value="branch">Branch Office</option>
            <option value="hospitality">Hospitality/Retail</option>
            <option value="warehouse">Warehouse/Industrial</option>
            <option value="isp">ISP/Edge</option>
          </select>
        </div>
      </div>

      {/* High-Density Comparison Table */}
      <div className="rounded-lg border border-emerald-950/10 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-950/10 bg-[#F3F8F5] text-[#4C6556]">
                <th className="py-3 pl-5 pr-3 font-medium">Vendor</th>
                <th className="py-3 px-3 font-medium">OS &amp; CLI Dialect</th>
                <th className="py-3 px-3 font-medium">Management Architecture</th>
                <th className="py-3 px-3 font-medium">Licensing Model</th>
                <th className="py-3 px-3 font-medium">Best-Fit Environments</th>
                <th className="py-3 px-3 font-medium text-right">Seeded Profiles</th>
                <th className="py-3 pl-3 pr-5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-950/8">
              {filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#546E5F]">
                    No vendors matched your current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredBrands.map((brand) => {
                  const counts = countByBrand.get(brand.id) ?? { ap: 0, sw: 0, rt: 0 };
                  return (
                    <tr
                      key={brand.id}
                      className="hover:bg-[#F7FBF8] transition-colors align-top"
                    >
                      <td className="py-4 pl-5 pr-3 max-w-[240px]">
                        <p className="font-display text-sm font-semibold text-[#102318]">
                          {brand.name}
                        </p>
                        <p className="text-[11px] text-[#546E5F] mt-1 leading-relaxed">
                          {brand.summary}
                        </p>
                      </td>
                      <td className="py-4 px-3 font-mono text-[#1E3A2B] whitespace-nowrap">
                        {brand.osFamily}
                      </td>
                      <td className="py-4 px-3 text-[#2B4436] max-w-[200px]">
                        {brand.managementModel}
                      </td>
                      <td className="py-4 px-3 text-[#2B4436] max-w-[200px]">
                        {brand.licensingModel}
                      </td>
                      <td className="py-4 px-3 text-[#2B4436]">
                        {brand.bestFitEnvironments.join(' · ')}
                      </td>
                      <td className="py-4 px-3 text-right font-mono tabular-nums text-[#2B4436] whitespace-nowrap">
                        AP {counts.ap} · SW {counts.sw} · RT {counts.rt}
                      </td>
                      <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectBrand(brand.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-green-700/30 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800 hover:bg-green-700 hover:text-white transition-colors"
                        >
                          <span>Configure</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
