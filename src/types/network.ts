export type DeviceCategory = 'access-point' | 'router' | 'switch';

export type DeviceTier = 'Branch' | 'Campus' | 'Enterprise' | 'Industrial' | 'ISP-Edge';

export type EnvironmentProfile =
  | 'Branch Office'
  | 'Campus/Enterprise'
  | 'Hospitality/Retail'
  | 'Warehouse/Industrial'
  | 'ISP/Edge';

export type WallDensity = 'Light Drywall' | 'Standard Office' | 'Concrete/Brick/High-RF';

export type AreaUnit = 'sqft' | 'sqm';

export type NavSection =
  | 'configurator'
  | 'sizing'
  | 'brands'
  | 'topologies'
  | 'admin';

export interface BrandProfile {
  id: string;
  name: string;
  shortName: string;
  osFamily: string;
  managementModel: string;
  licensingModel: string;
  bestFitEnvironments: string[];
  categories: DeviceCategory[];
  supportTier: string;
  websiteUrl: string;
  summary: string;
  published: boolean;
}

export interface DeviceProfile {
  id: string;
  brandId: string;
  brandName: string;
  model: string;
  sku: string;
  category: DeviceCategory;
  tier: DeviceTier;
  formFactor: string;
  interfacesSummary: string;
  portCount: number;
  poeStandard: string;
  poeBudgetWatts: number;
  throughputGbps: number;
  uplinkSpec: string;
  wifiStandard: string;
  channelWidthNotes: string;
  maxClients: number;
  coverageSqFt: number;
  estimatedPriceUsd: number;
  mediaUrl: string;
  mediaAttribution: string;
  playbookId: string;
  features: string[];
  notes: string;
  published: boolean;
}

export interface ConfigParameters {
  hostname: string;
  managementVlan: string;
  managementSubnet: string;
  gatewayIp: string;
  ntpServer: string;
  dnsPrimary: string;
  ssidName: string;
  authMode: 'WPA3-Enterprise-802.1X' | 'WPA3-SAE-Personal' | 'WPA2/WPA3-Transition';
  trunkPorts: string;
  poePorts: string;
  routingProtocol: 'OSPFv2 Area 0' | 'Static Default' | 'eBGP Edge';
  stpPriority: '4096' | '8192' | '32768';
}

export type PlaybookPhaseKey =
  | 'baseline'
  | 'management'
  | 'security'
  | 'qos_rf'
  | 'verification';

export interface PlaybookPhase {
  phaseKey: PlaybookPhaseKey;
  title: string;
  objective: string;
  cliTemplate: string;
  guiChecklist: string[];
  adminUiPortal?: string;
  adminUiSteps?: string[];
  verificationCommands: string[];
}

export interface ConfigPlaybook {
  id: string;
  deviceId: string;
  brandId: string;
  title: string;
  cliDialect: string;
  summary: string;
  phases: PlaybookPhase[];
  defaultParams: ConfigParameters;
  published: boolean;
}

export interface SizingInputs {
  areaValue: number;
  areaUnit: AreaUnit;
  floors: number;
  wallDensity: WallDensity;
  concurrentUsers: number;
  devicesPerUser: number;
  wiredDrops: number;
  poeVoipCount: number;
  poeCameraCount: number;
  environment: EnvironmentProfile;
  poeHeadroomPercent: number;
}

export interface SizingWarning {
  severity: 'info' | 'warning' | 'critical';
  code: string;
  title: string;
  detail: string;
}

export interface SizingSummary {
  totalAreaSqFt: number;
  areaPerFloorSqFt: number;
  peakWirelessClients: number;
  recommendedAps: number;
  apsPerFloor: number;
  apSpacingFeet: number;
  apSpacingMeters: number;
  channelWidthGuidance: string;
  totalWiredPortsNeeded: number;
  recommendedSwitchPorts: number;
  recommendedSwitchCount: number;
  poeEndpointCount: number;
  rawPoeWatts: number;
  totalPoeWattsWithHeadroom: number;
  recommendedUplink: '1G SFP' | '2.5G mGig' | '10G SFP+' | '25G SFP28';
  routerTierGbps: number;
  routerTierLabel: string;
  warnings: SizingWarning[];
}

export interface BomLineItem {
  category: DeviceCategory;
  device: DeviceProfile;
  quantity: number;
  subtotalUsd: number;
}

export interface VendorBomOption {
  brandId: string;
  brandName: string;
  apItem: BomLineItem | null;
  switchItem: BomLineItem | null;
  routerItem: BomLineItem | null;
  totalEstimatedUsd: number;
  totalPoeCapacityWatts: number;
  totalSwitchPorts: number;
  fitScore: number;
  fitNotes: string;
}

export interface SavedTopology {
  id: string;
  ownerId: string;
  name: string;
  environment: EnvironmentProfile;
  inputs: SizingInputs;
  summary: {
    recommendedAps: number;
    apSpacingFeet: number;
    recommendedSwitchPorts: number;
    totalPoeWattsWithHeadroom: number;
    recommendedUplink: string;
    routerTierGbps: number;
  };
  selectedBrandId: string;
  recommendedDeviceIds: string[];
  checklistCompletedKeys: string[];
  notes: string;
  createdAtIso?: string;
  updatedAtIso?: string;
  storageSource?: 'firestore' | 'local';
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  role: 'engineer' | 'admin';
  organization: string;
}

export interface ConfigValidationIssue {
  severity: 'error' | 'warning';
  field: keyof ConfigParameters;
  message: string;
}

export interface DiffLine {
  type: 'unchanged' | 'added' | 'removed';
  text: string;
  lineNumber: number;
}
