import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Edit3,
  FileCode2,
  Plus,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  BrandProfile,
  ConfigPlaybook,
  DeviceCategory,
  DeviceProfile,
  DeviceTier,
} from '../types/network';
import { isAllowedMediaUrl } from '../utils/security';
import { VERIFIED_MEDIA_ASSETS } from '../data/seedCatalog';
import { HardwareMediaCard } from './HardwareMediaCard';

interface AdminViewProps {
  brands: BrandProfile[];
  devices: DeviceProfile[];
  playbooks: ConfigPlaybook[];
  catalogSource: 'firestore' | 'seed';
  user: User | null;
  isAdmin: boolean;
  onOpenAuthModal: () => void;
  onSeedFirestore: () => Promise<{ brandsCount: number; devicesCount: number; playbooksCount: number }>;
  onSaveDevice: (device: DeviceProfile, isNew: boolean) => Promise<void>;
  onDeleteDevice: (deviceId: string) => Promise<void>;
  onSavePlaybook: (playbook: ConfigPlaybook, isNew: boolean) => Promise<void>;
}

const FIRESTORE_RULES_SUMMARY = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if false; }

    // Public catalog read (published == true); verified Admin CRUD only:
    //   /brands/{brandId}
    //   /devices/{deviceId} (includes features[] hardware/software specs)
    //   /configPlaybooks/{playbookId} (5-step configuration playbooks)

    // Owner-scoped private topologies (immutable ownerId & server timestamps):
    //   /topologies/{topologyId} -> ownerId == request.auth.uid || isAdmin()

    // Strict PII isolation (owner/admin get only, allow list: if false):
    //   /users/{userId} -> non-admins locked to role == 'engineer'
    //   /admins/{adminId} -> locked (read/write denied); sole owner verified email only
  }
}`;

function createBlankDevice(brands: BrandProfile[]): DeviceProfile {
  const firstBrand = brands[0];
  return {
    id: `dev-${Date.now()}`,
    brandId: firstBrand?.id || 'cisco',
    brandName: firstBrand?.name || 'Cisco Systems',
    model: '',
    sku: '',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount',
    interfacesSummary: '24x 2.5G PoE+, 4x 10G SFP+',
    portCount: 24,
    poeStandard: '802.3at PoE+',
    poeBudgetWatts: 480,
    throughputGbps: 120,
    uplinkSpec: '4x 10G SFP+',
    wifiStandard: '',
    channelWidthNotes: '',
    maxClients: 500,
    coverageSqFt: 0,
    estimatedPriceUsd: 1200,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'Verified Hardware Studio Reference',
    playbookId: 'pb-cisco-c9300',
    features: [
      '24x 2.5G Multi-Gigabit 802.3at PoE+ access ports',
      '4x 10G SFP+ fiber uplink slots with LACP aggregation',
      'Hardware L2/L3 VLAN routing and QoS DSCP prioritization',
      'IEEE 802.1X port-based NAC with DHCP Snooping & DAI',
      'Rapid Spanning Tree (RSTP) with BPDU Guard protection',
      'SSHv2, SNMPv3, and Syslog telemetry support',
    ],
    notes: '',
    published: true,
  };
}

export function AdminView({
  brands,
  devices,
  playbooks,
  catalogSource,
  user,
  isAdmin,
  onOpenAuthModal,
  onSeedFirestore,
  onSaveDevice,
  onDeleteDevice,
  onSavePlaybook,
}: AdminViewProps) {
  const [adminTab, setAdminTab] = useState<'devices' | 'playbooks' | 'rules'>('devices');
  const [seeding, setSeeding] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Device Modal state
  const [editingDevice, setEditingDevice] = useState<DeviceProfile | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [isNewDevice, setIsNewDevice] = useState(false);
  const [savingDevice, setSavingDevice] = useState(false);

  // Playbook Modal state
  const [editingPlaybook, setEditingPlaybook] = useState<ConfigPlaybook | null>(null);
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const [savingPlaybook, setSavingPlaybook] = useState(false);

  const openDeviceEditor = (device: DeviceProfile, isNew: boolean) => {
    setIsNewDevice(isNew);
    setEditingDevice(device);
    setFeaturesText((device.features || []).join('\n'));
  };

  const openPlaybookEditor = (playbook: ConfigPlaybook) => {
    setEditingPlaybook(playbook);
    setSelectedPhaseIdx(0);
  };

  const handleSeedClick = async () => {
    setSeeding(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const counts = await onSeedFirestore();
      setStatusMsg(
        `Seeded Firestore catalog successfully: ${counts.brandsCount} brands, ${counts.devicesCount} devices with feature lists, and ${counts.playbooksCount} 5-step configuration playbooks.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to seed Firestore catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleDeviceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDevice || !isAdmin) return;
    if (!editingDevice.model.trim() || !editingDevice.sku.trim()) {
      setErrorMsg('Model name and SKU are required.');
      return;
    }
    if (!isAllowedMediaUrl(editingDevice.mediaUrl)) {
      setErrorMsg('Media URL must be empty, a local asset path (/src/assets/...), or an HTTPS URL.');
      return;
    }
    setSavingDevice(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const matchedBrand = brands.find((b) => b.id === editingDevice.brandId);
      const parsedFeatures = featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .slice(0, 12);

      await onSaveDevice(
        {
          ...editingDevice,
          brandName: matchedBrand?.name || editingDevice.brandName,
          features: parsedFeatures,
        },
        isNewDevice,
      );
      setStatusMsg(`Saved hardware profile "${editingDevice.model}" to Cloud Firestore.`);
      setEditingDevice(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save hardware profile.');
    } finally {
      setSavingDevice(false);
    }
  };

  const handlePlaybookSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPlaybook) return;
    setSavingPlaybook(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await onSavePlaybook(editingPlaybook, false);
      setStatusMsg(`Updated playbook "${editingPlaybook.title}" in Cloud Firestore.`);
      setEditingPlaybook(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update playbook.');
    } finally {
      setSavingPlaybook(false);
    }
  };

  const activeEditPhase = editingPlaybook?.phases[selectedPhaseIdx] || null;

  // Defense-in-depth hard gate: never expose admin tables, rules internals, or owner identity to non-admins
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12">
        <div className="mx-auto max-w-lg rounded-lg border border-emerald-950/12 bg-white p-8 text-center shadow-xs space-y-4">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-green-800 border border-green-200">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold text-[#102318]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#4C6556] leading-relaxed">
            {user
              ? 'Your account does not have administrator permissions for catalog management.'
              : 'This workspace is restricted to the site owner. Sign in with the authorized administrator account to continue.'}
          </p>
          {!user && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="rounded-md bg-green-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-green-800 transition-colors"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-emerald-950/10 pb-5">
        <div>
          <p className="text-xs font-medium text-[#546E5F]">
            Owner-Only Catalog CMS · Active Data Source: {catalogSource === 'firestore' ? 'Live Cloud Firestore' : 'Seeded Local Baseline'}
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#102318] mt-1 text-balance">
            Admin Hardware Catalog, Media &amp; Rules Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedClick}
            className="inline-flex items-center gap-1.5 rounded-md border border-emerald-950/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1E3B2B] hover:border-green-700/40 hover:text-green-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Database className="h-3.5 w-3.5" />
            <span>{seeding ? 'Seeding Firestore...' : 'Seed / Refresh Firestore Catalog'}</span>
          </button>
          <button
            type="button"
            onClick={() => openDeviceEditor(createBlankDevice(brands), true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-green-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Hardware Profile</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-md border border-green-300 bg-green-50 px-4 py-3 text-xs text-green-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
          <span className="break-all">{errorMsg}</span>
        </div>
      )}

      {/* Admin Section Tabs */}
      <div className="inline-flex items-center gap-1 rounded-lg border border-emerald-950/10 bg-[#EDF5F0] p-1">
        <button
          type="button"
          onClick={() => setAdminTab('devices')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            adminTab === 'devices'
              ? 'bg-green-700 text-white shadow-xs'
              : 'text-[#355242] hover:text-[#102318]'
          }`}
        >
          Hardware &amp; Media ({devices.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('playbooks')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            adminTab === 'playbooks'
              ? 'bg-green-700 text-white shadow-xs'
              : 'text-[#355242] hover:text-[#102318]'
          }`}
        >
          Playbooks ({playbooks.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('rules')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            adminTab === 'rules'
              ? 'bg-green-700 text-white shadow-xs'
              : 'text-[#355242] hover:text-[#102318]'
          }`}
        >
          Firestore Rules &amp; Schema
        </button>
      </div>

      {/* Tab 1: Hardware Devices & Media Table */}
      {adminTab === 'devices' && (
        <div className="rounded-lg border border-emerald-950/10 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-emerald-950/10 bg-[#F3F8F5] text-[#4C6556]">
                  <th className="py-3 pl-5 pr-3 font-semibold">Model &amp; SKU</th>
                  <th className="py-3 px-3 font-semibold">Vendor</th>
                  <th className="py-3 px-3 font-semibold">Category</th>
                  <th className="py-3 px-3 font-semibold">Features</th>
                  <th className="py-3 px-3 font-semibold">Media Asset</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 pl-3 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-950/10">
                {devices.map((dev) => (
                  <tr key={dev.id} className="hover:bg-[#F6FAF7]">
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-semibold text-[#102318]">{dev.model}</p>
                      <p className="font-mono text-[11px] text-[#546E5F]">{dev.sku}</p>
                    </td>
                    <td className="py-3 px-3 text-[#243D30]">{dev.brandName}</td>
                    <td className="py-3 px-3 text-[#243D30] capitalize">{dev.category.replace('-', ' ')}</td>
                    <td className="py-3 px-3 font-mono text-[#243D30] tabular-nums">
                      {dev.features?.length || 0} listed
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#546E5F] max-w-[220px] truncate">
                      {dev.mediaUrl || 'Vector Silhouette Only'}
                    </td>
                    <td className="py-3 px-3 text-green-700 font-medium">
                      {dev.published ? 'Published' : 'Draft'}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() => openDeviceEditor(dev, false)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-950/15 bg-white px-2.5 py-1 text-xs text-[#1E3B2B] hover:border-green-700/40 hover:text-green-800 disabled:opacity-40 transition-colors"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={async () => {
                            setErrorMsg(null);
                            try {
                              await onDeleteDevice(dev.id);
                              setStatusMsg(`Deleted hardware profile "${dev.model}".`);
                            } catch (err) {
                              setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
                            }
                          }}
                          aria-label={`Delete ${dev.model}`}
                          className="inline-flex items-center rounded border border-emerald-950/15 bg-white p-1 text-[#546E5F] hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-40 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Playbooks */}
      {adminTab === 'playbooks' && (
        <div className="rounded-lg border border-emerald-950/10 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-emerald-950/10 bg-[#F3F8F5] text-[#4C6556]">
                  <th className="py-3 pl-5 pr-3 font-semibold">Playbook Title</th>
                  <th className="py-3 px-3 font-semibold">CLI Dialect</th>
                  <th className="py-3 px-3 font-semibold">Device ID</th>
                  <th className="py-3 px-3 font-semibold text-right">Config Steps</th>
                  <th className="py-3 pl-3 pr-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-950/10">
                {playbooks.map((pb) => (
                  <tr key={pb.id} className="hover:bg-[#F6FAF7]">
                    <td className="py-3 pl-5 pr-3 font-semibold text-[#102318]">{pb.title}</td>
                    <td className="py-3 px-3 font-mono text-[#243D30]">{pb.cliDialect}</td>
                    <td className="py-3 px-3 font-mono text-[#546E5F]">{pb.deviceId}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-green-700 font-semibold">
                      {pb.phases.length} Steps
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => openPlaybookEditor(pb)}
                        className="inline-flex items-center gap-1 rounded border border-emerald-950/15 bg-white px-2.5 py-1 text-xs text-[#1E3B2B] hover:border-green-700/40 hover:text-green-800 disabled:opacity-40 transition-colors"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit Playbook</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Firestore Rules & Schema Documentation */}
      {adminTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-lg border border-emerald-950/10 bg-white shadow-xs overflow-hidden">
            <div className="flex items-center gap-2 border-b border-emerald-950/10 bg-[#F3F8F5] px-5 py-3.5">
              <FileCode2 className="h-4 w-4 text-green-700" />
              <h2 className="font-display text-sm font-semibold text-[#102318]">
                Deployed Firestore Security Rules Blueprint
              </h2>
            </div>
            <pre className="p-5 bg-[#F2F8F4] font-mono text-xs text-[#0E2A1B] overflow-x-auto leading-relaxed">
              <code>{FIRESTORE_RULES_SUMMARY}</code>
            </pre>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-emerald-950/10 bg-white shadow-xs p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[#102318]">
              RBAC &amp; Collection Governance
            </h2>
            <ul className="space-y-3 text-xs text-[#355242] leading-relaxed">
              <li>
                <strong className="text-[#102318] font-mono">/brands, /devices, /configPlaybooks:</strong>{' '}
                Public read for documents where <code className="font-mono text-green-800">published == true</code>. Create, update, and delete strictly require a verified admin identity.
              </li>
              <li>
                <strong className="text-[#102318] font-mono">/topologies:</strong>{' '}
                Authenticated engineer workspaces scoped by <code className="font-mono text-green-800">ownerId == request.auth.uid</code> on get, list, create, update, and delete.
              </li>
              <li>
                <strong className="text-[#102318] font-mono">/users &amp; /admins:</strong>{' '}
                Strict PII isolation (<code className="font-mono text-green-800">allow list: if false</code>). Non-admin users cannot escalate <code className="font-mono text-green-800">role</code>, and <code className="font-mono text-green-800">/admins</code> is completely locked so only the verified site owner holds admin access.
              </li>
              <li>
                <strong className="text-[#102318]">Verified Hardware Media Layer:</strong>{' '}
                Only local asset paths and HTTPS URLs are permitted, with automatic <code className="font-mono text-green-800">onError</code> fallback to technical vector silhouettes for Access Points, Switches, and Routers.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Device Create / Edit + Media Manager Modal */}
      {editingDevice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2116]/55 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={isNewDevice ? 'Create hardware profile' : 'Edit hardware profile'}
        >
          <form
            onSubmit={handleDeviceSubmit}
            className="w-full max-w-3xl rounded-lg border border-emerald-950/15 bg-white shadow-xl overflow-hidden my-8"
          >
            <div className="flex items-center justify-between border-b border-emerald-950/10 bg-[#F3F8F5] px-5 py-4">
              <h2 className="font-display text-base font-semibold text-[#102318]">
                {isNewDevice ? 'Create Hardware Profile' : `Edit ${editingDevice.model}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingDevice(null)}
                aria-label="Close device editor"
                className="rounded p-1 text-[#546E5F] hover:bg-emerald-100/70 hover:text-[#102318]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 max-h-[75vh] overflow-y-auto">
              <div className="md:col-span-7 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Vendor</label>
                    <select
                      value={editingDevice.brandId}
                      onChange={(e) =>
                        setEditingDevice({ ...editingDevice, brandId: e.target.value })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Category</label>
                    <select
                      value={editingDevice.category}
                      onChange={(e) => {
                        const cat = e.target.value as DeviceCategory;
                        setEditingDevice({
                          ...editingDevice,
                          category: cat,
                          mediaUrl: editingDevice.mediaUrl || VERIFIED_MEDIA_ASSETS[cat],
                        });
                      }}
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    >
                      <option value="access-point">Access Point</option>
                      <option value="switch">Managed Switch</option>
                      <option value="router">Edge Router</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Model Name</label>
                    <input
                      type="text"
                      required
                      value={editingDevice.model}
                      onChange={(e) =>
                        setEditingDevice({ ...editingDevice, model: e.target.value })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">SKU</label>
                    <input
                      type="text"
                      required
                      value={editingDevice.sku}
                      onChange={(e) =>
                        setEditingDevice({ ...editingDevice, sku: e.target.value })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#355242] mb-1">Interfaces Summary</label>
                  <input
                    type="text"
                    value={editingDevice.interfacesSummary}
                    onChange={(e) =>
                      setEditingDevice({ ...editingDevice, interfacesSummary: e.target.value })
                    }
                    className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#355242] mb-1">
                    Key Hardware &amp; Software Features (one per line, max 12)
                  </label>
                  <textarea
                    rows={5}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    placeholder="Enter one feature per line..."
                    className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Tier</label>
                    <select
                      value={editingDevice.tier}
                      onChange={(e) =>
                        setEditingDevice({
                          ...editingDevice,
                          tier: e.target.value as DeviceTier,
                        })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    >
                      <option value="Branch">Branch</option>
                      <option value="Campus">Campus</option>
                      <option value="Enterprise">Enterprise</option>
                      <option value="Industrial">Industrial</option>
                      <option value="ISP-Edge">ISP-Edge</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">PoE Budget (W)</label>
                    <input
                      type="number"
                      min={0}
                      value={editingDevice.poeBudgetWatts}
                      onChange={(e) =>
                        setEditingDevice({
                          ...editingDevice,
                          poeBudgetWatts: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Throughput (Gbps)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={editingDevice.throughputGbps}
                      onChange={(e) =>
                        setEditingDevice({
                          ...editingDevice,
                          throughputGbps: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Est. Price (USD)</label>
                    <input
                      type="number"
                      min={0}
                      value={editingDevice.estimatedPriceUsd}
                      onChange={(e) =>
                        setEditingDevice({
                          ...editingDevice,
                          estimatedPriceUsd: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#355242] mb-1">Linked Playbook</label>
                    <select
                      value={editingDevice.playbookId}
                      onChange={(e) =>
                        setEditingDevice({ ...editingDevice, playbookId: e.target.value })
                      }
                      className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                    >
                      {playbooks.map((pb) => (
                        <option key={pb.id} value={pb.id}>
                          {pb.id}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-[#1B3A29] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={editingDevice.published}
                    onChange={(e) =>
                      setEditingDevice({ ...editingDevice, published: e.target.checked })
                    }
                    className="h-3.5 w-3.5 rounded border-emerald-950/25 accent-green-700"
                  />
                  <span>Published in Public Catalog</span>
                </label>
              </div>

              {/* Verified Media URL & Live Preview Column */}
              <div className="md:col-span-5 space-y-3 border-t md:border-t-0 md:border-l border-emerald-950/10 pt-4 md:pt-0 md:pl-5">
                <p className="text-xs font-semibold text-[#102318]">
                  Verified Hardware Media Manager
                </p>
                <HardwareMediaCard
                  mediaUrl={editingDevice.mediaUrl}
                  attribution={editingDevice.mediaAttribution}
                  category={editingDevice.category}
                  model={editingDevice.model || 'Preview'}
                  brandName={editingDevice.brandName}
                  portCount={editingDevice.portCount}
                  uplinkSpec={editingDevice.uplinkSpec}
                  compact
                />
                <div>
                  <label className="block text-xs font-medium text-[#355242] mb-1">
                    Curated / Open-License Image URL
                  </label>
                  <input
                    type="text"
                    value={editingDevice.mediaUrl}
                    onChange={(e) =>
                      setEditingDevice({ ...editingDevice, mediaUrl: e.target.value })
                    }
                    placeholder="/src/assets/images/... or https://..."
                    className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                  />
                  <p className="text-[11px] text-[#546E5F] mt-1">
                    Leave blank or enter an unreachable URL to verify automatic fallback to the technical vector silhouette.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#355242] mb-1">Media Attribution</label>
                  <input
                    type="text"
                    value={editingDevice.mediaAttribution}
                    onChange={(e) =>
                      setEditingDevice({ ...editingDevice, mediaAttribution: e.target.value })
                    }
                    className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-emerald-950/10 bg-[#F3F8F5] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingDevice(null)}
                className="rounded-md border border-emerald-950/15 bg-white px-4 py-2 text-xs font-medium text-[#243D30] hover:bg-emerald-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingDevice}
                className="rounded-md bg-green-700 px-4 py-2 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {savingDevice ? 'Saving...' : 'Save Hardware Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Playbook Edit Modal */}
      {editingPlaybook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2116]/55 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Edit configuration playbook"
        >
          <form
            onSubmit={handlePlaybookSubmit}
            className="w-full max-w-2xl rounded-lg border border-emerald-950/15 bg-white shadow-xl overflow-hidden my-8"
          >
            <div className="flex items-center justify-between border-b border-emerald-950/10 bg-[#F3F8F5] px-5 py-4">
              <h2 className="font-display text-base font-semibold text-[#102318]">
                Edit Step-by-Step Playbook — {editingPlaybook.id}
              </h2>
              <button
                type="button"
                onClick={() => setEditingPlaybook(null)}
                aria-label="Close playbook editor"
                className="rounded p-1 text-[#546E5F] hover:bg-emerald-100/70 hover:text-[#102318]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[72vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-[#355242] mb-1">Playbook Title</label>
                <input
                  type="text"
                  required
                  value={editingPlaybook.title}
                  onChange={(e) =>
                    setEditingPlaybook({ ...editingPlaybook, title: e.target.value })
                  }
                  className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#355242] mb-1">CLI Dialect</label>
                  <input
                    type="text"
                    required
                    value={editingPlaybook.cliDialect}
                    onChange={(e) =>
                      setEditingPlaybook({ ...editingPlaybook, cliDialect: e.target.value })
                    }
                    className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 font-mono text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#1B3A29] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPlaybook.published}
                      onChange={(e) =>
                        setEditingPlaybook({ ...editingPlaybook, published: e.target.checked })
                      }
                      className="h-3.5 w-3.5 rounded border-emerald-950/25 accent-green-700"
                    />
                    <span>Published</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#355242] mb-1">Playbook Summary</label>
                <textarea
                  rows={2}
                  value={editingPlaybook.summary}
                  onChange={(e) =>
                    setEditingPlaybook({ ...editingPlaybook, summary: e.target.value })
                  }
                  className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Step Selector (Steps 1-5) */}
              {editingPlaybook.phases.length > 0 && (
                <div className="space-y-3 border-t border-emerald-950/10 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {editingPlaybook.phases.map((phase, idx) => (
                      <button
                        key={phase.phaseKey}
                        type="button"
                        onClick={() => setSelectedPhaseIdx(idx)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          selectedPhaseIdx === idx
                            ? 'bg-green-700 text-white'
                            : 'border border-emerald-950/15 bg-[#F6FAF7] text-[#355242] hover:text-[#102318]'
                        }`}
                      >
                        Step {idx + 1}
                      </button>
                    ))}
                  </div>

                  {activeEditPhase && (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#102318]">
                        Step {selectedPhaseIdx + 1}: {activeEditPhase.title}
                      </p>

                      <div>
                        <label className="block text-xs font-medium text-[#355242] mb-1">
                          Admin Dashboard Portal Name (optional, used for Web UI walkthroughs)
                        </label>
                        <input
                          type="text"
                          value={activeEditPhase.adminUiPortal || ''}
                          onChange={(e) => {
                            const nextPhases = [...editingPlaybook.phases];
                            nextPhases[selectedPhaseIdx] = {
                              ...activeEditPhase,
                              adminUiPortal: e.target.value,
                            };
                            setEditingPlaybook({ ...editingPlaybook, phases: nextPhases });
                          }}
                          placeholder="e.g., UniFi Network Admin Dashboard (https://<console-ip>)"
                          className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#355242] mb-1">
                          Admin Dashboard UI Walkthrough Steps (one click-path step per line)
                        </label>
                        <textarea
                          rows={4}
                          value={(activeEditPhase.adminUiSteps || []).join('\n')}
                          onChange={(e) => {
                            const nextPhases = [...editingPlaybook.phases];
                            nextPhases[selectedPhaseIdx] = {
                              ...activeEditPhase,
                              adminUiSteps: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter((l) => l.length > 0),
                            };
                            setEditingPlaybook({ ...editingPlaybook, phases: nextPhases });
                          }}
                          placeholder="Log in to Admin Dashboard → Settings → WiFi → Create New..."
                          className="w-full rounded-md border border-emerald-950/15 bg-[#F4FAF6] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#355242] mb-1">
                          Step-by-Step Operational Checklist (one step per line)
                        </label>
                        <textarea
                          rows={3}
                          value={activeEditPhase.guiChecklist.join('\n')}
                          onChange={(e) => {
                            const nextPhases = [...editingPlaybook.phases];
                            nextPhases[selectedPhaseIdx] = {
                              ...activeEditPhase,
                              guiChecklist: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter((l) => l.length > 0),
                            };
                            setEditingPlaybook({ ...editingPlaybook, phases: nextPhases });
                          }}
                          className="w-full rounded-md border border-emerald-950/15 bg-[#F9FCFA] px-3 py-2 text-xs text-[#102318] focus:border-green-600 focus:bg-white focus:outline-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#355242] mb-1">
                          CLI Configuration Template ({activeEditPhase.title})
                        </label>
                        <textarea
                          rows={5}
                          value={activeEditPhase.cliTemplate}
                          onChange={(e) => {
                            const nextPhases = [...editingPlaybook.phases];
                            nextPhases[selectedPhaseIdx] = {
                              ...activeEditPhase,
                              cliTemplate: e.target.value,
                            };
                            setEditingPlaybook({ ...editingPlaybook, phases: nextPhases });
                          }}
                          className="w-full rounded-md border border-emerald-950/15 bg-[#F2F8F4] px-3 py-2 font-mono text-xs text-[#0E2A1B] focus:border-green-600 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-emerald-950/10 bg-[#F3F8F5] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingPlaybook(null)}
                className="rounded-md border border-emerald-950/15 bg-white px-4 py-2 text-xs font-medium text-[#243D30] hover:bg-emerald-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPlaybook}
                className="rounded-md bg-green-700 px-4 py-2 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {savingPlaybook ? 'Saving...' : 'Save Playbook'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
