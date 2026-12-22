import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SEED_BRANDS, SEED_DEVICES, SEED_PLAYBOOKS } from '../data/seedCatalog';
import type {
  BrandProfile,
  ConfigPlaybook,
  DeviceProfile,
  SavedTopology,
} from '../types/network';

const LOCAL_TOPOLOGIES_KEY = 'netforge_local_topologies_v1';

const ID_SANITIZE_REGEX = /[^a-zA-Z0-9_\-]/g;

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.trim().replace(ID_SANITIZE_REGEX, '-').replace(/-+/g, '-').slice(0, 64);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeBoundedString(val: string, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

export interface CatalogSnapshot {
  brands: BrandProfile[];
  devices: DeviceProfile[];
  playbooks: ConfigPlaybook[];
  source: 'firestore' | 'seed';
}

export async function fetchPublishedCatalog(isAdmin: boolean): Promise<CatalogSnapshot> {
  try {
    const brandsQuery = isAdmin
      ? query(collection(db, 'brands'), limit(100))
      : query(collection(db, 'brands'), where('published', '==', true), limit(100));
    const devicesQuery = isAdmin
      ? query(collection(db, 'devices'), limit(150))
      : query(collection(db, 'devices'), where('published', '==', true), limit(150));
    const playbooksQuery = isAdmin
      ? query(collection(db, 'configPlaybooks'), limit(150))
      : query(collection(db, 'configPlaybooks'), where('published', '==', true), limit(150));

    const [brandsSnap, devicesSnap, playbooksSnap] = await Promise.all([
      getDocs(brandsQuery),
      getDocs(devicesQuery),
      getDocs(playbooksQuery),
    ]);

    if (brandsSnap.empty && devicesSnap.empty) {
      return {
        brands: SEED_BRANDS,
        devices: SEED_DEVICES,
        playbooks: SEED_PLAYBOOKS,
        source: 'seed',
      };
    }

    const seedFeatureMap = new Map(SEED_DEVICES.map((d) => [d.id, d.features]));
    const brands = brandsSnap.docs.map((d) => d.data() as BrandProfile);
    const devices = devicesSnap.docs.map((d) => {
      const raw = d.data() as DeviceProfile;
      const hydratedFeatures =
        Array.isArray(raw.features) && raw.features.length > 0
          ? raw.features
          : seedFeatureMap.get(raw.id) ?? [
              raw.interfacesSummary,
              `Uplink architecture: ${raw.uplinkSpec}`,
              raw.poeStandard,
              raw.channelWidthNotes || raw.notes,
            ].filter(Boolean);
      return {
        ...raw,
        features: hydratedFeatures,
      };
    });
    const seedPlaybookMap = new Map(SEED_PLAYBOOKS.map((p) => [p.id, p]));
    const playbooks = playbooksSnap.docs.map((d) => {
      const raw = d.data() as ConfigPlaybook;
      const seedMatch = seedPlaybookMap.get(raw.id);
      const hydratedPhases = (raw.phases || []).map((phase) => {
        const seedPhase = seedMatch?.phases.find((sp) => sp.phaseKey === phase.phaseKey);
        const guiChecklist =
          Array.isArray(phase.guiChecklist) && phase.guiChecklist.length >= 3
            ? phase.guiChecklist
            : seedPhase?.guiChecklist ?? phase.guiChecklist;
        const adminUiPortal = phase.adminUiPortal || seedPhase?.adminUiPortal;
        const adminUiSteps =
          Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length > 0
            ? phase.adminUiSteps
            : seedPhase?.adminUiSteps;
        return {
          ...phase,
          guiChecklist,
          ...(adminUiPortal ? { adminUiPortal } : {}),
          ...(adminUiSteps ? { adminUiSteps } : {}),
        };
      });
      const sanitizedTrunkPorts = raw.defaultParams?.trunkPorts?.includes('{{')
        ? raw.defaultParams.trunkPorts.replace(/\{\{managementVlan\}\}/g, raw.defaultParams.managementVlan || '99')
        : raw.defaultParams?.trunkPorts;
      return {
        ...raw,
        defaultParams: raw.defaultParams
          ? { ...raw.defaultParams, trunkPorts: sanitizedTrunkPorts || raw.defaultParams.trunkPorts }
          : raw.defaultParams,
        phases: hydratedPhases,
      };
    });

    return {
      brands: brands.length > 0 ? brands : SEED_BRANDS,
      devices: devices.length > 0 ? devices : SEED_DEVICES,
      playbooks: playbooks.length > 0 ? playbooks : SEED_PLAYBOOKS,
      source: 'firestore',
    };
  } catch (error) {
    console.warn('Catalog fallback to local seed dataset:', error instanceof Error ? error.message : String(error));
    return {
      brands: SEED_BRANDS,
      devices: SEED_DEVICES,
      playbooks: SEED_PLAYBOOKS,
      source: 'seed',
    };
  }
}

export async function seedCatalogToFirestore(): Promise<{
  brandsCount: number;
  devicesCount: number;
  playbooksCount: number;
}> {
  try {
    // Batch in chunks <= 450 operations to respect Firestore 500-op writeBatch limit
    const batch = writeBatch(db);
    for (const brand of SEED_BRANDS) {
      const ref = doc(db, 'brands', sanitizeFirestoreId(brand.id, 'brand'));
      batch.set(ref, {
        ...brand,
        id: sanitizeFirestoreId(brand.id, 'brand'),
        name: sanitizeBoundedString(brand.name, 100),
        shortName: sanitizeBoundedString(brand.shortName, 40),
        osFamily: sanitizeBoundedString(brand.osFamily, 120),
        managementModel: sanitizeBoundedString(brand.managementModel, 120),
        licensingModel: sanitizeBoundedString(brand.licensingModel, 140),
        bestFitEnvironments: brand.bestFitEnvironments.slice(0, 10),
        categories: brand.categories.slice(0, 5),
        supportTier: sanitizeBoundedString(brand.supportTier, 60),
        websiteUrl: sanitizeBoundedString(brand.websiteUrl, 200),
        summary: sanitizeBoundedString(brand.summary, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const device of SEED_DEVICES) {
      const id = sanitizeFirestoreId(device.id, 'dev');
      const ref = doc(db, 'devices', id);
      batch.set(ref, {
        ...device,
        id,
        brandId: sanitizeFirestoreId(device.brandId, 'brand'),
        brandName: sanitizeBoundedString(device.brandName, 100),
        model: sanitizeBoundedString(device.model, 120),
        sku: sanitizeBoundedString(device.sku, 80),
        formFactor: sanitizeBoundedString(device.formFactor, 80),
        interfacesSummary: sanitizeBoundedString(device.interfacesSummary, 200),
        poeStandard: sanitizeBoundedString(device.poeStandard, 60),
        uplinkSpec: sanitizeBoundedString(device.uplinkSpec, 100),
        wifiStandard: sanitizeBoundedString(device.wifiStandard, 80),
        channelWidthNotes: sanitizeBoundedString(device.channelWidthNotes, 240),
        mediaUrl: sanitizeBoundedString(device.mediaUrl, 500),
        mediaAttribution: sanitizeBoundedString(device.mediaAttribution, 160),
        playbookId: sanitizeFirestoreId(device.playbookId, 'pb'),
        features: (device.features ?? []).map((f) => sanitizeBoundedString(f, 180)).filter(Boolean).slice(0, 12),
        notes: sanitizeBoundedString(device.notes, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const playbook of SEED_PLAYBOOKS) {
      const id = sanitizeFirestoreId(playbook.id, 'pb');
      const ref = doc(db, 'configPlaybooks', id);
      batch.set(ref, {
        ...playbook,
        id,
        deviceId: sanitizeFirestoreId(playbook.deviceId, 'dev'),
        brandId: sanitizeFirestoreId(playbook.brandId, 'brand'),
        title: sanitizeBoundedString(playbook.title, 140),
        cliDialect: sanitizeBoundedString(playbook.cliDialect, 80),
        summary: sanitizeBoundedString(playbook.summary, 400),
        phases: playbook.phases.slice(0, 8),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return {
      brandsCount: SEED_BRANDS.length,
      devicesCount: SEED_DEVICES.length,
      playbooksCount: SEED_PLAYBOOKS.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'brands/devices/configPlaybooks');
  }
}

export async function saveDeviceToFirestore(
  device: DeviceProfile,
  isNew: boolean,
): Promise<DeviceProfile> {
  const id = sanitizeFirestoreId(device.id, 'dev');
  const payload = {
    id,
    brandId: sanitizeFirestoreId(device.brandId, 'brand'),
    brandName: sanitizeBoundedString(device.brandName, 100),
    model: sanitizeBoundedString(device.model, 120),
    sku: sanitizeBoundedString(device.sku, 80),
    category: device.category,
    tier: device.tier,
    formFactor: sanitizeBoundedString(device.formFactor, 80),
    interfacesSummary: sanitizeBoundedString(device.interfacesSummary, 200),
    portCount: Math.max(0, Math.min(512, Number(device.portCount) || 0)),
    poeStandard: sanitizeBoundedString(device.poeStandard, 60) || 'None',
    poeBudgetWatts: Math.max(0, Math.min(10000, Number(device.poeBudgetWatts) || 0)),
    throughputGbps: Math.max(0, Math.min(10000, Number(device.throughputGbps) || 0)),
    uplinkSpec: sanitizeBoundedString(device.uplinkSpec, 100) || '1G RJ45',
    wifiStandard: sanitizeBoundedString(device.wifiStandard, 80),
    channelWidthNotes: sanitizeBoundedString(device.channelWidthNotes, 240),
    maxClients: Math.max(0, Math.min(100000, Number(device.maxClients) || 0)),
    coverageSqFt: Math.max(0, Math.min(100000, Number(device.coverageSqFt) || 0)),
    estimatedPriceUsd: Math.max(0, Math.min(500000, Number(device.estimatedPriceUsd) || 0)),
    mediaUrl: sanitizeBoundedString(device.mediaUrl, 500),
    mediaAttribution: sanitizeBoundedString(device.mediaAttribution, 160),
    playbookId: sanitizeFirestoreId(device.playbookId, 'pb'),
    features: (device.features ?? []).map((f) => sanitizeBoundedString(f, 180)).filter(Boolean).slice(0, 12),
    notes: sanitizeBoundedString(device.notes, 600),
    published: Boolean(device.published),
  };

  const ref = doc(db, 'devices', id);
  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    return payload;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `devices/${id}`);
  }
}

export async function deleteDeviceFromFirestore(deviceId: string): Promise<void> {
  const id = sanitizeFirestoreId(deviceId, 'dev');
  try {
    await deleteDoc(doc(db, 'devices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `devices/${id}`);
  }
}

export async function savePlaybookToFirestore(
  playbook: ConfigPlaybook,
  isNew: boolean,
): Promise<ConfigPlaybook> {
  const id = sanitizeFirestoreId(playbook.id, 'pb');
  const payload: ConfigPlaybook = {
    id,
    deviceId: sanitizeFirestoreId(playbook.deviceId, 'dev'),
    brandId: sanitizeFirestoreId(playbook.brandId, 'brand'),
    title: sanitizeBoundedString(playbook.title, 140),
    cliDialect: sanitizeBoundedString(playbook.cliDialect, 80),
    summary: sanitizeBoundedString(playbook.summary, 400),
    phases: playbook.phases.slice(0, 8),
    defaultParams: playbook.defaultParams,
    published: Boolean(playbook.published),
  };

  const ref = doc(db, 'configPlaybooks', id);
  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    return payload;
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `configPlaybooks/${id}`,
    );
  }
}

export function loadLocalTopologies(): SavedTopology[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_TOPOLOGIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedTopology[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalTopologies(items: SavedTopology[]): void {
  try {
    window.localStorage.setItem(LOCAL_TOPOLOGIES_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchUserTopologies(uid: string): Promise<SavedTopology[]> {
  try {
    const q = query(
      collection(db, 'topologies'),
      where('ownerId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        ownerId: data.ownerId,
        name: data.name,
        environment: data.environment,
        inputs: data.inputs,
        summary: data.summary,
        selectedBrandId: data.selectedBrandId,
        recommendedDeviceIds: Array.isArray(data.recommendedDeviceIds) ? data.recommendedDeviceIds : [],
        checklistCompletedKeys: Array.isArray(data.checklistCompletedKeys) ? data.checklistCompletedKeys : [],
        notes: data.notes || '',
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
        updatedAtIso: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
        storageSource: 'firestore' as const,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'topologies');
  }
}

export async function saveTopologyToFirestore(
  topology: SavedTopology,
  isNew: boolean,
): Promise<SavedTopology> {
  const id = sanitizeFirestoreId(topology.id, 'topo');
  const payload = {
    id,
    ownerId: sanitizeFirestoreId(topology.ownerId, 'user'),
    name: sanitizeBoundedString(topology.name, 120) || 'Untitled Topology',
    environment: topology.environment,
    inputs: topology.inputs,
    summary: topology.summary,
    selectedBrandId: sanitizeFirestoreId(topology.selectedBrandId, 'cisco'),
    recommendedDeviceIds: topology.recommendedDeviceIds.slice(0, 10),
    checklistCompletedKeys: topology.checklistCompletedKeys.slice(0, 40),
    notes: sanitizeBoundedString(topology.notes, 1000),
  };

  const ref = doc(db, 'topologies', id);
  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    return {
      ...topology,
      ...payload,
      storageSource: 'firestore',
      updatedAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `topologies/${id}`,
    );
  }
}

export async function deleteTopologyFromFirestore(topologyId: string): Promise<void> {
  const id = sanitizeFirestoreId(topologyId, 'topo');
  try {
    await deleteDoc(doc(db, 'topologies', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `topologies/${id}`);
  }
}
