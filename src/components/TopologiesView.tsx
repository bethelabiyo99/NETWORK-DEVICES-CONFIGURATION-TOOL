import { useState } from 'react';
import {
  ArrowUpRight,
  Cloud,
  Download,
  HardDrive,
  Sliders,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { DeviceProfile, SavedTopology } from '../types/network';

interface TopologiesViewProps {
  topologies: SavedTopology[];
  devices: DeviceProfile[];
  user: User | null;
  loading: boolean;
  onOpenAuthModal: () => void;
  onDeleteTopology: (topology: SavedTopology) => Promise<void>;
  onToggleChecklistItem: (topology: SavedTopology, itemKey: string) => Promise<void>;
  onSyncLocalToCloud: (topology: SavedTopology) => Promise<void>;
  onLoadInSizing: (topology: SavedTopology) => void;
  onOpenDevicesInConfigurator: (deviceIds: string[], brandId: string) => void;
  onGoToSizing: () => void;
}

const DEPLOYMENT_CHECKLIST = [
  { key: 'rf-survey', label: 'Validate AP spacing & channel widths via pre-install RF site survey' },
  { key: 'poe-ups', label: 'Confirm UPS sizing covers buffered PoE switch wattage & dual PSUs' },
  { key: 'vlan-mgmt', label: 'Provision isolated Management VLAN & SSH/RADIUS jump-host ACLs' },
  { key: 'rstp-lacp', label: 'Verify deterministic RSTP root bridge priority & 10G/25G LACP trunks' },
  { key: 'golden-backup', label: 'Export parameterized runbooks (.txt/.json) and archive golden configs' },
];

export function TopologiesView({
  topologies,
  devices,
  user,
  loading,
  onOpenAuthModal,
  onDeleteTopology,
  onToggleChecklistItem,
  onSyncLocalToCloud,
  onLoadInSizing,
  onOpenDevicesInConfigurator,
  onGoToSizing,
}: TopologiesViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const deviceMap = new Map(devices.map((d) => [d.id, d]));

  const handleExportJson = (topo: SavedTopology) => {
    const blob = new Blob([JSON.stringify(topo, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${topo.id}-topology.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-emerald-950/10 pb-5">
        <div>
          <p className="text-xs font-medium text-[#546E5F]">
            Authenticated Cloud Workspace · {topologies.length} Saved Design(s)
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#102318] mt-1 text-balance">
            My Saved Topologies &amp; Deployment Checklists
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!user && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="rounded-md bg-green-700 px-4 py-2 text-xs font-semibold text-white hover:bg-green-800 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In for Cloud Sync
            </button>
          )}
          <button
            type="button"
            onClick={onGoToSizing}
            className="rounded-md border border-emerald-950/15 bg-white px-4 py-2 text-xs font-medium text-[#1E3B2B] hover:border-green-700/40 hover:text-green-800 transition-colors whitespace-nowrap shrink-0"
          >
            New Sizing Design
          </button>
        </div>
      </div>

      {!user && (
        <div className="rounded-lg border border-emerald-950/10 bg-white shadow-xs px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#2E483A]">
          <p>
            You are viewing local browser drafts. Sign in with Firebase Authentication to persist topologies securely in Cloud Firestore under your engineer UID.
          </p>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="text-green-700 hover:text-green-900 font-semibold whitespace-nowrap shrink-0"
          >
            Open Sign In
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-56 rounded-lg border border-emerald-950/10 bg-white p-5 animate-pulse space-y-4"
            >
              <div className="h-4 w-48 rounded bg-emerald-100" />
              <div className="h-3 w-full rounded bg-emerald-50" />
              <div className="h-24 w-full rounded bg-[#F3F8F5]" />
            </div>
          ))}
        </div>
      ) : topologies.length === 0 ? (
        <div className="rounded-lg border border-emerald-950/10 bg-white shadow-xs p-12 text-center space-y-3">
          <h2 className="font-display text-base font-semibold text-[#102318]">
            No saved topologies yet
          </h2>
          <p className="text-sm text-[#4C6556] max-w-md mx-auto">
            Use the Infrastructure Sizing Engine to calculate AP spacing, switch ports, PoE budgets, and vendor BOMs, then save the design to track rollout checklists here.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToSizing}
              className="rounded-md bg-green-700 px-4 py-2 text-xs font-semibold text-white hover:bg-green-800 transition-colors"
            >
              Launch Sizing Engine
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {topologies.map((topo) => {
            const completedCount = topo.checklistCompletedKeys.length;
            const totalChecks = DEPLOYMENT_CHECKLIST.length;
            const isLocal = topo.storageSource !== 'firestore';

            return (
              <article
                key={topo.id}
                className="rounded-lg border border-emerald-950/10 bg-white shadow-xs overflow-hidden flex flex-col justify-between"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-emerald-950/10 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#546E5F]">
                        <span>{topo.environment}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#243D30] font-medium">
                          {isLocal ? (
                            <>
                              <HardDrive className="h-3 w-3 text-amber-600" />
                              Local Draft
                            </>
                          ) : (
                            <>
                              <Cloud className="h-3 w-3 text-green-700" />
                              Firestore Synced
                            </>
                          )}
                        </span>
                      </div>
                      <h2 className="font-display text-base font-semibold text-[#102318] mt-1">
                        {topo.name}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExportJson(topo)}
                        aria-label={`Export ${topo.name} JSON`}
                        className="rounded p-1.5 text-[#546E5F] hover:bg-emerald-50 hover:text-[#102318] transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      {confirmDeleteId === topo.id ? (
                        <button
                          type="button"
                          disabled={busyId === topo.id}
                          onClick={async () => {
                            setBusyId(topo.id);
                            await onDeleteTopology(topo);
                            setBusyId(null);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 transition-colors"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(topo.id)}
                          aria-label={`Delete ${topo.name}`}
                          className="rounded p-1.5 text-[#546E5F] hover:bg-red-50 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Key Sizing Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-md bg-[#F6FAF7] border border-emerald-950/10 p-2.5">
                      <p className="text-[#546E5F]">Access Points</p>
                      <p className="font-mono text-sm font-semibold text-[#102318] tabular-nums mt-0.5">
                        {topo.summary.recommendedAps} APs
                      </p>
                    </div>
                    <div className="rounded-md bg-[#F6FAF7] border border-emerald-950/10 p-2.5">
                      <p className="text-[#546E5F]">Switch Ports</p>
                      <p className="font-mono text-sm font-semibold text-[#102318] tabular-nums mt-0.5">
                        {topo.summary.recommendedSwitchPorts} ports
                      </p>
                    </div>
                    <div className="rounded-md bg-[#F6FAF7] border border-emerald-950/10 p-2.5">
                      <p className="text-[#546E5F]">PoE Budget</p>
                      <p className="font-mono text-sm font-semibold text-green-700 tabular-nums mt-0.5">
                        {topo.summary.totalPoeWattsWithHeadroom} W
                      </p>
                    </div>
                    <div className="rounded-md bg-[#F6FAF7] border border-emerald-950/10 p-2.5">
                      <p className="text-[#546E5F]">Edge Tier</p>
                      <p className="font-mono text-sm font-semibold text-[#102318] tabular-nums mt-0.5">
                        {topo.summary.routerTierGbps} Gbps
                      </p>
                    </div>
                  </div>

                  {/* Recommended Stack List */}
                  <div className="border-t border-emerald-950/10 pt-3">
                    <p className="text-xs font-semibold text-[#1B3A29] mb-1.5">
                      Recommended Hardware Stack
                    </p>
                    <p className="text-xs text-[#4C6556] leading-relaxed">
                      {topo.recommendedDeviceIds
                        .map((id) => deviceMap.get(id)?.model || id)
                        .join(' · ')}
                    </p>
                  </div>

                  {/* Deployment Checklist */}
                  <div className="border-t border-emerald-950/10 pt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1B3A29]">Deployment Checklist</span>
                      <span className="font-mono text-[#546E5F] tabular-nums">
                        {completedCount}/{totalChecks} complete
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {DEPLOYMENT_CHECKLIST.map((item) => {
                        const checked = topo.checklistCompletedKeys.includes(item.key);
                        return (
                          <li key={item.key}>
                            <label className="flex items-start gap-2.5 text-xs text-[#243D30] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggleChecklistItem(topo, item.key)}
                                className="mt-0.5 h-3.5 w-3.5 rounded border-emerald-950/25 accent-green-700 focus:ring-green-600"
                              />
                              <span className={checked ? 'line-through text-[#6D8576]' : ''}>
                                {item.label}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-950/10 bg-[#F3F8F5] px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadInSizing(topo)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-950/15 bg-white px-3 py-1.5 text-xs font-medium text-[#1E3B2B] hover:border-green-700/40 hover:text-green-800 transition-colors"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Edit in Sizing</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenDevicesInConfigurator(
                          topo.recommendedDeviceIds,
                          topo.selectedBrandId,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800 transition-colors"
                    >
                      <span>Open in Configurator</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {isLocal && user && user.emailVerified && (
                    <button
                      type="button"
                      disabled={busyId === topo.id}
                      onClick={async () => {
                        setBusyId(topo.id);
                        await onSyncLocalToCloud(topo);
                        setBusyId(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:text-green-900"
                    >
                      <Cloud className="h-3.5 w-3.5" />
                      <span>Sync to Firebase</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
