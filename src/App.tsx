import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  ensureUserProfileDocument,
  resolveAdminRole,
  testFirestoreConnection,
} from './firebase';
import { SEED_BRANDS, SEED_DEVICES, SEED_PLAYBOOKS } from './data/seedCatalog';
import {
  deleteDeviceFromFirestore,
  deleteTopologyFromFirestore,
  fetchPublishedCatalog,
  fetchUserTopologies,
  loadLocalTopologies,
  saveDeviceToFirestore,
  saveLocalTopologies,
  savePlaybookToFirestore,
  saveTopologyToFirestore,
  seedCatalogToFirestore,
} from './services/firestoreService';
import { DEFAULT_SIZING_INPUTS } from './utils/sizingEngine';
import type {
  BrandProfile,
  ConfigPlaybook,
  DeviceProfile,
  NavSection,
  SavedTopology,
  SizingInputs,
} from './types/network';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopNav } from './components/TopNav';
import { AuthModal } from './components/AuthModal';
import { ConfiguratorView } from './components/ConfiguratorView';
import { SizingEngineView } from './components/SizingEngineView';
import { BrandsMatrixView } from './components/BrandsMatrixView';
import { TopologiesView } from './components/TopologiesView';
import { AdminView } from './components/AdminView';

function NetForgeApp() {
  const [activeSection, setActiveSection] = useState<NavSection>('configurator');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Firebase Auth & RBAC state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Catalog state (seeded baseline immediately visible; hydrated from Firestore on boot)
  const [brands, setBrands] = useState<BrandProfile[]>(SEED_BRANDS);
  const [devices, setDevices] = useState<DeviceProfile[]>(SEED_DEVICES);
  const [playbooks, setPlaybooks] = useState<ConfigPlaybook[]>(SEED_PLAYBOOKS);
  const [catalogSource, setCatalogSource] = useState<'firestore' | 'seed'>('seed');

  // Configurator cross-navigation context
  const [configBrandFilter, setConfigBrandFilter] = useState<string>('all');
  const [focusedDeviceIds, setFocusedDeviceIds] = useState<string[]>([]);

  // Sizing inputs & saved topologies
  const [sizingInputs, setSizingInputs] = useState<SizingInputs>(DEFAULT_SIZING_INPUTS);
  const [topologies, setTopologies] = useState<SavedTopology[]>(() => loadLocalTopologies());
  const [topologiesLoading, setTopologiesLoading] = useState(false);

  // Startup connection validation
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Reset scroll offset on workspace switch
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeSection]);

  // Auth listener & RBAC resolution
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminFlag = await resolveAdminRole(nextUser);
        setIsAdmin(adminFlag);
        await ensureUserProfileDocument(nextUser, adminFlag);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load published catalog (public read)
  const refreshCatalog = useCallback(async (adminMode: boolean) => {
    const snapshot = await fetchPublishedCatalog(adminMode);
    setBrands(snapshot.brands);
    setDevices(snapshot.devices);
    setPlaybooks(snapshot.playbooks);
    setCatalogSource(snapshot.source);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void refreshCatalog(isAdmin);
  }, [authReady, isAdmin, refreshCatalog]);

  // Immediately redirect non-admin sessions away from the Admin section
  useEffect(() => {
    if (authReady && activeSection === 'admin' && !isAdmin) {
      setActiveSection('configurator');
    }
  }, [authReady, activeSection, isAdmin]);

  // Load user topologies when authenticated
  const refreshTopologies = useCallback(async (currentUser: User | null) => {
    const localItems = loadLocalTopologies();
    if (!currentUser) {
      setTopologies(localItems);
      return;
    }
    setTopologiesLoading(true);
    try {
      const cloudItems = await fetchUserTopologies(currentUser.uid);
      const cloudIds = new Set(cloudItems.map((c) => c.id));
      const unsyncedLocal = localItems.filter((l) => !cloudIds.has(l.id));
      setTopologies([...cloudItems, ...unsyncedLocal]);
    } catch {
      setTopologies(localItems);
    } finally {
      setTopologiesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void refreshTopologies(user);
  }, [authReady, user, refreshTopologies]);

  const handleSaveTopology = async (topo: SavedTopology) => {
    if (user && user.emailVerified) {
      const saved = await saveTopologyToFirestore(
        { ...topo, ownerId: user.uid },
        true,
      );
      setTopologies((prev) => [saved, ...prev.filter((t) => t.id !== saved.id)]);
    } else {
      const localList = [
        { ...topo, storageSource: 'local' as const },
        ...loadLocalTopologies().filter((t) => t.id !== topo.id),
      ];
      saveLocalTopologies(localList);
      setTopologies(localList);
    }
  };

  const handleDeleteTopology = async (topo: SavedTopology) => {
    if (topo.storageSource === 'firestore' && user && user.emailVerified) {
      await deleteTopologyFromFirestore(topo.id);
    }
    const nextLocal = loadLocalTopologies().filter((t) => t.id !== topo.id);
    saveLocalTopologies(nextLocal);
    setTopologies((prev) => prev.filter((t) => t.id !== topo.id));
  };

  const handleToggleChecklistItem = async (topo: SavedTopology, itemKey: string) => {
    const exists = topo.checklistCompletedKeys.includes(itemKey);
    const nextKeys = exists
      ? topo.checklistCompletedKeys.filter((k) => k !== itemKey)
      : [...topo.checklistCompletedKeys, itemKey];
    const updated: SavedTopology = { ...topo, checklistCompletedKeys: nextKeys };

    setTopologies((prev) => prev.map((t) => (t.id === topo.id ? updated : t)));

    if (topo.storageSource === 'firestore' && user && user.emailVerified) {
      await saveTopologyToFirestore(updated, false);
    } else {
      const nextLocal = loadLocalTopologies().map((t) => (t.id === topo.id ? updated : t));
      saveLocalTopologies(nextLocal);
    }
  };

  const handleSyncLocalToCloud = async (topo: SavedTopology) => {
    if (!user || !user.emailVerified) return;
    const synced = await saveTopologyToFirestore({ ...topo, ownerId: user.uid }, true);
    const nextLocal = loadLocalTopologies().filter((t) => t.id !== topo.id);
    saveLocalTopologies(nextLocal);
    setTopologies((prev) => prev.map((t) => (t.id === topo.id ? synced : t)));
  };

  const handleOpenDevicesInConfigurator = (deviceIds: string[], brandId: string) => {
    setFocusedDeviceIds(deviceIds);
    setConfigBrandFilter(brandId || 'all');
    setActiveSection('configurator');
  };

  const handleInspectBrand = (brandId: string) => {
    setFocusedDeviceIds([]);
    setConfigBrandFilter(brandId);
    setActiveSection('configurator');
  };

  const handleSelectSection = (section: NavSection) => {
    if (section === 'admin' && !isAdmin) {
      setActiveSection('configurator');
      return;
    }
    setActiveSection(section);
  };

  const handleSeedFirestore = async () => {
    if (!isAdmin) throw new Error('Administrator access required.');
    const result = await seedCatalogToFirestore();
    await refreshCatalog(true);
    return result;
  };

  const handleSaveDevice = async (device: DeviceProfile, isNew: boolean) => {
    if (!isAdmin) throw new Error('Administrator access required.');
    const saved = await saveDeviceToFirestore(device, isNew);
    setDevices((prev) =>
      isNew ? [saved, ...prev] : prev.map((d) => (d.id === saved.id ? saved : d)),
    );
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!isAdmin) throw new Error('Administrator access required.');
    await deleteDeviceFromFirestore(deviceId);
    setDevices((prev) => prev.filter((d) => d.id !== deviceId));
  };

  const handleSavePlaybook = async (playbook: ConfigPlaybook, isNew: boolean) => {
    if (!isAdmin) throw new Error('Administrator access required.');
    const saved = await savePlaybookToFirestore(playbook, isNew);
    setPlaybooks((prev) =>
      isNew ? [saved, ...prev] : prev.map((p) => (p.id === saved.id ? saved : p)),
    );
  };

  return (
    <div className="min-h-screen bg-[#F6FAF7] text-[#102318] flex flex-col">
      <TopNav
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        user={user}
        isAdmin={isAdmin}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        {activeSection === 'configurator' && (
          <ConfiguratorView
            brands={brands}
            devices={devices}
            playbooks={playbooks}
            initialBrandFilter={configBrandFilter}
            focusedDeviceIds={focusedDeviceIds}
            onClearFocusedDevices={() => {
              setFocusedDeviceIds([]);
              setConfigBrandFilter('all');
            }}
          />
        )}

        {activeSection === 'sizing' && (
          <SizingEngineView
            brands={brands}
            devices={devices}
            inputs={sizingInputs}
            onChangeInputs={setSizingInputs}
            user={user}
            onSaveTopology={handleSaveTopology}
            onOpenDevicesInConfigurator={handleOpenDevicesInConfigurator}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}

        {activeSection === 'brands' && (
          <BrandsMatrixView
            brands={brands}
            devices={devices}
            onInspectBrand={handleInspectBrand}
          />
        )}

        {activeSection === 'topologies' && (
          <TopologiesView
            topologies={topologies}
            devices={devices}
            user={user}
            loading={topologiesLoading}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onDeleteTopology={handleDeleteTopology}
            onToggleChecklistItem={handleToggleChecklistItem}
            onSyncLocalToCloud={handleSyncLocalToCloud}
            onLoadInSizing={(topo) => {
              setSizingInputs(topo.inputs);
              setActiveSection('sizing');
            }}
            onOpenDevicesInConfigurator={handleOpenDevicesInConfigurator}
            onGoToSizing={() => setActiveSection('sizing')}
          />
        )}

        {activeSection === 'admin' && isAdmin && (
          <AdminView
            brands={brands}
            devices={devices}
            playbooks={playbooks}
            catalogSource={catalogSource}
            user={user}
            isAdmin={isAdmin}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onSeedFirestore={handleSeedFirestore}
            onSaveDevice={handleSaveDevice}
            onDeleteDevice={handleDeleteDevice}
            onSavePlaybook={handleSavePlaybook}
          />
        )}
      </main>

      <footer className="border-t border-emerald-950/10 bg-white py-4 px-4 sm:px-6 no-print">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#546E5F]">
          <span>NetForge Config — Network Hardware Configurator &amp; Sizing Workbench</span>
          <span>Firebase Auth &amp; Cloud Firestore · Multi-Vendor Playbook Repository</span>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        isAdmin={isAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NetForgeApp />
    </ErrorBoundary>
  );
}
