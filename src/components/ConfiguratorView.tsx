import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  ListChecks,
  Monitor,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  BrandProfile,
  ConfigParameters,
  ConfigPlaybook,
  DeviceCategory,
  DeviceProfile,
} from '../types/network';
import {
  buildFullPlaybookCli,
  buildRunbookJson,
  buildRunbookText,
  computeLineDiff,
  DEFAULT_CONFIG_PARAMS,
  injectConfigParameters,
  validateConfigParameters,
} from '../utils/configEngine';
import { getFallbackApAdminUi } from '../data/apAdminUiWalkthroughs';
import { HardwareMediaCard } from './HardwareMediaCard';

interface ConfiguratorViewProps {
  brands: BrandProfile[];
  devices: DeviceProfile[];
  playbooks: ConfigPlaybook[];
  initialBrandFilter?: string;
  focusedDeviceIds?: string[];
  onClearFocusedDevices?: () => void;
}

const CATEGORY_TABS: { id: 'all' | DeviceCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'access-point', label: 'Access Points' },
  { id: 'switch', label: 'Switches' },
  { id: 'router', label: 'Routers' },
];

function formatCategoryLabel(cat: DeviceCategory): string {
  if (cat === 'access-point') return 'Access Point';
  if (cat === 'switch') return 'Managed Switch';
  return 'Edge Router';
}

function stripLeadingIndex(title: string): string {
  return title.replace(/^\d+\.\s*/, '');
}

export function ConfiguratorView({
  brands,
  devices,
  playbooks,
  initialBrandFilter = 'all',
  focusedDeviceIds = [],
  onClearFocusedDevices,
}: ConfiguratorViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DeviceCategory>('all');
  const [brandFilter, setBrandFilter] = useState<string>(initialBrandFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'phases' | 'combined' | 'diff'>('phases');
  const [params, setParams] = useState<ConfigParameters>(DEFAULT_CONFIG_PARAMS);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [completedPhases, setCompletedPhases] = useState<Record<string, boolean>>({});
  const [showParameterizer, setShowParameterizer] = useState(true);
  const [stepDisplayMode, setStepDisplayMode] = useState<'all' | 'ui-only' | 'cli-only'>('all');

  useEffect(() => {
    setBrandFilter(initialBrandFilter);
  }, [initialBrandFilter]);

  const publishedDevices = useMemo(
    () => devices.filter((d) => d.published),
    [devices],
  );

  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedDevices.filter((dev) => {
      if (focusedDeviceIds.length > 0 && !focusedDeviceIds.includes(dev.id)) {
        return false;
      }
      if (categoryFilter !== 'all' && dev.category !== categoryFilter) {
        return false;
      }
      if (brandFilter !== 'all' && dev.brandId !== brandFilter) {
        return false;
      }
      if (!q) return true;
      return (
        dev.model.toLowerCase().includes(q) ||
        dev.brandName.toLowerCase().includes(q) ||
        dev.sku.toLowerCase().includes(q) ||
        dev.interfacesSummary.toLowerCase().includes(q) ||
        dev.wifiStandard.toLowerCase().includes(q) ||
        dev.poeStandard.toLowerCase().includes(q) ||
        (dev.features ?? []).some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [publishedDevices, focusedDeviceIds, categoryFilter, brandFilter, searchQuery]);

  const activeDevice = useMemo(() => {
    if (filteredDevices.length === 0) return null;
    const found = filteredDevices.find((d) => d.id === selectedDeviceId);
    return found ?? filteredDevices[0];
  }, [filteredDevices, selectedDeviceId]);

  const activePlaybook = useMemo(() => {
    if (!activeDevice) return null;
    return (
      playbooks.find((pb) => pb.id === activeDevice.playbookId) ??
      playbooks.find((pb) => pb.deviceId === activeDevice.id) ??
      null
    );
  }, [activeDevice, playbooks]);

  useEffect(() => {
    if (activePlaybook) {
      setParams(activePlaybook.defaultParams);
      setStepDisplayMode('all');
    }
  }, [activePlaybook?.id]);

  const fallbackApUi = useMemo(() => {
    if (!activeDevice || activeDevice.category !== 'access-point') return null;
    return getFallbackApAdminUi(activeDevice.model, activeDevice.brandName);
  }, [activeDevice]);

  const hasAdminUiGuide = useMemo(() => {
    if (!activeDevice || !activePlaybook) return false;
    if (activeDevice.category === 'access-point') return true;
    return activePlaybook.phases.some(
      (phase) => Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length > 0,
    );
  }, [activeDevice, activePlaybook]);

  const activeAdminUiPortal = useMemo(() => {
    if (!activePlaybook) return '';
    const explicitPortal = activePlaybook.phases.find((p) => p.adminUiPortal)?.adminUiPortal;
    return explicitPortal || fallbackApUi?.portalName || '';
  }, [activePlaybook, fallbackApUi]);

  const validationIssues = useMemo(() => validateConfigParameters(params), [params]);
  const errorCount = validationIssues.filter((i) => i.severity === 'error').length;
  const warningCount = validationIssues.filter((i) => i.severity === 'warning').length;

  const combinedCli = useMemo(() => {
    if (!activePlaybook) return '';
    return buildFullPlaybookCli(activePlaybook, params);
  }, [activePlaybook, params]);

  const baselineCli = useMemo(() => {
    if (!activePlaybook) return '';
    return buildFullPlaybookCli(activePlaybook, activePlaybook.defaultParams);
  }, [activePlaybook]);

  const diffLines = useMemo(
    () => computeLineDiff(baselineCli, combinedCli),
    [baselineCli, combinedCli],
  );

  const changedLineCount = useMemo(
    () => diffLines.filter((l) => l.type !== 'unchanged').length,
    [diffLines],
  );

  const completedPhaseCount = useMemo(() => {
    if (!activePlaybook) return 0;
    return activePlaybook.phases.filter(
      (phase) => Boolean(completedPhases[`${activePlaybook.id}-${phase.phaseKey}`]),
    ).length;
  }, [activePlaybook, completedPhases]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTxt = () => {
    if (!activeDevice || !activePlaybook) return;
    const text = buildRunbookText(activeDevice, activePlaybook, params);
    triggerDownload(
      `${activeDevice.id}-${params.hostname.toLowerCase()}-runbook.txt`,
      text,
      'text/plain;charset=utf-8',
    );
  };

  const handleDownloadJson = () => {
    if (!activeDevice || !activePlaybook) return;
    const json = buildRunbookJson(activeDevice, activePlaybook, params);
    triggerDownload(
      `${activeDevice.id}-${params.hostname.toLowerCase()}-runbook.json`,
      json,
      'application/json;charset=utf-8',
    );
  };

  const updateParam = <K extends keyof ConfigParameters>(
    key: K,
    value: ConfigParameters[K],
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const toggleCheckStep = (stepId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const togglePhaseComplete = (phaseKeyId: string) => {
    setCompletedPhases((prev) => ({ ...prev, [phaseKeyId]: !prev[phaseKeyId] }));
  };

  const jumpToStep = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6">
      {/* Workspace Header Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-emerald-950/10 pb-5 mb-6">
        <div>
          <p className="text-xs text-[#4C6556]">
            Multi-Vendor Hardware Catalog · {publishedDevices.length} Published Profiles · {brands.filter((b) => b.published).length} Vendors
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#102318] mt-1 text-balance">
            Optimum-Performance Hardware Configurator
          </h1>
        </div>

        {/* Category Segmented Controls */}
        <div
          role="tablist"
          aria-label="Filter hardware by category"
          className="inline-flex flex-nowrap overflow-x-auto max-w-full items-center gap-1 rounded-lg border border-emerald-950/10 bg-[#ECF5EF] p-1 self-start md:self-auto"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-green-700 text-white shadow-xs'
                    : 'text-[#335040] hover:text-[#102318] hover:bg-white/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Recommended Stack Banner */}
      {focusedDeviceIds.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-green-700/25 bg-green-50 px-4 py-3 text-xs text-green-950">
          <span>
            Showing {filteredDevices.length} recommended hardware devices transferred from the Infrastructure Sizing Engine.
          </span>
          {onClearFocusedDevices && (
            <button
              type="button"
              onClick={onClearFocusedDevices}
              className="inline-flex items-center gap-1.5 text-green-800 hover:text-green-950 font-semibold whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Show Full Catalog</span>
            </button>
          )}
        </div>
      )}

      {/* Main Split Layout: Left Hardware Directory + Right Configuration Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Directory Column */}
        <aside
          aria-label="Hardware catalog directory"
          className="lg:col-span-4 xl:col-span-3 rounded-lg border border-emerald-950/10 bg-white overflow-hidden no-print"
        >
          <div className="p-3.5 space-y-3 border-b border-emerald-950/10 bg-[#F9FCFA]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B8575]" />
              <input
                type="search"
                aria-label="Search hardware models, vendors, features, or specs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model, feature, Wi-Fi 7, PoE..."
                className="w-full rounded-md border border-emerald-950/15 bg-white pl-9 pr-3 py-2 text-xs text-[#102318] placeholder:text-[#789182] focus:border-green-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="vendor-select-filter" className="sr-only">
                Filter by vendor
              </label>
              <select
                id="vendor-select-filter"
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
              >
                <option value="all">All Vendors ({brands.filter((b) => b.published).length})</option>
                {brands
                  .filter((b) => b.published)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="max-h-[260px] lg:max-h-[680px] overflow-y-auto divide-y divide-emerald-950/8">
            {filteredDevices.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm font-medium text-[#102318]">No matching hardware</p>
                <p className="text-xs text-[#546E5F]">
                  Broaden your search query or reset the vendor/category filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('all');
                    setBrandFilter('all');
                    setSearchQuery('');
                    onClearFocusedDevices?.();
                  }}
                  className="rounded-md border border-emerald-950/15 bg-[#F6FAF7] px-3 py-1.5 text-xs font-medium text-[#102318] hover:bg-green-50"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredDevices.map((dev) => {
                const isSelected = activeDevice?.id === dev.id;
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => setSelectedDeviceId(dev.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors focus-visible:outline-none focus-visible:bg-green-50 ${
                      isSelected
                        ? 'bg-green-50 text-[#102318]'
                        : 'hover:bg-[#F5FAF7] text-[#2F483A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#546E5F]">
                      <span className="truncate font-medium">{dev.brandName}</span>
                      <span className="font-mono tabular-nums shrink-0 text-[#5D7768]">
                        ${dev.estimatedPriceUsd.toLocaleString()}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm font-semibold leading-snug ${
                        isSelected ? 'text-green-800' : 'text-[#102318]'
                      }`}
                    >
                      {dev.model}
                    </p>
                    <p className="mt-1 text-xs text-[#4C6556] truncate">
                      {formatCategoryLabel(dev.category)} · {dev.tier} ·{' '}
                      {dev.category === 'switch'
                        ? `${dev.poeBudgetWatts}W PoE`
                        : dev.category === 'access-point'
                          ? dev.wifiStandard.split(' ')[0] + ' ' + (dev.wifiStandard.split(' ')[1] || '')
                          : `${dev.throughputGbps} Gbps`}
                    </p>
                    <p className="mt-1 text-[11px] text-[#647E6E] tabular-nums">
                      {(dev.features ?? []).length} Key Features ·{' '}
                      {dev.category === 'access-point'
                        ? '5 Admin UI + CLI Steps'
                        : '5 Configuration Steps'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Hardware Spec, Features & Step-by-Step Playbook Workbench */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-6">
          {!activeDevice || !activePlaybook ? (
            <div className="rounded-lg border border-emerald-950/10 bg-white p-10 text-center space-y-2">
              <p className="text-base font-medium text-[#102318]">Select a device to inspect its features and setup guide</p>
              <p className="text-sm text-[#4C6556]">
                Choose an access point, managed switch, or edge router from the directory.
              </p>
            </div>
          ) : (
            <>
              {/* Device Header, Specs & Key Features Card */}
              <div className="rounded-lg border border-emerald-950/10 bg-white p-5 space-y-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between border-b border-emerald-950/10 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#546E5F]">
                      <span className="font-semibold text-green-700">{activeDevice.brandName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCategoryLabel(activeDevice.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeDevice.tier} Tier</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#2F483A]">SKU {activeDevice.sku}</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#102318]">
                      {activeDevice.model}
                    </h2>
                    <p className="text-sm text-[#4C6556] max-w-2xl leading-relaxed">
                      {activePlaybook.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="inline-flex items-center gap-1.5 rounded-md bg-green-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export .txt Runbook</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs font-medium text-[#1E3A2B] hover:bg-green-50 hover:border-green-700/30 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileJson className="h-3.5 w-3.5 text-green-700" />
                      <span>Export .json</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs font-medium text-[#1E3A2B] hover:bg-green-50 hover:border-green-700/30 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Printer className="h-3.5 w-3.5 text-green-700" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* 2-Column Hardware Media + Technical Spec Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                  <div className="md:col-span-5">
                    <HardwareMediaCard
                      mediaUrl={activeDevice.mediaUrl}
                      attribution={activeDevice.mediaAttribution}
                      category={activeDevice.category}
                      model={activeDevice.model}
                      brandName={activeDevice.brandName}
                      portCount={activeDevice.portCount}
                      uplinkSpec={activeDevice.uplinkSpec}
                    />
                  </div>

                  <div className="md:col-span-7 flex flex-col justify-between divide-y divide-emerald-950/10 border-t md:border-t-0 md:border-l border-emerald-950/10 pt-4 md:pt-0 md:pl-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3.5">
                      <div>
                        <p className="text-xs text-[#546E5F]">Interfaces &amp; Ports</p>
                        <p className="mt-1 text-sm font-medium text-[#102318]">
                          {activeDevice.interfacesSummary}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#546E5F]">Uplink Architecture</p>
                        <p className="mt-1 font-mono text-sm text-[#102318] tabular-nums">
                          {activeDevice.uplinkSpec}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3.5">
                      <div>
                        <p className="text-xs text-[#546E5F]">PoE Standard / Budget</p>
                        <p className="mt-1 text-sm font-medium text-[#102318]">
                          {activeDevice.poeStandard}
                        </p>
                        {activeDevice.poeBudgetWatts > 0 && (
                          <p className="font-mono text-xs font-semibold text-green-700 tabular-nums mt-0.5">
                            {activeDevice.poeBudgetWatts}W Total Budget
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-[#546E5F]">Throughput / Switching</p>
                        <p className="mt-1 font-mono text-sm font-semibold text-[#102318] tabular-nums">
                          {activeDevice.throughputGbps} Gbps
                        </p>
                        <p className="text-xs text-[#546E5F] mt-0.5">
                          Up to {activeDevice.maxClients.toLocaleString()} clients
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#546E5F]">Form Factor &amp; Est. Price</p>
                        <p className="mt-1 text-sm text-[#102318]">{activeDevice.formFactor}</p>
                        <p className="font-mono text-xs text-[#546E5F] tabular-nums mt-0.5">
                          Est. ${activeDevice.estimatedPriceUsd.toLocaleString()} USD
                        </p>
                      </div>
                    </div>

                    <div className="pt-3.5 space-y-1.5">
                      <p className="text-xs text-[#546E5F]">
                        {activeDevice.wifiStandard
                          ? `RF & Channel Guidance · ${activeDevice.wifiStandard}`
                          : `Engineering Deployment Note · ${activePlaybook.cliDialect}`}
                      </p>
                      <p className="text-xs text-[#2B4436] leading-relaxed">
                        {activeDevice.channelWidthNotes || activeDevice.notes}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dedicated Key Features Section for Every Device */}
                <div className="border-t border-emerald-950/10 pt-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-[#102318]">
                      Key Hardware &amp; Software Features
                    </h3>
                    <span className="text-xs text-[#546E5F] tabular-nums">
                      {(activeDevice.features ?? []).length} Core Capabilities · {activePlaybook.cliDialect}
                    </span>
                  </div>
                  <ul
                    aria-label={`${activeDevice.model} key features`}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5"
                  >
                    {(activeDevice.features ?? []).map((feature, idx) => (
                      <li
                        key={`${activeDevice.id}-feat-${idx}`}
                        className="flex items-start gap-2.5 text-xs text-[#243D30] leading-relaxed"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Interactive Parameterizer */}
              <div className="rounded-lg border border-emerald-950/10 bg-white overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 bg-[#F9FCFA] px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <SlidersHorizontal className="h-4 w-4 text-green-700" />
                    <h3 className="font-display text-sm font-semibold text-[#102318]">
                      Interactive Parameterizer
                    </h3>
                    <span className="text-xs text-[#546E5F]">
                      · Live injection across all {activePlaybook.phases.length} configuration steps
                    </span>
                  </div>
                  <div className="flex items-center gap-3 no-print">
                    <button
                      type="button"
                      onClick={() => setParams(activePlaybook.defaultParams)}
                      className="inline-flex items-center gap-1 text-xs text-[#4C6556] hover:text-[#102318] transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowParameterizer((prev) => !prev)}
                      className="text-xs font-semibold text-green-700 hover:text-green-900"
                    >
                      {showParameterizer ? 'Collapse' : 'Expand'}
                    </button>
                  </div>
                </div>

                {showParameterizer && (
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <div>
                        <label htmlFor="param-hostname" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Device Hostname
                        </label>
                        <input
                          id="param-hostname"
                          type="text"
                          value={params.hostname}
                          onChange={(e) => updateParam('hostname', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-vlan" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Management VLAN
                        </label>
                        <input
                          id="param-vlan"
                          type="text"
                          value={params.managementVlan}
                          onChange={(e) => updateParam('managementVlan', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-subnet" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Management Subnet (CIDR)
                        </label>
                        <input
                          id="param-subnet"
                          type="text"
                          value={params.managementSubnet}
                          onChange={(e) => updateParam('managementSubnet', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-gw" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Gateway IP
                        </label>
                        <input
                          id="param-gw"
                          type="text"
                          value={params.gatewayIp}
                          onChange={(e) => updateParam('gatewayIp', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-ntp" className="block text-xs font-medium text-[#3B5446] mb-1">
                          NTP Server
                        </label>
                        <input
                          id="param-ntp"
                          type="text"
                          value={params.ntpServer}
                          onChange={(e) => updateParam('ntpServer', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-dns" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Primary DNS
                        </label>
                        <input
                          id="param-dns"
                          type="text"
                          value={params.dnsPrimary}
                          onChange={(e) => updateParam('dnsPrimary', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-ssid" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Primary SSID Name
                        </label>
                        <input
                          id="param-ssid"
                          type="text"
                          value={params.ssidName}
                          onChange={(e) => updateParam('ssidName', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-auth" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Wireless / NAC Auth Mode
                        </label>
                        <select
                          id="param-auth"
                          value={params.authMode}
                          onChange={(e) =>
                            updateParam('authMode', e.target.value as ConfigParameters['authMode'])
                          }
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        >
                          <option value="WPA3-Enterprise-802.1X">WPA3-Enterprise-802.1X</option>
                          <option value="WPA3-SAE-Personal">WPA3-SAE-Personal</option>
                          <option value="WPA2/WPA3-Transition">WPA2/WPA3-Transition</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="param-trunks" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Uplink / Trunk Ports
                        </label>
                        <input
                          id="param-trunks"
                          type="text"
                          value={params.trunkPorts}
                          onChange={(e) => updateParam('trunkPorts', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-poe" className="block text-xs font-medium text-[#3B5446] mb-1">
                          PoE Access Ports
                        </label>
                        <input
                          id="param-poe"
                          type="text"
                          value={params.poePorts}
                          onChange={(e) => updateParam('poePorts', e.target.value)}
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="param-routing" className="block text-xs font-medium text-[#3B5446] mb-1">
                          Routing Protocol
                        </label>
                        <select
                          id="param-routing"
                          value={params.routingProtocol}
                          onChange={(e) =>
                            updateParam(
                              'routingProtocol',
                              e.target.value as ConfigParameters['routingProtocol'],
                            )
                          }
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        >
                          <option value="OSPFv2 Area 0">OSPFv2 Area 0</option>
                          <option value="Static Default">Static Default</option>
                          <option value="eBGP Edge">eBGP Edge</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="param-stp" className="block text-xs font-medium text-[#3B5446] mb-1">
                          RSTP Bridge Priority
                        </label>
                        <select
                          id="param-stp"
                          value={params.stpPriority}
                          onChange={(e) =>
                            updateParam(
                              'stpPriority',
                              e.target.value as ConfigParameters['stpPriority'],
                            )
                          }
                          className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:outline-none"
                        >
                          <option value="4096">4096 (Primary Root)</option>
                          <option value="8192">8192 (Secondary Root)</option>
                          <option value="32768">32768 (Access Leaf)</option>
                        </select>
                      </div>
                    </div>

                    {/* Config Validation Status Strip */}
                    <div
                      className={`rounded-md border px-3.5 py-2.5 text-xs ${
                        errorCount > 0
                          ? 'border-red-200 bg-red-50 text-red-900'
                          : warningCount > 0
                            ? 'border-amber-200 bg-amber-50 text-amber-900'
                            : 'border-green-200 bg-green-50 text-green-900'
                      }`}
                    >
                      {validationIssues.length === 0 ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
                          <span>
                            Validation Passed: All IPv4, CIDR, VLAN, SSID, and RSTP parameters are syntactically valid.
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 font-medium">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>
                              Config Validation: {errorCount} error(s), {warningCount} advisory warning(s)
                            </span>
                          </div>
                          <ul className="list-disc pl-6 space-y-0.5 text-[11px]">
                            {validationIssues.map((issue, i) => (
                              <li key={`${issue.field}-${i}`}>
                                <strong className="font-mono">{issue.field}</strong>: {issue.message}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Playbook View Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 pb-3">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-emerald-950/10 bg-[#ECF5EF] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('phases')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'phases'
                        ? 'bg-green-700 text-white shadow-xs'
                        : 'text-[#335040] hover:text-[#102318]'
                    }`}
                  >
                    Step-by-Step Configuration ({activePlaybook.phases.length} Steps)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('combined')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'combined'
                        ? 'bg-green-700 text-white shadow-xs'
                        : 'text-[#335040] hover:text-[#102318]'
                    }`}
                  >
                    Full Combined CLI
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('diff')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'diff'
                        ? 'bg-green-700 text-white shadow-xs'
                        : 'text-[#335040] hover:text-[#102318]'
                    }`}
                  >
                    Config Diff ({changedLineCount} delta lines)
                  </button>
                </div>

                <span className="font-mono text-xs text-[#4C6556]">
                  Dialect: {activePlaybook.cliDialect}
                </span>
              </div>

              {/* Tab 1: Step-by-Step Configuration Guide */}
              {activeTab === 'phases' && (
                <div className="space-y-4">
                  {/* Step-by-Step Progress & Quick Step Navigation Bar */}
                  <div className="rounded-lg border border-emerald-950/10 bg-white px-5 py-4 space-y-3 no-print">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ListChecks className="h-4 w-4 text-green-700" />
                        <span className="font-display text-sm font-semibold text-[#102318]">
                          Step-by-Step Setup Progress — {activeDevice.model}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-green-800 tabular-nums">
                        {completedPhaseCount} of {activePlaybook.phases.length} steps completed
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-sm bg-[#E5F2EA]">
                      <div
                        style={{
                          width: `${(completedPhaseCount / Math.max(1, activePlaybook.phases.length)) * 100}%`,
                        }}
                        className="h-full bg-green-700 transition-all duration-200"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {activePlaybook.phases.map((phase, idx) => {
                        const phaseIdKey = `${activePlaybook.id}-${phase.phaseKey}`;
                        const done = Boolean(completedPhases[phaseIdKey]);
                        return (
                          <button
                            key={phase.phaseKey}
                            type="button"
                            onClick={() => jumpToStep(`config-step-${idx + 1}`)}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              done
                                ? 'border-green-700/30 bg-green-50 text-green-800'
                                : 'border-emerald-950/12 bg-[#F8FCF9] text-[#304A3C] hover:border-green-700/35 hover:text-green-900'
                            }`}
                          >
                            {done && <Check className="h-3 w-3 text-green-700" />}
                            <span>
                              Step {idx + 1}: {stripLeadingIndex(phase.title).split('&')[0].trim()}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Admin Dashboard Web UI Mode Selector (prominent on all Access Points) */}
                    {hasAdminUiGuide && (
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-t border-emerald-950/10 pt-3">
                        <div className="flex items-center gap-2 text-xs text-[#243D30]">
                          <Monitor className="h-4 w-4 shrink-0 text-green-700" />
                          <span>
                            <strong className="text-[#102318]">Admin Dashboard UI:</strong>{' '}
                            {activeAdminUiPortal}
                          </span>
                        </div>
                        <div
                          role="group"
                          aria-label="Configuration view mode"
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-950/10 bg-[#ECF5EF] p-0.5 self-start sm:self-auto shrink-0"
                        >
                          <button
                            type="button"
                            onClick={() => setStepDisplayMode('all')}
                            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                              stepDisplayMode === 'all'
                                ? 'bg-green-700 text-white shadow-xs'
                                : 'text-[#335040] hover:text-[#102318]'
                            }`}
                          >
                            UI + CLI
                          </button>
                          <button
                            type="button"
                            onClick={() => setStepDisplayMode('ui-only')}
                            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                              stepDisplayMode === 'ui-only'
                                ? 'bg-green-700 text-white shadow-xs'
                                : 'text-[#335040] hover:text-[#102318]'
                            }`}
                          >
                            Admin Dashboard UI Only
                          </button>
                          <button
                            type="button"
                            onClick={() => setStepDisplayMode('cli-only')}
                            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                              stepDisplayMode === 'cli-only'
                                ? 'bg-green-700 text-white shadow-xs'
                                : 'text-[#335040] hover:text-[#102318]'
                            }`}
                          >
                            CLI Only
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Ordered Steps 1..5 */}
                  {activePlaybook.phases.map((phase, phaseIdx) => {
                    const renderedCli = injectConfigParameters(phase.cliTemplate, params);
                    const copyId = `${activePlaybook.id}-${phase.phaseKey}`;
                    const stepDone = Boolean(completedPhases[copyId]);
                    const stepNumber = phaseIdx + 1;
                    const resolvedAdminUiSteps =
                      Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length > 0
                        ? phase.adminUiSteps
                        : fallbackApUi?.phases[phase.phaseKey] || [];
                    const resolvedPortalName =
                      phase.adminUiPortal || fallbackApUi?.portalName || activeAdminUiPortal;

                    return (
                      <article
                        key={phase.phaseKey}
                        id={`config-step-${stepNumber}`}
                        className="scroll-mt-20 rounded-lg border border-emerald-950/10 bg-white overflow-hidden"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 bg-[#F9FCFA] px-5 py-3.5">
                          <div className="space-y-0.5">
                            <p className="font-mono text-[11px] font-semibold text-green-700 tabular-nums">
                              Step {stepNumber} of {activePlaybook.phases.length}
                              {stepDone ? ' · Completed' : ''}
                            </p>
                            <h4 className="font-display text-sm font-semibold text-[#102318]">
                              {stripLeadingIndex(phase.title)}
                            </h4>
                            <p className="text-xs text-[#4C6556]">{phase.objective}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                            <button
                              type="button"
                              onClick={() => togglePhaseComplete(copyId)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                stepDone
                                  ? 'border-green-700 bg-green-700 text-white hover:bg-green-800'
                                  : 'border-emerald-950/15 bg-white text-[#233E30] hover:border-green-700/40 hover:text-green-800'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{stepDone ? 'Step Completed' : 'Mark Complete'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(copyId, renderedCli)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-950/15 bg-white px-3 py-1.5 text-xs font-medium text-[#233E30] hover:border-green-700/40 hover:text-green-800 transition-colors whitespace-nowrap shrink-0"
                            >
                              {copiedKey === copyId ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-green-700" />
                                  <span className="text-green-800">Copied CLI</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-green-700" />
                                  <span>Copy CLI</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          {/* Admin Dashboard Web UI Walkthrough (shown for Access Points & UI-enabled playbooks) */}
                          {resolvedAdminUiSteps.length > 0 && stepDisplayMode !== 'cli-only' && (
                            <div className="rounded-md border border-green-700/20 bg-[#F4FAF6] p-4 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-green-900/10 pb-2">
                                <div className="flex items-center gap-2">
                                  <Monitor className="h-4 w-4 shrink-0 text-green-700" />
                                  <p className="text-xs font-semibold text-[#102318]">
                                    Admin Dashboard UI Steps (When Logged In)
                                  </p>
                                </div>
                                {resolvedPortalName && (
                                  <span className="text-[11px] font-medium text-green-800">
                                    {resolvedPortalName}
                                  </span>
                                )}
                              </div>
                              <ol className="space-y-2">
                                {resolvedAdminUiSteps.map((uiStep, uIdx) => {
                                  const uiStepKey = `${copyId}-ui-${uIdx}`;
                                  const checked = Boolean(checkedSteps[uiStepKey]);
                                  return (
                                    <li key={uiStepKey}>
                                      <label className="flex items-start gap-2.5 text-xs text-[#1B3527] cursor-pointer select-none leading-relaxed">
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() => toggleCheckStep(uiStepKey)}
                                          className="mt-0.5 h-3.5 w-3.5 rounded border-green-800/30 bg-white accent-green-700 focus:ring-green-600"
                                        />
                                        <span className="font-mono text-[11px] font-semibold text-green-800 tabular-nums shrink-0 mt-0.5">
                                          UI {stepNumber}.{uIdx + 1}
                                        </span>
                                        <span className={checked ? 'line-through text-[#7B9486]' : ''}>
                                          {injectConfigParameters(uiStep, params)}
                                        </span>
                                      </label>
                                    </li>
                                  );
                                })}
                              </ol>
                            </div>
                          )}

                          {/* Step-by-Step Operational Instructions */}
                          {stepDisplayMode !== 'ui-only' && (
                            <div className="space-y-2.5">
                              <p className="text-xs font-semibold text-[#102318]">
                                {resolvedAdminUiSteps.length > 0
                                  ? 'Operational & Engineering Checklist'
                                  : 'Step-by-Step Configuration Instructions'}
                              </p>
                              <ol className="space-y-2">
                                {phase.guiChecklist.map((step, sIdx) => {
                                  const stepKey = `${copyId}-step-${sIdx}`;
                                  const checked = Boolean(checkedSteps[stepKey]);
                                  return (
                                    <li key={stepKey}>
                                      <label className="flex items-start gap-2.5 text-xs text-[#243D30] cursor-pointer select-none leading-relaxed">
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() => toggleCheckStep(stepKey)}
                                          className="mt-0.5 h-3.5 w-3.5 rounded border-green-800/30 bg-white accent-green-700 focus:ring-green-600"
                                        />
                                        <span className="font-mono text-[11px] font-semibold text-green-700 tabular-nums shrink-0 mt-0.5">
                                          {stepNumber}.{sIdx + 1}
                                        </span>
                                        <span className={checked ? 'line-through text-[#7B9486]' : ''}>
                                          {injectConfigParameters(step, params)}
                                        </span>
                                      </label>
                                    </li>
                                  );
                                })}
                              </ol>
                            </div>
                          )}

                          {/* CLI Configuration Block */}
                          {stepDisplayMode !== 'ui-only' && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-[#102318]">
                                CLI / Configuration Commands
                              </p>
                              <pre className="overflow-x-auto rounded-md border border-green-900/15 bg-[#F2F8F4] p-4 font-mono text-xs leading-relaxed text-[#0E2A1B]">
                                <code>{renderedCli}</code>
                              </pre>
                            </div>
                          )}

                          {/* Verification Commands */}
                          <div className="space-y-2 pt-1">
                            <p className="text-xs font-semibold text-[#102318]">
                              Verify Step {stepNumber} Output
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {phase.verificationCommands.map((cmd, cIdx) => {
                                const renderedCmd = injectConfigParameters(cmd, params);
                                const cmdCopyKey = `${copyId}-cmd-${cIdx}`;
                                return (
                                  <div
                                    key={cmdCopyKey}
                                    className="flex items-center justify-between gap-2 rounded border border-emerald-950/12 bg-[#F8FCF9] px-3 py-1.5"
                                  >
                                    <code className="font-mono text-[11px] text-[#173324] truncate">
                                      {renderedCmd}
                                    </code>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(cmdCopyKey, renderedCmd)}
                                      aria-label={`Copy command ${renderedCmd}`}
                                      className="text-[#4C6556] hover:text-green-700 shrink-0 no-print"
                                    >
                                      {copiedKey === cmdCopyKey ? (
                                        <Check className="h-3.5 w-3.5 text-green-700" />
                                      ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Tab 2: Full Combined CLI */}
              {activeTab === 'combined' && (
                <div className="rounded-lg border border-emerald-950/10 bg-white overflow-hidden">
                  <div className="flex items-center justify-between border-b border-emerald-950/10 bg-[#F9FCFA] px-5 py-3">
                    <p className="text-xs font-semibold text-[#102318]">
                      Complete Parameterized Deployment Script — {params.hostname}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy('combined-cli', combinedCli)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800 transition-colors"
                    >
                      {copiedKey === 'combined-cli' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied Full Script</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Full Script</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto bg-[#F2F8F4] p-5 font-mono text-xs leading-relaxed text-[#0E2A1B] max-h-[680px]">
                    <code>{combinedCli}</code>
                  </pre>
                </div>
              )}

              {/* Tab 3: Config Validation & Diff Helper */}
              {activeTab === 'diff' && (
                <div className="rounded-lg border border-emerald-950/10 bg-white overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-950/10 bg-[#F9FCFA] px-5 py-3.5">
                    <div>
                      <h4 className="font-display text-sm font-semibold text-[#102318]">
                        Configuration Diff vs. Golden Baseline Defaults
                      </h4>
                      <p className="text-xs text-[#4C6556] mt-0.5">
                        {changedLineCount === 0
                          ? 'No deviations from default template parameters yet. Edit any parameter above to preview live diff.'
                          : `${changedLineCount} modified line entries detected between golden defaults and current parameterizer inputs.`}
                      </p>
                    </div>
                  </div>
                  <div className="overflow-x-auto bg-[#F8FCF9] p-4 font-mono text-xs max-h-[620px]">
                    {diffLines.map((line, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-3 px-2 py-0.5 whitespace-pre ${
                          line.type === 'added'
                            ? 'bg-green-100/90 text-green-950 font-medium'
                            : line.type === 'removed'
                              ? 'bg-red-100/80 text-red-900'
                              : 'text-[#4B6355]'
                        }`}
                      >
                        <span className="w-8 select-none text-right text-[#7D9687] tabular-nums shrink-0">
                          {line.lineNumber}
                        </span>
                        <span className="w-3 select-none shrink-0 font-bold">
                          {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                        </span>
                        <span>{line.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
