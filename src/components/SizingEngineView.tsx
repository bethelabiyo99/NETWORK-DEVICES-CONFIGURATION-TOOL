import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkPlus,
  CheckCircle2,
  Info,
  RotateCcw,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  BrandProfile,
  DeviceProfile,
  EnvironmentProfile,
  SavedTopology,
  SizingInputs,
  WallDensity,
} from '../types/network';
import {
  buildVendorBomComparisons,
  calculateInfrastructureSizing,
  DEFAULT_SIZING_INPUTS,
} from '../utils/sizingEngine';

interface SizingEngineViewProps {
  brands: BrandProfile[];
  devices: DeviceProfile[];
  inputs: SizingInputs;
  onChangeInputs: (next: SizingInputs) => void;
  user: User | null;
  onSaveTopology: (topology: SavedTopology) => Promise<void>;
  onOpenDevicesInConfigurator: (deviceIds: string[], brandId: string) => void;
  onOpenAuthModal: () => void;
}

const WALL_DENSITIES: WallDensity[] = [
  'Light Drywall',
  'Standard Office',
  'Concrete/Brick/High-RF',
];

const ENVIRONMENTS: EnvironmentProfile[] = [
  'Branch Office',
  'Campus/Enterprise',
  'Hospitality/Retail',
  'Warehouse/Industrial',
  'ISP/Edge',
];

export function SizingEngineView({
  brands,
  devices,
  inputs,
  onChangeInputs,
  user,
  onSaveTopology,
  onOpenDevicesInConfigurator,
  onOpenAuthModal,
}: SizingEngineViewProps) {
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const [topologyName, setTopologyName] = useState('HQ Campus Refresh 2026');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const summary = useMemo(() => calculateInfrastructureSizing(inputs), [inputs]);

  const bomOptions = useMemo(
    () => buildVendorBomComparisons(summary, devices, brands, inputs.environment),
    [summary, devices, brands, inputs.environment],
  );

  const selectedBom = useMemo(() => {
    if (bomOptions.length === 0) return null;
    return bomOptions.find((b) => b.brandId === selectedBrandId) ?? bomOptions[0];
  }, [bomOptions, selectedBrandId]);

  const updateInput = <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const handleOpenInConfigurator = () => {
    if (!selectedBom) return;
    const ids: string[] = [];
    if (selectedBom.apItem) ids.push(selectedBom.apItem.device.id);
    if (selectedBom.switchItem) ids.push(selectedBom.switchItem.device.id);
    if (selectedBom.routerItem) ids.push(selectedBom.routerItem.device.id);
    onOpenDevicesInConfigurator(ids, selectedBom.brandId);
  };

  const handleSaveTopologyClick = async () => {
    const cleanName = topologyName.trim();
    if (cleanName.length < 2) {
      setSaveError('Enter a descriptive topology name (at least 2 characters).');
      return;
    }
    if (!selectedBom) return;

    setSaving(true);
    setSaveError(null);
    setSaveNotice(null);

    const recommendedDeviceIds: string[] = [];
    if (selectedBom.apItem) recommendedDeviceIds.push(selectedBom.apItem.device.id);
    if (selectedBom.switchItem) recommendedDeviceIds.push(selectedBom.switchItem.device.id);
    if (selectedBom.routerItem) recommendedDeviceIds.push(selectedBom.routerItem.device.id);

    const topo: SavedTopology = {
      id: `topo-${Date.now()}`,
      ownerId: user?.uid || 'local-engineer',
      name: cleanName.slice(0, 120),
      environment: inputs.environment,
      inputs,
      summary: {
        recommendedAps: summary.recommendedAps,
        apSpacingFeet: summary.apSpacingFeet,
        recommendedSwitchPorts: summary.recommendedSwitchPorts,
        totalPoeWattsWithHeadroom: summary.totalPoeWattsWithHeadroom,
        recommendedUplink: summary.recommendedUplink,
        routerTierGbps: summary.routerTierGbps,
      },
      selectedBrandId: selectedBom.brandId,
      recommendedDeviceIds,
      checklistCompletedKeys: [],
      notes: `${selectedBom.brandName} BOM ($${selectedBom.totalEstimatedUsd.toLocaleString()} est.) — ${summary.recommendedAps} APs, ${summary.recommendedSwitchPorts} switch ports, ${summary.totalPoeWattsWithHeadroom}W PoE budget.`,
      createdAtIso: new Date().toISOString(),
      updatedAtIso: new Date().toISOString(),
      storageSource: user && user.emailVerified ? 'firestore' : 'local',
    };

    try {
      await onSaveTopology(topo);
      setSaveNotice(
        user && user.emailVerified
          ? `Saved "${cleanName}" to Cloud Firestore under My Topologies.`
          : `Saved "${cleanName}" as a local workspace draft. Sign in with Google to sync to Firebase.`,
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save topology.');
    } finally {
      setSaving(false);
    }
  };

  const apPoeWatts = Math.round(summary.recommendedAps * 25.5);
  const voipPoeWatts = Math.round(inputs.poeVoipCount * 7);
  const camPoeWatts = Math.round(inputs.poeCameraCount * 15);
  const headroomWatts = Math.max(0, summary.totalPoeWattsWithHeadroom - summary.rawPoeWatts);
  const poeTotal = Math.max(1, summary.totalPoeWattsWithHeadroom);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-emerald-950/10 pb-5">
        <div>
          <p className="text-xs text-[#4C6556]">
            Deterministic RF Coverage, Switch Port Density &amp; PoE Headroom Engine
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#102318] mt-1 text-balance">
            Infrastructure Sizing &amp; Multi-Vendor BOM Engine
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onChangeInputs(DEFAULT_SIZING_INPUTS)}
          className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-md border border-emerald-950/15 bg-white px-3 py-1.5 text-xs font-medium text-[#243D30] hover:bg-green-50 hover:border-green-700/35 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 text-green-700" />
          <span>Reset Baseline Scenario</span>
        </button>
      </div>

      {/* Main Split: Inputs on Left + Computed Metrics & BOM on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Form */}
        <section
          aria-label="Site parameters"
          className="lg:col-span-4 lg:sticky lg:top-20 rounded-lg border border-emerald-950/10 bg-white p-5 space-y-5"
        >
          <div>
            <h2 className="font-display text-sm font-semibold text-[#102318]">
              Site &amp; Capacity Parameters
            </h2>
            <p className="text-xs text-[#4C6556] mt-0.5">
              Adjust floorplan geometry, RF attenuation, and PoE endpoints.
            </p>
          </div>

          {/* Environment Profile */}
          <div>
            <label htmlFor="size-env" className="block text-xs font-medium text-[#2A4235] mb-1.5">
              Environment Profile
            </label>
            <select
              id="size-env"
              value={inputs.environment}
              onChange={(e) => updateInput('environment', e.target.value as EnvironmentProfile)}
              className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          {/* Floor Area + Unit Toggle */}
          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-7">
              <label htmlFor="size-area" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Total Floor Area
              </label>
              <input
                id="size-area"
                type="number"
                min={250}
                max={2000000}
                step={250}
                value={inputs.areaValue}
                onChange={(e) => updateInput('areaValue', Number(e.target.value) || 250)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
            <div className="col-span-5">
              <span className="block text-xs font-medium text-[#2A4235] mb-1.5">Unit</span>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-emerald-950/15 bg-[#ECF5EF] p-0.5">
                <button
                  type="button"
                  onClick={() => updateInput('areaUnit', 'sqft')}
                  className={`rounded py-1.5 text-xs font-medium transition-colors ${
                    inputs.areaUnit === 'sqft'
                      ? 'bg-green-700 text-white'
                      : 'text-[#395545] hover:text-[#102318]'
                  }`}
                >
                  sq ft
                </button>
                <button
                  type="button"
                  onClick={() => updateInput('areaUnit', 'sqm')}
                  className={`rounded py-1.5 text-xs font-medium transition-colors ${
                    inputs.areaUnit === 'sqm'
                      ? 'bg-green-700 text-white'
                      : 'text-[#395545] hover:text-[#102318]'
                  }`}
                >
                  sq m
                </button>
              </div>
            </div>
          </div>

          {/* Floors & Wall Density */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-4">
              <label htmlFor="size-floors" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Floors
              </label>
              <input
                id="size-floors"
                type="number"
                min={1}
                max={40}
                value={inputs.floors}
                onChange={(e) => updateInput('floors', Number(e.target.value) || 1)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
            <div className="col-span-8">
              <label htmlFor="size-walls" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Wall / RF Attenuation
              </label>
              <select
                id="size-walls"
                value={inputs.wallDensity}
                onChange={(e) => updateInput('wallDensity', e.target.value as WallDensity)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:outline-none"
              >
                {WALL_DENSITIES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Users & Devices per User */}
          <div className="grid grid-cols-2 gap-3 border-t border-emerald-950/10 pt-4">
            <div>
              <label htmlFor="size-users" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Concurrent Users
              </label>
              <input
                id="size-users"
                type="number"
                min={1}
                max={50000}
                value={inputs.concurrentUsers}
                onChange={(e) => updateInput('concurrentUsers', Number(e.target.value) || 1)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="size-dpu" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Peak Devices / User
              </label>
              <input
                id="size-dpu"
                type="number"
                min={1}
                max={6}
                step={0.1}
                value={inputs.devicesPerUser}
                onChange={(e) => updateInput('devicesPerUser', Number(e.target.value) || 1)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Wired & PoE Endpoints */}
          <div className="grid grid-cols-3 gap-2.5 border-t border-emerald-950/10 pt-4">
            <div>
              <label htmlFor="size-wired" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                Wired Drops
              </label>
              <input
                id="size-wired"
                type="number"
                min={0}
                max={5000}
                value={inputs.wiredDrops}
                onChange={(e) => updateInput('wiredDrops', Number(e.target.value) || 0)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-2.5 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="size-voip" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                PoE VoIP
              </label>
              <input
                id="size-voip"
                type="number"
                min={0}
                max={2000}
                value={inputs.poeVoipCount}
                onChange={(e) => updateInput('poeVoipCount', Number(e.target.value) || 0)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-2.5 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="size-cams" className="block text-xs font-medium text-[#2A4235] mb-1.5">
                PoE Cameras
              </label>
              <input
                id="size-cams"
                type="number"
                min={0}
                max={2000}
                value={inputs.poeCameraCount}
                onChange={(e) => updateInput('poeCameraCount', Number(e.target.value) || 0)}
                className="w-full rounded-md border border-emerald-950/15 bg-white px-2.5 py-2 font-mono text-xs text-[#102318] tabular-nums focus:border-green-600 focus:outline-none"
              />
            </div>
          </div>

          {/* PoE Headroom Buffer */}
          <div className="border-t border-emerald-950/10 pt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="size-headroom" className="font-medium text-[#2A4235]">
                PoE Power Headroom Buffer
              </label>
              <span className="font-mono font-semibold text-green-700 tabular-nums">
                +{inputs.poeHeadroomPercent}%
              </span>
            </div>
            <input
              id="size-headroom"
              type="range"
              min={20}
              max={30}
              step={5}
              value={inputs.poeHeadroomPercent}
              onChange={(e) => updateInput('poeHeadroomPercent', Number(e.target.value))}
              className="w-full accent-green-700"
            />
            <p className="text-[11px] text-[#5C7567]">
              Recommended 20–30% margin prevents PSU brownout during simultaneous cold-boot surges.
            </p>
          </div>
        </section>

        {/* Right Computed Outputs & Side-by-Side BOM */}
        <section className="lg:col-span-8 space-y-6">
          {/* 4-Column KPI Engineering Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-lg border border-emerald-950/10 bg-white p-4 space-y-1">
              <p className="text-xs text-[#546E5F]">Recommended APs</p>
              <p className="font-mono text-2xl font-semibold text-[#102318] tabular-nums">
                {summary.recommendedAps}
              </p>
              <p className="text-xs text-[#546E5F] tabular-nums">
                {summary.apsPerFloor}/floor · ~{summary.apSpacingFeet} ft ({summary.apSpacingMeters} m) spacing
              </p>
            </div>

            <div className="rounded-lg border border-emerald-950/10 bg-white p-4 space-y-1">
              <p className="text-xs text-[#546E5F]">Switch Ports &amp; Uplinks</p>
              <p className="font-mono text-2xl font-semibold text-[#102318] tabular-nums">
                {summary.recommendedSwitchPorts}
              </p>
              <p className="text-xs text-[#546E5F] tabular-nums">
                {summary.totalWiredPortsNeeded} active drops · {summary.recommendedUplink}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-950/10 bg-white p-4 space-y-1">
              <p className="text-xs text-[#546E5F]">PoE Wattage Budget</p>
              <p className="font-mono text-2xl font-semibold text-green-700 tabular-nums">
                {summary.totalPoeWattsWithHeadroom} W
              </p>
              <p className="text-xs text-[#546E5F] tabular-nums">
                {summary.rawPoeWatts}W draw + {inputs.poeHeadroomPercent}% buffer
              </p>
            </div>

            <div className="rounded-lg border border-emerald-950/10 bg-white p-4 space-y-1">
              <p className="text-xs text-[#546E5F]">Router / NGFW Tier</p>
              <p className="font-mono text-2xl font-semibold text-[#102318] tabular-nums">
                {summary.routerTierGbps} Gbps
              </p>
              <p className="text-xs text-[#546E5F] truncate" title={summary.routerTierLabel}>
                {summary.peakWirelessClients.toLocaleString()} peak clients
              </p>
            </div>
          </div>

          {/* RF Guidance + PoE Power Breakdown Bar */}
          <div className="rounded-lg border border-emerald-950/10 bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-b border-emerald-950/10 pb-4">
              <div>
                <p className="text-xs text-[#546E5F]">Target RF Channel Width Plan</p>
                <p className="mt-1 font-mono text-xs text-[#102318] leading-relaxed">
                  {summary.channelWidthGuidance}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#546E5F]">Edge Routing &amp; Inspection Tier</p>
                <p className="mt-1 text-sm font-medium text-[#102318]">
                  {summary.routerTierLabel}
                </p>
                <p className="text-xs text-[#546E5F] mt-0.5 tabular-nums">
                  Area normalized: {summary.totalAreaSqFt.toLocaleString()} sq ft ({summary.areaPerFloorSqFt.toLocaleString()} sq ft/floor)
                </p>
              </div>
            </div>

            {/* PoE Allocation Visual Bar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#102318]">
                  PoE Load Distribution ({summary.poeEndpointCount} Powered Endpoints)
                </span>
                <span className="font-mono text-[#4C6556] tabular-nums">
                  APs {apPoeWatts}W · VoIP {voipPoeWatts}W · Cameras {camPoeWatts}W · Headroom {headroomWatts}W
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-sm bg-[#E4F0E8]">
                <div
                  style={{ width: `${(apPoeWatts / poeTotal) * 100}%` }}
                  className="bg-green-700"
                  title={`Access Points: ${apPoeWatts}W`}
                />
                <div
                  style={{ width: `${(voipPoeWatts / poeTotal) * 100}%` }}
                  className="bg-emerald-500"
                  title={`VoIP Phones: ${voipPoeWatts}W`}
                />
                <div
                  style={{ width: `${(camPoeWatts / poeTotal) * 100}%` }}
                  className="bg-amber-500"
                  title={`IP Cameras: ${camPoeWatts}W`}
                />
                <div
                  style={{ width: `${(headroomWatts / poeTotal) * 100}%` }}
                  className="bg-[#C3DACB]"
                  title={`Headroom Reserve: ${headroomWatts}W`}
                />
              </div>
            </div>

            {/* Density & RF Engineering Warnings */}
            {summary.warnings.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-emerald-950/10">
                {summary.warnings.map((w) => (
                  <div
                    key={w.code}
                    className={`flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed ${
                      w.severity === 'critical'
                        ? 'border-red-200 bg-red-50 text-red-900'
                        : w.severity === 'warning'
                          ? 'border-amber-200 bg-amber-50 text-amber-900'
                          : 'border-green-200 bg-green-50/70 text-[#183525]'
                    }`}
                  >
                    {w.severity === 'info' ? (
                      <Info className="h-4 w-4 shrink-0 text-green-700 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold">
                        {w.severity === 'critical'
                          ? 'Critical'
                          : w.severity === 'warning'
                            ? 'Warning'
                            : 'Advisory'}{' '}
                        · {w.title}:
                      </span>{' '}
                      {w.detail}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Side-by-Side Multi-Vendor BOM Comparison Table */}
          <div className="rounded-lg border border-emerald-950/10 bg-white overflow-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-emerald-950/10 px-5 py-4">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#102318]">
                  Side-by-Side Multi-Vendor Bill of Materials (BOM)
                </h2>
                <p className="text-xs text-[#4C6556] mt-0.5">
                  Select a vendor stack below to save the topology or launch all recommended devices in the Configurator.
                </p>
              </div>
              <button
                type="button"
                disabled={!selectedBom}
                onClick={handleOpenInConfigurator}
                className="inline-flex items-center gap-1.5 rounded-md bg-green-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <span>Open Recommended Devices in Configurator</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-emerald-950/10 bg-[#F3F8F5] text-[#4C6556]">
                    <th className="py-2.5 pl-5 pr-3 font-medium">Vendor</th>
                    <th className="py-2.5 px-3 font-medium">Access Points</th>
                    <th className="py-2.5 px-3 font-medium">PoE Switches</th>
                    <th className="py-2.5 px-3 font-medium">Edge Router / FW</th>
                    <th className="py-2.5 px-3 font-medium text-right">Total PoE</th>
                    <th className="py-2.5 pl-3 pr-5 font-medium text-right">Est. Hardware</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/8">
                  {bomOptions.map((bom) => {
                    const isSelected = selectedBom?.brandId === bom.brandId;
                    return (
                      <tr
                        key={bom.brandId}
                        onClick={() => setSelectedBrandId(bom.brandId)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-green-50 text-[#102318]'
                            : 'hover:bg-[#F7FBF8] text-[#2B4436]'
                        }`}
                      >
                        <td className="py-3 pl-5 pr-3 align-top">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="selected-bom-vendor"
                              aria-label={`Select ${bom.brandName} BOM`}
                              checked={isSelected}
                              onChange={() => setSelectedBrandId(bom.brandId)}
                              className="h-3.5 w-3.5 border-green-800/30 bg-white accent-green-700 focus:ring-green-600"
                            />
                            <div>
                              <p className="font-semibold text-[#102318] whitespace-nowrap">
                                {bom.brandName}
                              </p>
                              <p className="text-[11px] text-[#546E5F] mt-0.5 max-w-[200px]">
                                {bom.fitNotes}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top">
                          {bom.apItem ? (
                            <div>
                              <span className="font-mono font-semibold text-green-700 tabular-nums">
                                {bom.apItem.quantity}x
                              </span>{' '}
                              <span className="text-[#102318]">{bom.apItem.device.model}</span>
                            </div>
                          ) : (
                            <span className="text-[#789182]">Pair 3rd-party AP</span>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top">
                          {bom.switchItem ? (
                            <div>
                              <span className="font-mono font-semibold text-green-700 tabular-nums">
                                {bom.switchItem.quantity}x
                              </span>{' '}
                              <span className="text-[#102318]">{bom.switchItem.device.model}</span>
                              <p className="font-mono text-[11px] text-[#5C7567] tabular-nums">
                                {bom.totalSwitchPorts} ports
                              </p>
                            </div>
                          ) : (
                            <span className="text-[#789182]">Pair 3rd-party Switch</span>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top">
                          {bom.routerItem ? (
                            <div>
                              <span className="font-mono font-semibold text-green-700 tabular-nums">
                                {bom.routerItem.quantity}x
                              </span>{' '}
                              <span className="text-[#102318]">{bom.routerItem.device.model}</span>
                              <p className="font-mono text-[11px] text-[#5C7567] tabular-nums">
                                {bom.routerItem.device.throughputGbps} Gbps
                              </p>
                            </div>
                          ) : (
                            <span className="text-[#789182]">Pair 3rd-party Edge</span>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top text-right font-mono tabular-nums text-[#243D30] whitespace-nowrap">
                          {bom.totalPoeCapacityWatts > 0 ? `${bom.totalPoeCapacityWatts} W` : '—'}
                        </td>
                        <td className="py-3 pl-3 pr-5 align-top text-right font-mono font-semibold tabular-nums text-[#102318] whitespace-nowrap">
                          ${bom.totalEstimatedUsd.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Save Topology Bar */}
            <div className="border-t border-emerald-950/10 bg-[#F9FCFA] px-5 py-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <label htmlFor="topology-name-input" className="sr-only">
                    Topology name
                  </label>
                  <input
                    id="topology-name-input"
                    type="text"
                    value={topologyName}
                    onChange={(e) => setTopologyName(e.target.value)}
                    placeholder="Site Topology Name (e.g., East Wing 3-Floor Refresh)"
                    className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-xs text-[#102318] placeholder:text-[#789182] focus:border-green-600 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={saving || !selectedBom}
                  onClick={handleSaveTopologyClick}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-green-700/35 bg-green-50 px-4 py-2 text-xs font-semibold text-green-900 hover:bg-green-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <BookmarkPlus className="h-3.5 w-3.5 text-green-700" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : user && user.emailVerified
                        ? 'Save Topology to Firebase'
                        : 'Save Local Draft (Sign In for Cloud)'}
                  </span>
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="text-xs font-semibold text-green-700 hover:text-green-900 whitespace-nowrap shrink-0"
                  >
                    Sign In to Sync
                  </button>
                )}
              </div>

              {saveNotice && (
                <div className="flex items-center gap-2 text-xs text-green-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {saveError && (
                <div className="flex items-center gap-2 text-xs text-red-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{saveError}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
