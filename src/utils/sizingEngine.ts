import type {
  BrandProfile,
  DeviceProfile,
  EnvironmentProfile,
  SizingInputs,
  SizingSummary,
  SizingWarning,
  VendorBomOption,
  WallDensity,
} from '../types/network';

export const DEFAULT_SIZING_INPUTS: SizingInputs = {
  areaValue: 12000,
  areaUnit: 'sqft',
  floors: 2,
  wallDensity: 'Standard Office',
  concurrentUsers: 160,
  devicesPerUser: 2.2,
  wiredDrops: 56,
  poeVoipCount: 24,
  poeCameraCount: 12,
  environment: 'Campus/Enterprise',
  poeHeadroomPercent: 25,
};

const SQM_TO_SQFT = 10.76391;

const WALL_COVERAGE_SQFT: Record<WallDensity, number> = {
  'Light Drywall': 2200,
  'Standard Office': 1500,
  'Concrete/Brick/High-RF': 950,
};

const ENV_COVERAGE_MULTIPLIER: Record<EnvironmentProfile, number> = {
  'Branch Office': 1.0,
  'Campus/Enterprise': 0.9,
  'Hospitality/Retail': 0.85,
  'Warehouse/Industrial': 1.2,
  'ISP/Edge': 1.0,
};

const ENV_CLIENTS_PER_AP: Record<EnvironmentProfile, number> = {
  'Branch Office': 45,
  'Campus/Enterprise': 38,
  'Hospitality/Retail': 35,
  'Warehouse/Industrial': 50,
  'ISP/Edge': 45,
};

const ENV_THROUGHPUT_MULTIPLIER: Record<EnvironmentProfile, number> = {
  'Branch Office': 1.0,
  'Campus/Enterprise': 1.35,
  'Hospitality/Retail': 1.1,
  'Warehouse/Industrial': 0.9,
  'ISP/Edge': 2.2,
};

const ROUTER_TIERS_GBPS = [1, 2.5, 5, 10, 25, 40];

export function calculateInfrastructureSizing(inputs: SizingInputs): SizingSummary {
  const safeArea = Math.max(250, Number.isFinite(inputs.areaValue) ? inputs.areaValue : 250);
  const floors = Math.max(1, Math.min(40, Math.round(inputs.floors || 1)));
  const concurrentUsers = Math.max(1, Math.round(inputs.concurrentUsers || 1));
  const devicesPerUser = Math.max(1, Math.min(8, inputs.devicesPerUser || 1));
  const wiredDrops = Math.max(0, Math.round(inputs.wiredDrops || 0));
  const poeVoipCount = Math.max(0, Math.round(inputs.poeVoipCount || 0));
  const poeCameraCount = Math.max(0, Math.round(inputs.poeCameraCount || 0));
  const headroomPct = Math.max(20, Math.min(35, Math.round(inputs.poeHeadroomPercent || 25)));

  const totalAreaSqFt = Math.round(
    inputs.areaUnit === 'sqm' ? safeArea * SQM_TO_SQFT : safeArea,
  );
  const areaPerFloorSqFt = Math.round(totalAreaSqFt / floors);

  const peakWirelessClients = Math.ceil(concurrentUsers * devicesPerUser);
  const effectiveApCoverage = Math.round(
    WALL_COVERAGE_SQFT[inputs.wallDensity] * ENV_COVERAGE_MULTIPLIER[inputs.environment],
  );
  const targetClientsPerAp = ENV_CLIENTS_PER_AP[inputs.environment];

  const apsByAreaPerFloor = Math.max(1, Math.ceil(areaPerFloorSqFt / effectiveApCoverage));
  const clientsPerFloor = Math.ceil(peakWirelessClients / floors);
  const apsByCapacityPerFloor = Math.max(1, Math.ceil(clientsPerFloor / targetClientsPerAp));
  const apsPerFloor = Math.max(apsByAreaPerFloor, apsByCapacityPerFloor);
  const recommendedAps = apsPerFloor * floors;

  const rawSpacingFeet = Math.sqrt(areaPerFloorSqFt / apsPerFloor);
  const apSpacingFeet = Math.max(18, Math.min(68, Math.round(rawSpacingFeet)));
  const apSpacingMeters = Math.round(apSpacingFeet * 0.3048 * 10) / 10;

  const clientsPerApActual = peakWirelessClients / recommendedAps;
  let channelWidthGuidance = '2.4 GHz: 20 MHz · 5 GHz: 40 MHz · 6 GHz: 80 MHz';
  if (
    clientsPerApActual >= 32 ||
    inputs.wallDensity === 'Concrete/Brick/High-RF' ||
    inputs.environment === 'Campus/Enterprise'
  ) {
    channelWidthGuidance =
      '2.4 GHz: 20 MHz (Ch 1/6/11) · 5 GHz: 20–40 MHz (DFS) · 6 GHz: 80 MHz PSC';
  } else if (clientsPerApActual <= 18 && inputs.wallDensity === 'Light Drywall') {
    channelWidthGuidance =
      '2.4 GHz: 20 MHz · 5 GHz: 80 MHz · 6 GHz: 160 MHz (low co-channel risk)';
  }

  // Wired & PoE Port Engineering
  const poeEndpointCount = recommendedAps + poeVoipCount + poeCameraCount;
  const totalWiredPortsNeeded = wiredDrops + poeEndpointCount;
  const bufferedPorts = Math.ceil(totalWiredPortsNeeded * 1.25);

  let recommendedSwitchPorts = 24;
  let recommendedSwitchCount = 1;
  if (bufferedPorts <= 24) {
    recommendedSwitchPorts = 24;
    recommendedSwitchCount = 1;
  } else if (bufferedPorts <= 48) {
    recommendedSwitchPorts = 48;
    recommendedSwitchCount = 1;
  } else {
    recommendedSwitchCount = Math.ceil(bufferedPorts / 48);
    recommendedSwitchPorts = recommendedSwitchCount * 48;
  }

  // Realistic PoE Wattage Budget: 25.5W per enterprise Wi-Fi 6E/7 AP, 7W per VoIP phone, 15W per IP Camera
  const rawPoeWatts = Math.round(
    recommendedAps * 25.5 + poeVoipCount * 7 + poeCameraCount * 15,
  );
  const totalPoeWattsWithHeadroom = Math.ceil(rawPoeWatts * (1 + headroomPct / 100));

  // Uplink recommendation
  let recommendedUplink: SizingSummary['recommendedUplink'] = '1G SFP';
  if (
    recommendedSwitchPorts >= 192 ||
    peakWirelessClients >= 500 ||
    inputs.environment === 'ISP/Edge'
  ) {
    recommendedUplink = '25G SFP28';
  } else if (recommendedSwitchPorts >= 48 || recommendedAps >= 5) {
    recommendedUplink = '10G SFP+';
  } else if (recommendedAps >= 2 || totalWiredPortsNeeded >= 20) {
    recommendedUplink = '2.5G mGig';
  }

  // Router / NGFW Throughput Tier
  const estimatedMbps =
    (peakWirelessClients * 12 + wiredDrops * 18) *
    ENV_THROUGHPUT_MULTIPLIER[inputs.environment];
  const rawGbps = Math.max(0.8, estimatedMbps / 1000);
  const routerTierGbps =
    ROUTER_TIERS_GBPS.find((tier) => tier >= rawGbps) ?? 40;

  const routerTierLabel =
    routerTierGbps <= 1
      ? 'Branch 1G NGFW / VPN Gateway'
      : routerTierGbps <= 2.5
        ? 'Mid-Branch 2.5G Multi-WAN Gateway'
        : routerTierGbps <= 5
          ? 'Enterprise 5G DPI Firewall / Router'
          : routerTierGbps <= 10
            ? 'Campus 10G SFP+ Core Edge Router'
            : 'High-Throughput 25G/40G Aggregation Edge';

  // Engineering Warnings
  const warnings: SizingWarning[] = [];

  if (clientsPerApActual > 35) {
    warnings.push({
      severity: 'warning',
      code: 'RF-DENSITY',
      title: 'High Client-to-AP Density',
      detail: `Average ${Math.round(clientsPerApActual)} peak devices per AP. Enforce 5 GHz 20/40 MHz channels, minimum RSSI (-67 dBm), and disable 802.11b legacy rates.`,
    });
  }

  if (inputs.wallDensity === 'Concrete/Brick/High-RF') {
    warnings.push({
      severity: 'warning',
      code: 'RF-ATTENUATION',
      title: 'High RF Attenuation Environment',
      detail:
        'Concrete/brick walls introduce 10–18 dB loss on 5/6 GHz. Place APs inside occupied zones rather than hallways and validate with an active AP-on-a-stick survey.',
    });
  }

  if (totalPoeWattsWithHeadroom > 740) {
    warnings.push({
      severity: 'critical',
      code: 'POE-DUAL-PSU',
      title: 'High PoE Wattage Budget (>740W)',
      detail: `Total buffered PoE demand is ${totalPoeWattsWithHeadroom}W. Specify 802.3bt PoE++ switches with dual redundant power supplies or distribute PoE loads across ${Math.max(2, recommendedSwitchCount)} switches.`,
    });
  }

  if (floors >= 3 && apsPerFloor >= 3) {
    warnings.push({
      severity: 'info',
      code: 'RF-3D-REUSE',
      title: 'Multi-Floor 3D Channel Reuse Required',
      detail: `${floors} floors with ${apsPerFloor} APs/floor require staggered vertical placement and RRM/Auto-RF power caps (11–14 dBm on 5 GHz) to avoid inter-floor bleed.`,
    });
  }

  if (recommendedSwitchCount >= 2) {
    warnings.push({
      severity: 'info',
      code: 'L2-STACKING',
      title: 'Multi-Switch LACP / Stacking Architecture',
      detail: `Deploy ${recommendedSwitchCount} access switches with redundant ${recommendedUplink} uplinks configured in MLAG/LACP and deterministic RSTP root priority (4096).`,
    });
  }

  return {
    totalAreaSqFt,
    areaPerFloorSqFt,
    peakWirelessClients,
    recommendedAps,
    apsPerFloor,
    apSpacingFeet,
    apSpacingMeters,
    channelWidthGuidance,
    totalWiredPortsNeeded,
    recommendedSwitchPorts,
    recommendedSwitchCount,
    poeEndpointCount,
    rawPoeWatts,
    totalPoeWattsWithHeadroom,
    recommendedUplink,
    routerTierGbps,
    routerTierLabel,
    warnings,
  };
}

export function buildVendorBomComparisons(
  summary: SizingSummary,
  devices: DeviceProfile[],
  brands: BrandProfile[],
  environment: EnvironmentProfile,
): VendorBomOption[] {
  const publishedDevices = devices.filter((d) => d.published);
  const options: VendorBomOption[] = [];

  for (const brand of brands.filter((b) => b.published)) {
    const brandDevices = publishedDevices.filter((d) => d.brandId === brand.id);
    if (brandDevices.length === 0) continue;

    const aps = brandDevices.filter((d) => d.category === 'access-point');
    const switches = brandDevices.filter((d) => d.category === 'switch');
    const routers = brandDevices.filter((d) => d.category === 'router');

    // Pick best AP (prefer Wi-Fi 6E/7 for Campus/Enterprise or highest maxClients)
    const bestAp =
      aps.sort((a, b) => {
        const aScore = a.maxClients + (a.wifiStandard.includes('7') ? 200 : a.wifiStandard.includes('6E') ? 100 : 0);
        const bScore = b.maxClients + (b.wifiStandard.includes('7') ? 200 : b.wifiStandard.includes('6E') ? 100 : 0);
        return bScore - aScore;
      })[0] ?? null;

    // Pick best Switch (sufficient PoE budget & port count)
    const bestSwitch =
      switches.sort((a, b) => {
        const aMeetsPoe = a.poeBudgetWatts >= summary.totalPoeWattsWithHeadroom ? 1 : 0;
        const bMeetsPoe = b.poeBudgetWatts >= summary.totalPoeWattsWithHeadroom ? 1 : 0;
        if (aMeetsPoe !== bMeetsPoe) return bMeetsPoe - aMeetsPoe;
        return b.poeBudgetWatts - a.poeBudgetWatts;
      })[0] ?? null;

    // Pick best Router (closest throughput >= routerTierGbps, else highest available)
    const bestRouter =
      routers.sort((a, b) => {
        const aMeets = a.throughputGbps >= summary.routerTierGbps ? 1 : 0;
        const bMeets = b.throughputGbps >= summary.routerTierGbps ? 1 : 0;
        if (aMeets !== bMeets) return bMeets - aMeets;
        if (aMeets && bMeets) return a.throughputGbps - b.throughputGbps;
        return b.throughputGbps - a.throughputGbps;
      })[0] ?? null;

    const apQty = bestAp ? summary.recommendedAps : 0;
    const switchQtyByPorts = bestSwitch
      ? Math.max(1, Math.ceil(summary.recommendedSwitchPorts / Math.max(8, bestSwitch.portCount)))
      : 0;
    const switchQtyByPoe =
      bestSwitch && bestSwitch.poeBudgetWatts > 0 && summary.totalPoeWattsWithHeadroom > 0
        ? Math.max(1, Math.ceil(summary.totalPoeWattsWithHeadroom / bestSwitch.poeBudgetWatts))
        : 0;
    const switchQty = bestSwitch ? Math.max(switchQtyByPorts, switchQtyByPoe, 1) : 0;
    const routerQty = bestRouter ? (environment === 'Campus/Enterprise' || environment === 'ISP/Edge' ? 2 : 1) : 0;

    const apItem = bestAp
      ? {
          category: 'access-point' as const,
          device: bestAp,
          quantity: apQty,
          subtotalUsd: apQty * bestAp.estimatedPriceUsd,
        }
      : null;

    const switchItem = bestSwitch
      ? {
          category: 'switch' as const,
          device: bestSwitch,
          quantity: switchQty,
          subtotalUsd: switchQty * bestSwitch.estimatedPriceUsd,
        }
      : null;

    const routerItem = bestRouter
      ? {
          category: 'router' as const,
          device: bestRouter,
          quantity: routerQty,
          subtotalUsd: routerQty * bestRouter.estimatedPriceUsd,
        }
      : null;

    const totalEstimatedUsd =
      (apItem?.subtotalUsd ?? 0) +
      (switchItem?.subtotalUsd ?? 0) +
      (routerItem?.subtotalUsd ?? 0);

    const totalPoeCapacityWatts = switchItem
      ? switchItem.quantity * switchItem.device.poeBudgetWatts
      : 0;
    const totalSwitchPorts = switchItem
      ? switchItem.quantity * switchItem.device.portCount
      : 0;

    const envMatch = brand.bestFitEnvironments.some((env) =>
      env.toLowerCase().includes(environment.split('/')[0].toLowerCase()),
    );
    const completeness = (apItem ? 30 : 0) + (switchItem ? 30 : 0) + (routerItem ? 25 : 0);
    const throughputBonus =
      routerItem && routerItem.device.throughputGbps >= summary.routerTierGbps ? 10 : 0;
    const envBonus = envMatch ? 5 : 0;
    const fitScore = Math.min(100, completeness + throughputBonus + envBonus);

    const missingParts: string[] = [];
    if (!apItem) missingParts.push('AP');
    if (!switchItem) missingParts.push('Switch');
    if (!routerItem) missingParts.push('Router');

    const fitNotes =
      missingParts.length === 0
        ? envMatch
          ? `Full-stack ${brand.shortName} match for ${environment}${routerQty === 2 ? ' (HA router pair)' : ''}.`
          : `Complete AP + Switch + Router stack (${brand.managementModel}).`
        : `Specialist stack (pair with 3rd-party ${missingParts.join(' & ')}).`;

    options.push({
      brandId: brand.id,
      brandName: brand.name,
      apItem,
      switchItem,
      routerItem,
      totalEstimatedUsd,
      totalPoeCapacityWatts,
      totalSwitchPorts,
      fitScore,
      fitNotes,
    });
  }

  return options.sort((a, b) => b.fitScore - a.fitScore || a.totalEstimatedUsd - b.totalEstimatedUsd);
}
