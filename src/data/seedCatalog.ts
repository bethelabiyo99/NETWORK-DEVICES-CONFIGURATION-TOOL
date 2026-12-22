import type {
  BrandProfile,
  ConfigPlaybook,
  DeviceProfile,
  PlaybookPhase,
} from '../types/network';
import { DEFAULT_CONFIG_PARAMS } from '../utils/configEngine';
import { attachApAdminUiWalkthrough } from './apAdminUiWalkthroughs';

export const VERIFIED_MEDIA_ASSETS = {
  'access-point': '/src/assets/images/hardware_access_point_1797926741172.jpg',
  switch: '/src/assets/images/hardware_managed_switch_1797926743337.jpg',
  router: '/src/assets/images/hardware_edge_router_1797926744273.jpg',
} as const;

export const SEED_BRANDS: BrandProfile[] = [
  {
    id: 'cisco',
    name: 'Cisco Systems',
    shortName: 'Cisco',
    osFamily: 'IOS-XE / Meraki Cloud OS',
    managementModel: 'Catalyst Center, Meraki Dashboard, SSH/NETCONF',
    licensingModel: 'DNA Essentials / Advantage Subscription + Hardware',
    bestFitEnvironments: ['Campus/Enterprise', 'Branch Office', 'ISP/Edge'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: '24x7 TAC / Smart Net',
    websiteUrl: 'https://www.cisco.com',
    summary: 'Enterprise campus gold standard with IOS-XE automation, mGig UPOE+ switching, and Catalyst/Meraki wireless.',
    published: true,
  },
  {
    id: 'ubiquiti',
    name: 'Ubiquiti UniFi',
    shortName: 'UniFi',
    osFamily: 'UniFi OS / UniFi Network Application',
    managementModel: 'Unified Single-Pane Controller (Local / Cloud Key)',
    licensingModel: 'Zero Recurring Hardware Licensing',
    bestFitEnvironments: ['Branch Office', 'Hospitality/Retail', 'Campus/Enterprise'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'UniFi Pro Support / Community',
    websiteUrl: 'https://ui.com',
    summary: 'License-free unified SDN stack delivering Wi-Fi 7 APs, Etherlighting Pro Max PoE switches, and high-throughput Cloud Gateways.',
    published: true,
  },
  {
    id: 'mikrotik',
    name: 'MikroTik',
    shortName: 'MikroTik',
    osFamily: 'RouterOS v7 / SwOS',
    managementModel: 'WinBox, SSH CLI, REST API, TR-069',
    licensingModel: 'Perpetual RouterOS Level 4/5/6 Included',
    bestFitEnvironments: ['ISP/Edge', 'Branch Office', 'Warehouse/Industrial'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'Partner / Consultant Ecosystem',
    websiteUrl: 'https://mikrotik.com',
    summary: 'Unmatched price-to-performance routing and BGP/OSPF edge silicon with full CLI scriptability and CAPsMAN wireless.',
    published: true,
  },
  {
    id: 'aruba',
    name: 'HPE Aruba Networking',
    shortName: 'HPE Aruba',
    osFamily: 'AOS-CX / AOS 10 / InstantOS',
    managementModel: 'Aruba Central Cloud & Local AOS-CX CLI/REST',
    licensingModel: 'Foundation / Advanced Cloud Subscriptions (optional for CX)',
    bestFitEnvironments: ['Campus/Enterprise', 'Hospitality/Retail', 'Branch Office'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'HPE Foundation Care 24x7',
    websiteUrl: 'https://www.arubanetworks.com',
    summary: 'Resilient campus fabric featuring VSX active-active switching, ClearPass 802.1X integration, and AirMatch RF optimization.',
    published: true,
  },
  {
    id: 'omada',
    name: 'TP-Link Omada',
    shortName: 'Omada',
    osFamily: 'Omada SDN OS / JetStream CLI',
    managementModel: 'Omada Hardware, Software, or Cloud-Based Controller',
    licensingModel: 'License-Free Local Controller / Optional Cloud',
    bestFitEnvironments: ['Hospitality/Retail', 'Branch Office', 'Warehouse/Industrial'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'Business Lifetime Hardware Warranty',
    websiteUrl: 'https://www.tp-link.com/omada',
    summary: 'Cost-effective centralized SDN ecosystem covering 10G VPN routers, JetStream PoE+ switches, and ceiling Wi-Fi 7 APs.',
    published: true,
  },
  {
    id: 'fortinet',
    name: 'Fortinet',
    shortName: 'Fortinet',
    osFamily: 'FortiOS / FortiSwitchOS / FortiAPOS',
    managementModel: 'FortiGate Security Fabric (FortiLink) & FortiManager',
    licensingModel: 'FortiGuard UTP / Enterprise Security Bundles',
    bestFitEnvironments: ['Branch Office', 'Campus/Enterprise', 'Hospitality/Retail'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'FortiCare 24x7 Hardware & Threat Intel',
    websiteUrl: 'https://www.fortinet.com',
    summary: 'ASIC-accelerated FortiGate NGFW edge tightly coupled to FortiSwitch and FortiAP over zero-touch FortiLink.',
    published: true,
  },
  {
    id: 'netgate',
    name: 'Netgate pfSense Plus / OPNsense',
    shortName: 'pfSense / OPN',
    osFamily: 'pfSense Plus / OPNsense (FreeBSD)',
    managementModel: 'WebGUI, SSH Shell, FRR Routing Suite, HA CARP',
    licensingModel: 'Included on Netgate Appliances / Open-Source Business Edition',
    bestFitEnvironments: ['Branch Office', 'ISP/Edge', 'Campus/Enterprise'],
    categories: ['router'],
    supportTier: 'TAC Lite / TAC Enterprise',
    websiteUrl: 'https://www.netgate.com',
    summary: 'Transparent FreeBSD-based firewall/router appliances excelling at WireGuard, IPsec, Suricata IDS/IPS, and FRR BGP/OSPF.',
    published: true,
  },
  {
    id: 'juniper',
    name: 'Juniper Networks',
    shortName: 'Juniper',
    osFamily: 'Junos OS / Mist Cloud Architecture',
    managementModel: 'Juniper Mist Cloud & Junos Commit/Rollback CLI',
    licensingModel: 'Mist Cloud Subscription + Perpetual Base Junos',
    bestFitEnvironments: ['Campus/Enterprise', 'ISP/Edge', 'Branch Office'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'JTAC 24x7 Enterprise Care',
    websiteUrl: 'https://www.juniper.net',
    summary: 'Transactional commit-confirmed Junos switching/routing paired with Mist Marvis RF telemetry and SLE assurance.',
    published: true,
  },
  {
    id: 'ruckus',
    name: 'Ruckus Networks',
    shortName: 'Ruckus',
    osFamily: 'FastIron ICX / SmartZone / RUCKUS One',
    managementModel: 'RUCKUS One Cloud, SmartZone, Unleashed',
    licensingModel: 'Controller AP License or Cloud Subscription',
    bestFitEnvironments: ['Hospitality/Retail', 'Campus/Enterprise', 'Warehouse/Industrial'],
    categories: ['access-point', 'switch'],
    supportTier: 'Ruckus WatchDog Support',
    websiteUrl: 'https://www.ruckusnetworks.com',
    summary: 'High-density RF leader with BeamFlex+ adaptive antennas and stackable ICX multi-gigabit PoE++ switching.',
    published: true,
  },
  {
    id: 'huawei',
    name: 'Huawei Enterprise',
    shortName: 'Huawei',
    osFamily: 'VRP / iMaster NCE-Campus',
    managementModel: 'iMaster NCE CloudCampus & VRP CLI',
    licensingModel: 'Hardware Perpetual + Optional NCE License',
    bestFitEnvironments: ['Campus/Enterprise', 'Warehouse/Industrial', 'ISP/Edge'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'Huawei Hi-Care Premier',
    websiteUrl: 'https://e.huawei.com',
    summary: 'High-density AirEngine Wi-Fi 7 smart-antenna APs, CloudEngine switches, and NetEngine AR multi-service routers.',
    published: true,
  },
  {
    id: 'allied-telesis',
    name: 'Allied Telesis',
    shortName: 'Allied Telesis',
    osFamily: 'AlliedWare Plus (AW+)',
    managementModel: 'Vista Manager EX, AMF Plus Self-Healing Fabric, CLI',
    licensingModel: 'Perpetual Switch OS + Optional AMF/UTM Licenses',
    bestFitEnvironments: ['Warehouse/Industrial', 'Campus/Enterprise', 'Branch Office'],
    categories: ['access-point', 'switch', 'router'],
    supportTier: 'Net.Cover 24x7 Hardware Replacement',
    websiteUrl: 'https://www.alliedtelesis.com',
    summary: 'Autonomous Management Framework (AMF Plus) self-healing switches, industrial PoE, and secure UTM branch routers.',
    published: true,
  },
];

export const SEED_DEVICES: DeviceProfile[] = [
  // CISCO
  {
    id: 'cisco-c9300-48uxm',
    brandId: 'cisco',
    brandName: 'Cisco Systems',
    model: 'Catalyst 9300-48UXM',
    sku: 'C9300-48UXM-A',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount (StackWise-480)',
    interfacesSummary: '36x 2.5G + 12x 10G mGig UPOE, 4x 10G/25G Modular Uplink',
    portCount: 48,
    poeStandard: '802.3bt UPOE (60W/port)',
    poeBudgetWatts: 1100,
    throughputGbps: 580,
    uplinkSpec: '4x 10G SFP+ / 2x 40G QSFP+ (NM-8X)',
    wifiStandard: '',
    channelWidthNotes: 'Pairs with 2.5G/5G mGig Wi-Fi 6E/7 APs with full 60W LLDP PoE negotiation.',
    maxClients: 2048,
    coverageSqFt: 0,
    estimatedPriceUsd: 7850,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port Rack Switch',
    playbookId: 'pb-cisco-c9300',
    features: [
      'StackWise-480 architecture with 480 Gbps resilient stacking bandwidth',
      '36x 2.5G + 12x 10G mGig ports delivering 60W 802.3bt UPOE per port',
      'Perpetual & Fast PoE keeps APs and IP phones powered across switch reloads',
      'Hardware MACsec-256 link encryption and Encrypted Traffic Analytics (ETA)',
      'Full Layer 3 OSPF, EIGRP, BGP, and VXLAN EVPN campus fabric support',
      'Dual hot-swappable 1100W power supplies and modular 10G/25G/40G uplinks',
    ],
    notes: 'Dual redundant 1100W AC PSUs recommended for full UPOE load across Wi-Fi 7 APs.',
    published: true,
  },
  {
    id: 'cisco-cw9166i',
    brandId: 'cisco',
    brandName: 'Cisco Systems',
    model: 'Catalyst CW9166I (Meraki / DNA)',
    sku: 'CW9166I-MR',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Ceiling / Wall Mount (Internal Antennas)',
    interfacesSummary: '1x 5G mGig RJ45 (802.3at/bt PoE), Tri-Band 4x4:4',
    portCount: 1,
    poeStandard: '802.3bt (30W full / 802.3at fallback)',
    poeBudgetWatts: 0,
    throughputGbps: 7.78,
    uplinkSpec: '1x 5G/2.5G/1G mGig Ethernet',
    wifiStandard: 'Wi-Fi 6E (802.11ax Tri-Band 2.4/5/6 GHz)',
    channelWidthNotes: '20 MHz (2.4 GHz), 40 MHz (5 GHz Campus), 80 MHz PSC (6 GHz). Enforce WPA3 on 6 GHz.',
    maxClients: 200,
    coverageSqFt: 1650,
    estimatedPriceUsd: 1390,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Enterprise Ceiling AP',
    playbookId: 'pb-cisco-cw9166i',
    features: [
      'Tri-band Wi-Fi 6E (2.4 / 5 / 6 GHz) with 4x4:4 MU-MIMO on every radio',
      'Dual-persona OS: switch between Catalyst 9800 WLC IOS-XE and Meraki Cloud',
      'Dedicated scanning radio for CleanAir Pro spectrum analysis and rogue WIPS',
      '5G Multigigabit uplink with 802.3bt PoE and intelligent 802.3at fallback',
      'Built-in IoT BLE/Zigbee radio and environmental telemetry sensors',
      'WPA3-Enterprise 192-bit security, 802.11r/k/v fast roaming, and Flexible Radio Assignment',
    ],
    notes: 'Supports both Catalyst 9800 WLC IOS-XE and Meraki Cloud management personas.',
    published: true,
  },
  {
    id: 'cisco-c8300-1n1s',
    brandId: 'cisco',
    brandName: 'Cisco Systems',
    model: 'Catalyst 8300-1N1S-4T2X',
    sku: 'C8300-1N1S-4T2X',
    category: 'router',
    tier: 'Enterprise',
    formFactor: '1U Rackmount Edge Router',
    interfacesSummary: '2x 10G SFP+ WAN, 4x 1G RJ45, 1x NIM + 1x SM Slot',
    portCount: 6,
    poeStandard: 'None (Edge Router)',
    poeBudgetWatts: 0,
    throughputGbps: 18,
    uplinkSpec: '2x 10G SFP+ + 4x 1G Copper',
    wifiStandard: '',
    channelWidthNotes: 'Hardware QAT IPsec crypto up to 5 Gbps SD-WAN / IMIX encrypted throughput.',
    maxClients: 5000,
    coverageSqFt: 0,
    estimatedPriceUsd: 5400,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U Edge Router',
    playbookId: 'pb-cisco-c8300',
    features: [
      'Dual 10G SFP+ WAN/LAN interfaces plus 4x 1G copper ports and NIM/SM expansion',
      'Hardware QuickAssist (QAT) IPsec crypto engine delivering up to 5 Gbps SD-WAN',
      'Zone-Based Firewall, Snort IPS, URL filtering, and DNS-layer Umbrella protection',
      'Full BGP, OSPF, EIGRP, MPLS, and DMVPN/FlexVPN enterprise routing stack',
      'Supports IOS-XE Autonomous CLI mode or Cisco Catalyst SD-WAN Controller mode',
      'Dual redundant AC/DC power options and automated ZTP / NETCONF provisioning',
    ],
    notes: 'Supports IOS-XE Autonomous mode and SD-WAN Controller mode with Zone-Based Firewall.',
    published: true,
  },

  // UBIQUITI UNIFI
  {
    id: 'unifi-u7-pro-max',
    brandId: 'ubiquiti',
    brandName: 'Ubiquiti UniFi',
    model: 'UniFi U7 Pro Max',
    sku: 'U7-Pro-Max',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Ceiling Mount Disc (Dedicated Spectral Scan Radio)',
    interfacesSummary: '1x 2.5G RJ45 PoE+, 8 Spatial Streams (2x2 2.4G / 4x4 5G / 2x2 6G)',
    portCount: 1,
    poeStandard: '802.3at PoE+ (25W max)',
    poeBudgetWatts: 0,
    throughputGbps: 15,
    uplinkSpec: '1x 2.5G RJ45',
    wifiStandard: 'Wi-Fi 7 (802.11be Tri-Band 6 GHz)',
    channelWidthNotes: 'Use 40 MHz on 5 GHz in dense offices and 80/160 MHz on 6 GHz with dedicated real-time spectral scanning.',
    maxClients: 220,
    coverageSqFt: 1750,
    estimatedPriceUsd: 279,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Tri-Band Ceiling AP',
    playbookId: 'pb-unifi-u7',
    features: [
      'Wi-Fi 7 (802.11be) tri-band with 6 GHz support and Multi-Link Operation (MLO)',
      'Dedicated real-time spectral scan radio maps RF noise without interrupting clients',
      '8 spatial streams (4x4 on 5 GHz, 2x2 on 6 GHz & 2.4 GHz) for high-density rooms',
      '2.5 GbE RJ45 uplink powered by standard 802.3at PoE+ (25W max draw)',
      'License-free UniFi Network management with Private Pre-Shared Keys (PPSK) & RADIUS',
      '802.11r/k/v fast roaming, band steering, and per-SSID VLAN tagging',
    ],
    notes: 'Dedicated spectral scan engine continuously maps interference without dropping client airtime.',
    published: true,
  },
  {
    id: 'unifi-pro-max-48-poe',
    brandId: 'ubiquiti',
    brandName: 'Ubiquiti UniFi',
    model: 'UniFi Pro Max 48 PoE',
    sku: 'USW-Pro-Max-48-PoE',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount Layer 3 Switch',
    interfacesSummary: '16x 2.5G PoE++/PoE+, 32x 1G PoE+/PoE++, 4x 10G SFP+',
    portCount: 48,
    poeStandard: '802.3bt PoE++ / 802.3at PoE+',
    poeBudgetWatts: 720,
    throughputGbps: 112,
    uplinkSpec: '4x 10G SFP+ (LACP Trunk Ready)',
    wifiStandard: '',
    channelWidthNotes: '16x 2.5G ports align directly with Wi-Fi 7 AP backhaul uplinks.',
    maxClients: 1500,
    coverageSqFt: 0,
    estimatedPriceUsd: 1299,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port PoE++ Switch',
    playbookId: 'pb-unifi-sw48',
    features: [
      '16x 2.5G PoE++ ports plus 32x 1G PoE+/PoE++ ports with 720W total power budget',
      '4x 10G SFP+ fiber uplinks supporting LACP link aggregation and RSTP/MSTP',
      'Etherlighting illuminated ports visually indicate VLAN, speed, and PoE state',
      'Layer 3 inter-VLAN routing, static routes, DHCP server, and ACL traffic control',
      '802.1X RADIUS port authentication, DHCP Guarding, and Storm Control',
      'UniFi SmartPower RPS DC backup input for mission-critical power redundancy',
    ],
    notes: 'Supports UniFi RPS redundant DC power backup and Layer 3 inter-VLAN routing.',
    published: true,
  },
  {
    id: 'unifi-efg-gateway',
    brandId: 'ubiquiti',
    brandName: 'Ubiquiti UniFi',
    model: 'UniFi Enterprise Fortress Gateway',
    sku: 'EFG',
    category: 'router',
    tier: 'Enterprise',
    formFactor: '1U Rackmount Dual-PSU Security Gateway',
    interfacesSummary: '2x 25G SFP28, 2x 10G SFP+, 2x 2.5G RJ45 WAN/LAN',
    portCount: 6,
    poeStandard: 'None (Security Gateway)',
    poeBudgetWatts: 0,
    throughputGbps: 12.5,
    uplinkSpec: '2x 25G SFP28 + 2x 10G SFP+',
    wifiStandard: '',
    channelWidthNotes: '12.5 Gbps IDS/IPS throughput with Shadow Mode active-passive HA failover.',
    maxClients: 5000,
    coverageSqFt: 0,
    estimatedPriceUsd: 1999,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U Enterprise Gateway',
    playbookId: 'pb-unifi-efg',
    features: [
      '2x 25G SFP28 + 2x 10G SFP+ + 2x 2.5G RJ45 interfaces for multi-WAN/core switching',
      '12.5 Gbps full IDS/IPS threat inspection with zero recurring license fees',
      'Shadow Mode active-passive High Availability (HA) for sub-second failover',
      'Hardware SSL/TLS packet inspection, Zone-Based Firewall, and Content Filtering',
      'Native OSPF, BGP, Policy-Based Routing, WireGuard, and Site Magic SD-WAN',
      'Dual hot-swappable power supplies in a 1U enterprise rackmount chassis',
    ],
    notes: 'License-free SSL inspection, NeXT AI Threat Management, and OSPF/BGP dynamic routing.',
    published: true,
  },

  // MIKROTIK
  {
    id: 'mikrotik-ccr2116',
    brandId: 'mikrotik',
    brandName: 'MikroTik',
    model: 'Cloud Core Router CCR2116-12G-4S+',
    sku: 'CCR2116-12G-4S+',
    category: 'router',
    tier: 'ISP-Edge',
    formFactor: '1U Rackmount 16-Core ARM Router',
    interfacesSummary: '4x 10G SFP+, 13x 1G RJ45 (L3HW Offload Switch Chip), Dual PSU',
    portCount: 17,
    poeStandard: 'None (Core Router)',
    poeBudgetWatts: 0,
    throughputGbps: 25,
    uplinkSpec: '4x 10G SFP+ Line-Rate',
    wifiStandard: '',
    channelWidthNotes: 'Capable of multiple full BGP tables, OSPF v2/v3, MPLS, and WireGuard at multi-gigabit speed.',
    maxClients: 10000,
    coverageSqFt: 0,
    estimatedPriceUsd: 995,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U Core Edge Router',
    playbookId: 'pb-mikrotik-ccr2116',
    features: [
      '16-core 64-bit ARM CPU engineered for multi-million-route BGP and ISP peering',
      'Marvell Prestera switch chip with Layer 3 Hardware Offloading (L3HW) at wire speed',
      '4x 10G SFP+ optical cages and 13x 1G RJ45 Ethernet ports with dual redundant PSUs',
      'RouterOS v7 Perpetual Level 6 license with OSPF, BGP, MPLS/VPLS, and WireGuard',
      'M.2 PCIe slot for local logging, container storage, and packet capture retention',
      'Full CLI scripting, WinBox GUI, REST API, and ZeroTier/IPsec hardware acceleration',
    ],
    notes: 'Run RouterOS v7.15+ LTS/Stable for hardware L3 offload and improved BGP multicore convergence.',
    published: true,
  },
  {
    id: 'mikrotik-crs354-48p',
    brandId: 'mikrotik',
    brandName: 'MikroTik',
    model: 'CRS354-48P-4S+2Q+RM',
    sku: 'CRS354-48P-4S+2Q+RM',
    category: 'switch',
    tier: 'Enterprise',
    formFactor: '1U Rackmount 48-Port PoE+ Switch',
    interfacesSummary: '48x 1G PoE-out (802.3af/at + Passive), 4x 10G SFP+, 2x 40G QSFP+',
    portCount: 48,
    poeStandard: '802.3at PoE+ / 26V Passive',
    poeBudgetWatts: 750,
    throughputGbps: 168,
    uplinkSpec: '4x 10G SFP+ + 2x 40G QSFP+',
    wifiStandard: '',
    channelWidthNotes: 'Enable hardware VLAN filtering on bridge1 so all switching remains wire-speed on the Marvell ASIC.',
    maxClients: 1200,
    coverageSqFt: 0,
    estimatedPriceUsd: 899,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port PoE Switch',
    playbookId: 'pb-mikrotik-crs354',
    features: [
      '48x Gigabit PoE-out ports supporting 802.3af/at and 26V passive PoE (750W budget)',
      '4x 10G SFP+ plus 2x 40G QSFP+ high-capacity fiber aggregation uplinks',
      'Dual-boot RouterOS v7 or SwOS with wire-speed Marvell hardware VLAN filtering',
      'Hardware LACP 802.3ad bonding, RSTP/MSTP loop protection, and Port Isolation',
      'Per-port PoE priority, voltage monitoring, and automatic power-cycle watchdog',
      'Dedicated out-of-band RJ45 management port and serial console interface',
    ],
    notes: 'Single-bridge VLAN filtering prevents CPU bottlenecks on RouterOS v7 switches.',
    published: true,
  },
  {
    id: 'mikrotik-cap-ax',
    brandId: 'mikrotik',
    brandName: 'MikroTik',
    model: 'cAP ax (Wi-Fi 6 Ceiling AP)',
    sku: 'cAPGi-5HaxD2HaxD',
    category: 'access-point',
    tier: 'Branch',
    formFactor: 'Ceiling Mount Dual-Band AP',
    interfacesSummary: '2x 1G RJ45 (PoE-in 802.3at + PoE-out passthrough)',
    portCount: 2,
    poeStandard: '802.3at PoE-in (9W base / 28W with PoE-out)',
    poeBudgetWatts: 0,
    throughputGbps: 1.8,
    uplinkSpec: '1x 1G RJ45 + 1G Passthrough',
    wifiStandard: 'Wi-Fi 6 (802.11ax Dual-Band 2.4/5 GHz)',
    channelWidthNotes: 'Use wifi-qcom CAPsMAN v2 provisioning with 20 MHz (2.4 GHz) and 40/80 MHz (5 GHz) + FT 802.11r.',
    maxClients: 90,
    coverageSqFt: 1400,
    estimatedPriceUsd: 129,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Ceiling AP',
    playbookId: 'pb-mikrotik-cap-ax',
    features: [
      'Wi-Fi 6 (802.11ax) dual-band high-gain ceiling antennas (5.5 dBi on 5 GHz)',
      'Quad-core IPQ-6010 ARM CPU with hardware-accelerated WPA3 and IPsec crypto',
      'Dual Gigabit Ethernet ports: 802.3at PoE-in on ether1 + passive PoE-out passthrough',
      'Centralized CAPsMAN v2 controller provisioning with 802.11r/k/v fast roaming',
      'Full RouterOS v7 feature set including VLAN filtering, firewalling, and WireGuard',
      'Low-profile ceiling enclosure with customizable mode button and silent cooling',
    ],
    notes: 'Quad-core IPQ-6010 CPU supports hardware-accelerated WPA3 and IPsec tunnels.',
    published: true,
  },

  // HPE ARUBA
  {
    id: 'aruba-cx-6300m-48g',
    brandId: 'aruba',
    brandName: 'HPE Aruba Networking',
    model: 'Aruba CX 6300M 48G CL6 PoE',
    sku: 'JL661A',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount VSF Stackable Switch',
    interfacesSummary: '48x 1G Class 6 PoE (60W), 4x 10G/25G/50G SFP56',
    portCount: 48,
    poeStandard: '802.3bt Class 6 (60W/port)',
    poeBudgetWatts: 1440,
    throughputGbps: 496,
    uplinkSpec: '4x 25G/50G SFP56',
    wifiStandard: '',
    channelWidthNotes: 'Supports Dynamic Segmentation (UBT) and NAE real-time telemetry scripts.',
    maxClients: 2048,
    coverageSqFt: 0,
    estimatedPriceUsd: 6200,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — AOS-CX Campus Switch',
    playbookId: 'pb-aruba-cx6300',
    features: [
      '48x Class 6 PoE (60W/port) access ports with up to 1440W redundant PoE power',
      '4x 10G/25G/50G SFP56 uplinks supporting 10-member Virtual Switching Framework (VSF)',
      'AOS-CX cloud-native OS with Network Analytics Engine (NAE) telemetry & REST API',
      'Dynamic Segmentation (User-Based Tunneling) integrated with Aruba ClearPass NAC',
      'Full Layer 3 BGP, OSPF, VRF, EVPN-VXLAN, and always-on PoE across upgrades',
      'Dual field-replaceable power supplies and hot-swappable fan trays',
    ],
    notes: 'Dual field-replaceable 1050W/1600W PSUs unlock full 1440W PoE budget.',
    published: true,
  },
  {
    id: 'aruba-ap-655',
    brandId: 'aruba',
    brandName: 'HPE Aruba Networking',
    model: 'Aruba AP-655 Campus Wi-Fi 6E',
    sku: 'R7J39A',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Ceiling Mount Flagship Tri-Band AP',
    interfacesSummary: 'Dual 5G mGig RJ45 (Hitless PoE Failover), 4x4:4 All Bands',
    portCount: 2,
    poeStandard: '802.3bt Class 6 (Dual Redundant PoE)',
    poeBudgetWatts: 0,
    throughputGbps: 7.8,
    uplinkSpec: '2x 5G mGig Ethernet (LACP / Active-Standby)',
    wifiStandard: 'Wi-Fi 6E (802.11ax 4x4:4 Tri-Band)',
    channelWidthNotes: 'Ultra Tri-Band filtering eliminates 5 GHz / 6 GHz adjacent channel interference; AirMatch auto-tunes 40/80 MHz.',
    maxClients: 256,
    coverageSqFt: 1800,
    estimatedPriceUsd: 1495,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Flagship Wi-Fi 6E AP',
    playbookId: 'pb-aruba-ap655',
    features: [
      'Flagship Wi-Fi 6E tri-band 4x4:4 MIMO across 2.4 GHz, 5 GHz, and 6 GHz bands',
      'Dual 5G mGig Ethernet uplinks providing hitless PoE and data failover across switches',
      'Ultra Tri-Band (UTB) hardware filtering eliminates 5 GHz / 6 GHz band interference',
      'AirMatch automated RF optimization and ClientMatch sticky-client steering',
      'Integrated GPS/Fine Timing Measurement (802.11mc) plus BLE 5.0 and Zigbee IoT radios',
      'Zero-Trust WPA3, Enhanced Open (OWE), and role-based PEF firewalling',
    ],
    notes: 'Dual 5G ports support hitless failover across two independent access switches.',
    published: true,
  },
  {
    id: 'aruba-9012-gw',
    brandId: 'aruba',
    brandName: 'HPE Aruba Networking',
    model: 'Aruba 9012 SD-Branch Gateway',
    sku: 'R1B29A',
    category: 'router',
    tier: 'Branch',
    formFactor: '1U Compact Branch Gateway / Controller',
    interfacesSummary: '12x 1G RJ45 (6x PoE+), Dual-WAN SD-WAN, Stateful Firewall',
    portCount: 12,
    poeStandard: '802.3at PoE+ (6 ports, 100W)',
    poeBudgetWatts: 100,
    throughputGbps: 6,
    uplinkSpec: 'Dual 1G Copper/SFP WAN',
    wifiStandard: '',
    channelWidthNotes: 'Terminates up to 32 Campus APs or operates as SD-Branch IPSec VPN gateway.',
    maxClients: 2048,
    coverageSqFt: 0,
    estimatedPriceUsd: 2650,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — Branch Gateway',
    playbookId: 'pb-aruba-9012',
    features: [
      '12x Gigabit RJ45 ports (including 6x 802.3at PoE+ ports with 100W integrated budget)',
      '6 Gbps stateful firewall throughput with Policy Enforcement Firewall (PEF) DPI',
      'SD-Branch orchestration with dynamic WAN path steering, SaaS Express, and IPsec',
      'Terminates up to 32 Campus APs and 2,048 concurrent users for unified branch Wi-Fi',
      'Zero-touch cloud provisioning via HPE Aruba Networking Central with ClearPass NAC',
      'Built-in IDS/IPS, WebCC URL filtering, and live OSPF/BGP dynamic routing',
    ],
    notes: 'Role-based PEF firewall inspects traffic per user/device identity via ClearPass.',
    published: true,
  },

  // TP-LINK OMADA
  {
    id: 'omada-eap773',
    brandId: 'omada',
    brandName: 'TP-Link Omada',
    model: 'Omada EAP773 Wi-Fi 7 AP',
    sku: 'EAP773',
    category: 'access-point',
    tier: 'Branch',
    formFactor: 'Ultra-Slim Ceiling Mount AP',
    interfacesSummary: '1x 10G RJ45 PoE++ Port, Tri-Band BE9300',
    portCount: 1,
    poeStandard: '802.3bt PoE++ (28W max)',
    poeBudgetWatts: 0,
    throughputGbps: 9.3,
    uplinkSpec: '1x 10G mGig RJ45',
    wifiStandard: 'Wi-Fi 7 (802.11be MLO + 320 MHz 6 GHz)',
    channelWidthNotes: 'Cap 6 GHz to 80/160 MHz in multi-AP floorplans; reserve 320 MHz for isolated studio/lab zones.',
    maxClients: 200,
    coverageSqFt: 1600,
    estimatedPriceUsd: 189,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Wi-Fi 7 Ceiling AP',
    playbookId: 'pb-omada-eap773',
    features: [
      'BE9300 Tri-Band Wi-Fi 7 (802.11be) with 320 MHz 6 GHz channels and 4K-QAM',
      'Multi-Link Operation (MLO) and Multi-RU puncturing reduce latency under congestion',
      '10G RJ45 Ethernet uplink powered by 802.3bt PoE++ (ultra-slim 32.5 mm ceiling profile)',
      'Zero-touch adoption into Omada SDN Controller with seamless 802.11k/v/r roaming',
      'WPA3-Enterprise 802.1X, PPSK without RADIUS, captive portal, and rogue AP detection',
      'Omada Mesh self-healing wireless backhaul and automatic RF channel optimization',
    ],
    notes: 'Zero-touch provisioning via Omada SDN Controller with 802.11k/v/r fast roaming.',
    published: true,
  },
  {
    id: 'omada-sg3452xp',
    brandId: 'omada',
    brandName: 'TP-Link Omada',
    model: 'JetStream SG3452XP 48-Port PoE+',
    sku: 'TL-SG3452XP',
    category: 'switch',
    tier: 'Branch',
    formFactor: '1U Rackmount L2+ Managed Switch',
    interfacesSummary: '48x 1G PoE+ RJ45, 4x 10G SFP+ Uplinks',
    portCount: 48,
    poeStandard: '802.3at/af PoE+ (30W/port)',
    poeBudgetWatts: 500,
    throughputGbps: 176,
    uplinkSpec: '4x 10G SFP+',
    wifiStandard: '',
    channelWidthNotes: 'Supports 802.1X RADIUS VLAN assignment, IGMP Snooping v3, and static L3 routing.',
    maxClients: 1000,
    coverageSqFt: 0,
    estimatedPriceUsd: 699,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port PoE+ Switch',
    playbookId: 'pb-omada-sg3452xp',
    features: [
      '48x Gigabit 802.3at/af PoE+ ports backed by a 500W managed PoE power budget',
      '4x 10G SFP+ fiber uplinks with LACP link aggregation and 176 Gbps switching fabric',
      'Dual management mode: Omada SDN Controller or standalone Cisco-like SSH CLI',
      'L2+ Static Routing, DHCP Relay, IGMP Snooping v1/v2/v3, and Voice/Surveillance VLANs',
      'Enterprise security: 802.1X RADIUS, IP-MAC-Port Binding, DHCP Snooping, and DAI',
      '8 priority queues per port with DSCP/802.1p QoS and PoE Auto-Recovery watchdog',
    ],
    notes: 'Ideal price-performance access switch for hospitality, clinics, and SMB branches.',
    published: true,
  },
  {
    id: 'omada-er8411',
    brandId: 'omada',
    brandName: 'TP-Link Omada',
    model: 'Omada ER8411 10G Enterprise VPN Router',
    sku: 'ER8411',
    category: 'router',
    tier: 'Enterprise',
    formFactor: '1U Rackmount Dual-PSU VPN Router',
    interfacesSummary: '2x 10G SFP+ (WAN/LAN), 1x 1G SFP, 8x 1G RJ45',
    portCount: 11,
    poeStandard: 'None (VPN Router)',
    poeBudgetWatts: 0,
    throughputGbps: 9.4,
    uplinkSpec: '2x 10G SFP+ + 1x 1G SFP',
    wifiStandard: '',
    channelWidthNotes: 'Supports up to 300 IPsec tunnels, WireGuard, OpenVPN, and multi-WAN load balancing.',
    maxClients: 2300,
    coverageSqFt: 0,
    estimatedPriceUsd: 349,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 10G VPN Router',
    playbookId: 'pb-omada-er8411',
    features: [
      '2x 10G SFP+ WAN/LAN cages + 1x 1G SFP + 8x 1G RJ45 ports with multi-WAN load balancing',
      '9.4 Gbps NAT throughput with dual redundant internal power supplies',
      'Up to 300 hardware-accelerated IPsec tunnels plus WireGuard, OpenVPN, and L2TP',
      'Quad-core 2.2 GHz ARM enterprise CPU supporting 2.3M concurrent NAT sessions',
      'Stateful SPI firewall, DoS defense, IP/MAC/URL filtering, and VLAN sub-interfaces',
      'Centralized Omada SDN management or standalone Web/CLI administration',
    ],
    notes: 'Redundant dual power supplies deliver high availability at SMB pricing.',
    published: true,
  },

  // FORTINET
  {
    id: 'fortinet-fg-100f',
    brandId: 'fortinet',
    brandName: 'Fortinet',
    model: 'FortiGate 100F NGFW',
    sku: 'FG-100F',
    category: 'router',
    tier: 'Branch',
    formFactor: '1U Rackmount Dual-PSU NGFW Appliance',
    interfacesSummary: '2x 10G SFP+ FortiLink, 18x 1G RJ45, 4x 1G SFP, Dual HA Ports',
    portCount: 22,
    poeStandard: 'None (NGFW Router)',
    poeBudgetWatts: 0,
    throughputGbps: 2.6,
    uplinkSpec: '2x 10G SFP+ FortiLink Fabric',
    wifiStandard: '',
    channelWidthNotes: 'SOC4 ASIC delivers 2.6 Gbps IPS / 1 Gbps full Threat Protection with native SD-WAN.',
    maxClients: 2500,
    coverageSqFt: 0,
    estimatedPriceUsd: 2450,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U NGFW Appliance',
    playbookId: 'pb-fortinet-fg100f',
    features: [
      'Fortinet SOC4 ASIC delivers 20 Gbps firewall, 2.6 Gbps IPS, and 1 Gbps Threat Protection',
      '2x 10G SFP+ FortiLink uplinks + 18x 1G RJ45 + 4x 1G SFP + dedicated HA ports',
      'Native Secure SD-WAN with application-aware SLA health checks and multi-WAN failover',
      'Integrated FortiSwitch and FortiAP controller for unified zero-trust Security Fabric',
      'Deep SSL/TLS inspection, ZTNA access proxy, IPsec/SSL VPN, and BGP/OSPF routing',
      'Dual built-in redundant AC power supplies in a compact 1U rackmount form factor',
    ],
    notes: 'Acts as unified controller for FortiSwitch and FortiAP over FortiLink.',
    published: true,
  },
  {
    id: 'fortinet-fsw-148f-fpoe',
    brandId: 'fortinet',
    brandName: 'Fortinet',
    model: 'FortiSwitch 148F-FPOE',
    sku: 'FS-148F-FPOE',
    category: 'switch',
    tier: 'Branch',
    formFactor: '1U Rackmount Full-PoE Fabric Switch',
    interfacesSummary: '48x 1G PoE+ RJ45, 4x 10G SFP+ FortiLink Uplinks',
    portCount: 48,
    poeStandard: '802.3at/af Full-PoE (all 48 ports)',
    poeBudgetWatts: 740,
    throughputGbps: 176,
    uplinkSpec: '4x 10G SFP+ FortiLink',
    wifiStandard: '',
    channelWidthNotes: 'Auto-discovered by FortiGate via FortiLink with unified NAC policies.',
    maxClients: 1200,
    coverageSqFt: 0,
    estimatedPriceUsd: 1650,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port Fabric Switch',
    playbookId: 'pb-fortinet-fsw148f',
    features: [
      '48x Full-PoE+ Gigabit access ports with a 740W power budget across all 48 ports',
      '4x 10G SFP+ FortiLink uplinks auto-discovered and managed directly by FortiGate',
      'Unified NAC & device profiling automatically assigns VLANs and quarantines threats',
      '802.1X port security, MAB, Dynamic ARP Inspection, and DHCP Snooping',
      'MCLAG / RSTP loop protection, LACP trunks, and DSCP/CoS QoS queuing',
      'Zero-touch FortiLink configuration eliminates standalone switch drift',
    ],
    notes: 'Centralized VLAN, quarantine, and 802.1X enforcement directly from FortiOS.',
    published: true,
  },
  {
    id: 'fortinet-fap-431g',
    brandId: 'fortinet',
    brandName: 'Fortinet',
    model: 'FortiAP 431G Wi-Fi 6E',
    sku: 'FAP-431G',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Indoor Ceiling Mount Tri-Band AP',
    interfacesSummary: '2x 5G mGig RJ45, 4x4:4 Tri-Band + Dedicated Scan Radio',
    portCount: 2,
    poeStandard: '802.3bt PoE++ (31W full)',
    poeBudgetWatts: 0,
    throughputGbps: 7.8,
    uplinkSpec: '2x 5G mGig Ethernet',
    wifiStandard: 'Wi-Fi 6E (802.11ax Tri-Band)',
    channelWidthNotes: 'DARRP auto-channel optimization with 40 MHz on 5 GHz and 80 MHz PSC on 6 GHz.',
    maxClients: 200,
    coverageSqFt: 1700,
    estimatedPriceUsd: 1120,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Security Fabric AP',
    playbookId: 'pb-fortinet-fap431g',
    features: [
      'Tri-band Wi-Fi 6E 4x4:4 MIMO plus dedicated 4th scanning radio for continuous WIDS/WIPS',
      'Dual 5G mGig RJ45 uplinks with 802.3bt PoE++ redundancy and link aggregation',
      'DARRP automated radio resource provisioning optimizes channels and TX power',
      'Zero-Trust tunnel-mode or bridge-mode SSIDs tied directly to FortiGate firewall rules',
      'Integrated BLE/Zigbee IoT radio and USB port for location/beacon services',
      'WPA3-Enterprise/SAE, 802.11r/k/v fast roaming, and per-client airtime fairness',
    ],
    notes: 'Zero-trust wireless segmentation directly tied to FortiGate firewall policies.',
    published: true,
  },

  // NETGATE PFSENSE / OPNSENSE
  {
    id: 'netgate-6100-max',
    brandId: 'netgate',
    brandName: 'Netgate pfSense Plus / OPNsense',
    model: 'Netgate 6100 MAX (pfSense Plus)',
    sku: 'NG-6100-MAX',
    category: 'router',
    tier: 'Branch',
    formFactor: 'Desktop / 1U Rackmount Kit Silent Appliance',
    interfacesSummary: '2x 10G SFP+ WAN, 2x 1G Combo SFP/RJ45, 4x 2.5G Discrete LAN',
    portCount: 8,
    poeStandard: 'None (Firewall Appliance)',
    poeBudgetWatts: 0,
    throughputGbps: 9.8,
    uplinkSpec: '2x 10G SFP+ + 4x 2.5G LAN',
    wifiStandard: '',
    channelWidthNotes: 'Intel Atom C3558R with QuickAssist delivers 9.8 Gbps L3 routing and 1.8 Gbps IPsec IMIX.',
    maxClients: 2000,
    coverageSqFt: 0,
    estimatedPriceUsd: 899,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — Firewall Router Appliance',
    playbookId: 'pb-netgate-6100',
    features: [
      '2x 10G SFP+ optical WAN + 2x 1G Combo SFP/RJ45 + 4x discrete 2.5G LAN interfaces',
      'Intel Atom C3558R with QuickAssist (QAT) hardware crypto for high-speed IPsec/WireGuard',
      'pfSense Plus OS with CARP active-passive High Availability and XML config sync',
      'Suricata/Snort IDS/IPS, pfBlockerNG threat feeds, and FQ-CoDel traffic shaping',
      'FRR dynamic routing suite supporting full OSPFv2/v3, BGP, and BFD failover',
      'Fanless silent industrial aluminum enclosure with optional 1U rackmount kit',
    ],
    notes: 'Supports CARP high-availability failover, pfBlockerNG, Suricata IDS/IPS, and FRR OSPF/BGP.',
    published: true,
  },
  {
    id: 'opnsense-dec2752',
    brandId: 'netgate',
    brandName: 'Netgate pfSense Plus / OPNsense',
    model: 'OPNsense DEC2752 10G Rack Firewall',
    sku: 'DEC2752',
    category: 'router',
    tier: 'Enterprise',
    formFactor: '1U Rackmount Enterprise Firewall',
    interfacesSummary: '2x 10G SFP+, 4x 2.5G Intel RJ45, AMD EPYC Embedded',
    portCount: 6,
    poeStandard: 'None (Firewall Appliance)',
    poeBudgetWatts: 0,
    throughputGbps: 18.5,
    uplinkSpec: '2x 10G SFP+ Optical',
    wifiStandard: '',
    channelWidthNotes: 'High-rate WireGuard, CrowdSec, Zenarmor DPI, and FRR dynamic routing.',
    maxClients: 4000,
    coverageSqFt: 0,
    estimatedPriceUsd: 1490,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U OPNsense Firewall',
    playbookId: 'pb-opnsense-dec2752',
    features: [
      'AMD EPYC Embedded processor delivering 18.5 Gbps stateful firewall throughput',
      '2x 10G SFP+ fiber cages and 4x 2.5G Intel I225/I226 Ethernet interfaces in 1U rack chassis',
      'OPNsense Business Edition with automated snapshots, ZFS boot environments, and REST API',
      'Native WireGuard kernel VPN, OpenVPN, IPsec VTI, and multi-WAN gateway failover',
      'Zenarmor next-gen L7 DPI, CrowdSec collaborative IPS, and Unbound DNS blocklists',
      'FRR routing daemon (OSPF/BGP) and CARP/pfsync stateful HA cluster support',
    ],
    notes: 'Includes OPNsense Business Edition support and native REST API automation.',
    published: true,
  },

  // JUNIPER
  {
    id: 'juniper-ex4100-48mp',
    brandId: 'juniper',
    brandName: 'Juniper Networks',
    model: 'Juniper EX4100-48MP (Mist)',
    sku: 'EX4100-48MP',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount Virtual Chassis Switch',
    interfacesSummary: '16x 10G/5G/2.5G mGig PoE++, 32x 1G PoE++, 4x 25G SFP28',
    portCount: 48,
    poeStandard: '802.3bt Class 8 (90W/port)',
    poeBudgetWatts: 1440,
    throughputGbps: 440,
    uplinkSpec: '4x 25G SFP28 + 4x 25G VCP',
    wifiStandard: '',
    channelWidthNotes: 'EVPN-VXLAN fabric ready with Mist Wired Assurance telemetry.',
    maxClients: 2048,
    coverageSqFt: 0,
    estimatedPriceUsd: 5900,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port mGig Switch',
    playbookId: 'pb-juniper-ex4100',
    features: [
      '16x 10G/5G/2.5G mGig + 32x 1G ports supporting 90W Class 8 802.3bt PoE++ (1440W budget)',
      '4x 25G SFP28 uplinks plus 4x dedicated 25G Virtual Chassis stacking ports',
      'EVPN-VXLAN campus fabric ready with Group-Based Policy micro-segmentation',
      'Junos OS transactional commit-confirmed prevents remote CLI lockout errors',
      'Juniper Mist Wired Assurance streams real-time SLE telemetry and automated root cause',
      'Perpetual & Fast PoE, MACsec AES-256 encryption, and dual redundant PSUs',
    ],
    notes: 'Junos commit-confirmed prevents remote lockout during VLAN/ACL changes.',
    published: true,
  },
  {
    id: 'juniper-mist-ap45',
    brandId: 'juniper',
    brandName: 'Juniper Networks',
    model: 'Juniper Mist AP45 Wi-Fi 6E',
    sku: 'AP45-US',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Ceiling Mount 4x4:4 Tri-Band + vBLE Array',
    interfacesSummary: '1x 5G mGig PoE++ + 1x 1G Secondary, Dedicated 4th Scan Radio',
    portCount: 2,
    poeStandard: '802.3bt PoE++ (31W full)',
    poeBudgetWatts: 0,
    throughputGbps: 7.8,
    uplinkSpec: '1x 5G mGig RJ45',
    wifiStandard: 'Wi-Fi 6E (802.11ax Tri-Band)',
    channelWidthNotes: 'Mist RRM dynamically balances 40 MHz (5 GHz) and 80 MHz (6 GHz) based on SLE telemetry.',
    maxClients: 240,
    coverageSqFt: 1750,
    estimatedPriceUsd: 1450,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Mist Tri-Band AP',
    playbookId: 'pb-juniper-ap45',
    features: [
      'Flagship tri-band Wi-Fi 6E 4x4:4 MIMO + dedicated 4th scanning radio for continuous RRM',
      '16-element directional virtual BLE (vBLE) array for turn-by-turn indoor location & asset tracking',
      '5G mGig PoE++ primary uplink + secondary 1G Ethernet port for resilient backhaul',
      'Mist Cloud AI-native RRM dynamically tunes channel widths, TX power, and SLE baselines',
      'Dynamic Packet Capture (dPCAP) automatically records client failures without onsite probes',
      'Zero-touch claim-code deployment, WPA3-Enterprise, and WxLAN role policies',
    ],
    notes: '16-element virtual BLE antenna array supports indoor wayfinding and asset visibility.',
    published: true,
  },
  {
    id: 'juniper-srx345',
    brandId: 'juniper',
    brandName: 'Juniper Networks',
    model: 'Juniper SRX345 Services Gateway',
    sku: 'SRX345-SYS-JB',
    category: 'router',
    tier: 'Branch',
    formFactor: '1U Rackmount Branch Firewall/Router',
    interfacesSummary: '8x 1G RJ45, 8x 1G SFP, 4x Mini-PIM Slots',
    portCount: 16,
    poeStandard: 'None (Services Gateway)',
    poeBudgetWatts: 0,
    throughputGbps: 5,
    uplinkSpec: '8x 1G SFP Optical',
    wifiStandard: '',
    channelWidthNotes: '5 Gbps stateless firewall, 1.7 Gbps NGFW/IPS, Junos chassis cluster HA.',
    maxClients: 1500,
    coverageSqFt: 0,
    estimatedPriceUsd: 2150,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — 1U Services Gateway',
    playbookId: 'pb-juniper-srx345',
    features: [
      '8x 1G RJ45 + 8x 1G SFP optical ports plus 4x Mini-PIM WAN expansion slots',
      '5 Gbps stateless firewall, 1.7 Gbps IPS, and hardware-accelerated IPsec VPN',
      'Unified Junos OS CLI with commit-confirmed safety and full rollback history',
      'Security Zones, AppSecure L7 firewalling, Sky ATP threat defense, and SD-WAN',
      'Chassis Cluster active-passive/active-active High Availability with stateful failover',
      'Full enterprise routing suite including OSPF, BGP, IS-IS, and routing-instances (VRFs)',
    ],
    notes: 'Unified Junos CLI syntax across switching, routing, and security zones.',
    published: true,
  },

  // RUCKUS
  {
    id: 'ruckus-r770',
    brandId: 'ruckus',
    brandName: 'Ruckus Networks',
    model: 'RUCKUS R770 Wi-Fi 7 Flagship AP',
    sku: '901-R770-US00',
    category: 'access-point',
    tier: 'Enterprise',
    formFactor: 'Ceiling Mount BeamFlex+ Tri-Band AP',
    interfacesSummary: '1x 10G mGig PoE++ + 1x 1G RJ45, Tri-Band 4x4:4 (5/6 GHz)',
    portCount: 2,
    poeStandard: '802.3bt Class 6 (42W max)',
    poeBudgetWatts: 0,
    throughputGbps: 12.2,
    uplinkSpec: '1x 10G mGig RJ45',
    wifiStandard: 'Wi-Fi 7 (802.11be AFC Standard Power Ready)',
    channelWidthNotes: 'BeamFlex+ directional antenna patterns cut co-channel interference by up to 15 dB in auditoriums & hotels.',
    maxClients: 300,
    coverageSqFt: 1950,
    estimatedPriceUsd: 1695,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — High-Density Wi-Fi 7 AP',
    playbookId: 'pb-ruckus-r770',
    features: [
      'Wi-Fi 7 (802.11be) tri-band flagship with 6 GHz AFC Standard Power readiness',
      'Patented BeamFlex+ adaptive antennas dynamically steer RF energy and cut interference by 15 dB',
      '10G mGig PoE++ primary port + 1G secondary RJ45 port for multi-gigabit backhaul',
      'Ultra-high-density airtime fairness supporting 300+ concurrent clients in auditoriums & hotels',
      'Flexible management via RUCKUS One Cloud, SmartZone controllers, or Unleashed',
      'Integrated BLE/Zigbee IoT radio, WPA3/DPSK3 per-device passwords, and ChannelFly RF AI',
    ],
    notes: 'Best-in-class airtime fairness for high-density hospitality and lecture halls.',
    published: true,
  },
  {
    id: 'ruckus-icx8200-48zp2',
    brandId: 'ruckus',
    brandName: 'Ruckus Networks',
    model: 'RUCKUS ICX 8200-48ZP2',
    sku: 'ICX8200-48ZP2',
    category: 'switch',
    tier: 'Campus',
    formFactor: '1U Rackmount Stackable mGig Switch',
    interfacesSummary: '16x 2.5G + 32x 1G PoE++ (90W), 4x 25G SFP28',
    portCount: 48,
    poeStandard: '802.3bt PoE++ (90W/port)',
    poeBudgetWatts: 1480,
    throughputGbps: 344,
    uplinkSpec: '4x 25G SFP28 (Stacking / Uplink)',
    wifiStandard: '',
    channelWidthNotes: '12-unit long-distance stacking over 25G fiber with zero-touch AP provisioning.',
    maxClients: 2048,
    coverageSqFt: 0,
    estimatedPriceUsd: 4850,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — 48-Port PoE++ Switch',
    playbookId: 'pb-ruckus-icx8200',
    features: [
      '16x 2.5G mGig + 32x 1G ports all delivering up to 90W 802.3bt PoE++ (1480W budget)',
      '4x 25G SFP28 ports supporting 12-unit long-distance stacking up to 10 km over fiber',
      'Perpetual PoE keeps access points and cameras energized through warm software reboots',
      'Full Layer 3 OSPF, RIP, VRRP, PIM multicast, and VXLAN campus edge capabilities',
      'Zero-touch provisioning with RUCKUS One / SmartZone and automated AP port profiling',
      'Dual hot-swappable power supplies and fans for continuous campus availability',
    ],
    notes: 'Perpetual PoE keeps APs and cameras energized across warm switch reboots.',
    published: true,
  },

  // HUAWEI
  {
    id: 'huawei-airengine-6776',
    brandId: 'huawei',
    brandName: 'Huawei Enterprise',
    model: 'AirEngine 6776-56TP Wi-Fi 7',
    sku: 'AE6776-56TP',
    category: 'access-point',
    tier: 'Campus',
    formFactor: 'Ceiling Mount Smart Antenna Tri-Band AP',
    interfacesSummary: '1x 10G mGig RJ45 + 1x 10G SFP+ Optical Port',
    portCount: 2,
    poeStandard: '802.3bt PoE++ (32W max)',
    poeBudgetWatts: 0,
    throughputGbps: 10.75,
    uplinkSpec: '1x 10G RJ45 or 10G SFP+ Fiber',
    wifiStandard: 'Wi-Fi 7 (802.11be Tri-Band)',
    channelWidthNotes: 'Co-planar smart antennas suppress adjacent floor interference; configure 40 MHz (5G) / 80 MHz (6G).',
    maxClients: 240,
    coverageSqFt: 1800,
    estimatedPriceUsd: 980,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Wi-Fi 7 Smart Antenna AP',
    playbookId: 'pb-huawei-ae6776',
    features: [
      'Wi-Fi 7 (802.11be) tri-band with 10.75 Gbps aggregate rate and 4K-QAM / MLO support',
      'Co-planar Smart Antennas track mobile devices and suppress adjacent-floor bleed',
      'Hybrid uplink architecture: 1x 10G mGig RJ45 PoE++ plus 1x 10G SFP+ optical cage',
      'Wi-Fi Shield physical-layer encryption protects sensitive enterprise traffic from eavesdropping',
      'Supports Fit AP, Fat AP, and iMaster NCE-Campus cloud management modes',
      'Zero-roaming latency optimization and built-in IoT slot for RFID/BLE telemetry',
    ],
    notes: 'Integrated 10G optical SFP+ port supports hybrid copper-fiber long-distance warehouse drops.',
    published: true,
  },
  {
    id: 'huawei-s5735-l48p4x',
    brandId: 'huawei',
    brandName: 'Huawei Enterprise',
    model: 'CloudEngine S5735-L48P4X-A',
    sku: 'S5735-L48P4X-A1',
    category: 'switch',
    tier: 'Enterprise',
    formFactor: '1U Rackmount iStack Managed Switch',
    interfacesSummary: '48x 1G PoE+ RJ45, 4x 10G SFP+ Uplinks',
    portCount: 48,
    poeStandard: '802.3at PoE+ (Perpetual PoE)',
    poeBudgetWatts: 740,
    throughputGbps: 176,
    uplinkSpec: '4x 10G SFP+',
    wifiStandard: '',
    channelWidthNotes: 'VRP CLI with Eth-Trunk LACP, MSTP/RSTP, and NAC 802.1X authentication.',
    maxClients: 1500,
    coverageSqFt: 0,
    estimatedPriceUsd: 1420,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — CloudEngine PoE+ Switch',
    playbookId: 'pb-huawei-s5735',
    features: [
      '48x Gigabit 802.3at PoE+ access ports with 740W power budget and Perpetual PoE',
      'Fast PoE restores power to IP phones and APs within 10 seconds of cold power-on',
      '4x 10G SFP+ fiber uplinks with iStack virtual switching and Eth-Trunk LACP',
      'VRP OS CLI + iMaster NCE cloud management with telemetry and automated PnP',
      'Enterprise L2/L3 features: OSPF, static routing, MSTP/RSTP, NAC 802.1X, and DHCP Snooping',
      'Intelligent silent fan speed adjustment and built-in surge protection',
    ],
    notes: 'Fast PoE restores power to endpoints within 10 seconds of cold boot.',
    published: true,
  },
  {
    id: 'huawei-ar6280',
    brandId: 'huawei',
    brandName: 'Huawei Enterprise',
    model: 'NetEngine AR6280 Enterprise Router',
    sku: 'AR6280-S',
    category: 'router',
    tier: 'Enterprise',
    formFactor: '2U Modular Enterprise Edge Router',
    interfacesSummary: '10x 10G SFP+, 14x 1G RJ45, Modular SIC/WSIC Expansion',
    portCount: 24,
    poeStandard: 'None (Enterprise Router)',
    poeBudgetWatts: 0,
    throughputGbps: 15,
    uplinkSpec: '10x 10G SFP+ Optical',
    wifiStandard: '',
    channelWidthNotes: 'Multi-core forwarding + hardware IPsec/SD-WAN with OSPF, IS-IS, and BGP.',
    maxClients: 5000,
    coverageSqFt: 0,
    estimatedPriceUsd: 3850,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — Enterprise Edge Router',
    playbookId: 'pb-huawei-ar6280',
    features: [
      '10x 10G SFP+ optical ports + 14x 1G RJ45 plus modular SIC/WSIC expansion bays',
      '15 Gbps multi-core forwarding with hardware IPsec, EVPN, and SD-WAN path steering',
      'Enterprise routing stack: BGP, OSPF, IS-IS, MPLS L3VPN, and BFD fast detection',
      'Integrated Zone-Based Firewall, IPS, URL filtering, and DDoS flood mitigation',
      'Dual hot-swappable power modules and replaceable SRU routing control plane',
      'Managed via VRP CLI, NETCONF/YANG, or iMaster NCE-Campus SD-WAN controller',
    ],
    notes: 'Dual redundant power modules and SRU routing engine support mission-critical WAN edges.',
    published: true,
  },

  // ALLIED TELESIS
  {
    id: 'allied-x530l-52gpx',
    brandId: 'allied-telesis',
    brandName: 'Allied Telesis',
    model: 'SwitchBlade / x530L-52GPX',
    sku: 'AT-x530L-52GPX',
    category: 'switch',
    tier: 'Industrial',
    formFactor: '1U Rackmount VCStack Managed Switch',
    interfacesSummary: '48x 1G PoE+ RJ45, 4x 10G SFP+ Uplinks',
    portCount: 48,
    poeStandard: '802.3at PoE+ (Continuous PoE)',
    poeBudgetWatts: 740,
    throughputGbps: 176,
    uplinkSpec: '4x 10G SFP+ VCStack',
    wifiStandard: '',
    channelWidthNotes: 'AMF Plus enables zero-touch switch replacement and automated backup.',
    maxClients: 1500,
    coverageSqFt: 0,
    estimatedPriceUsd: 2180,
    mediaUrl: VERIFIED_MEDIA_ASSETS.switch,
    mediaAttribution: 'NetForge Studio Hardware Reference — x530L PoE+ Switch',
    playbookId: 'pb-allied-x530l',
    features: [
      '48x Gigabit 802.3at PoE+ ports (740W budget) with Continuous PoE across firmware updates',
      '4x 10G SFP+ uplinks supporting VCStack virtual chassis stacking and LACP',
      'AMF Plus self-healing fabric enables zero-touch switch replacement and auto-backup',
      'EPSRing (Ethernet Protection Switched Ring) delivers sub-50ms industrial ring failover',
      'AlliedWare Plus CLI with OSPF, Active Fiber Monitoring, 802.1X, and DHCP Snooping',
      'Vista Manager EX visual topology mapping and real-time link health analytics',
    ],
    notes: 'EPSRing optical ring protection provides sub-50ms failover for industrial plants.',
    published: true,
  },
  {
    id: 'allied-tq6702e-gen2',
    brandId: 'allied-telesis',
    brandName: 'Allied Telesis',
    model: 'TQ6702e GEN2 Industrial Wi-Fi 6',
    sku: 'AT-TQ6702e-GEN2',
    category: 'access-point',
    tier: 'Industrial',
    formFactor: 'IP67 Rugged Outdoor / Warehouse AP',
    interfacesSummary: '1x 5G mGig PoE+ RJ45 + 1x 1G SFP Fiber Uplink, 4x4:4',
    portCount: 2,
    poeStandard: '802.3at PoE+ (25.5W)',
    poeBudgetWatts: 0,
    throughputGbps: 4.8,
    uplinkSpec: '1x 5G mGig or 1G SFP Fiber',
    wifiStandard: 'Wi-Fi 6 (802.11ax Dual-Band IP67)',
    channelWidthNotes: 'Autonomous Wave Control (AWC) + Channel Blanket mode eliminates roaming drops for warehouse scanners.',
    maxClients: 180,
    coverageSqFt: 2100,
    estimatedPriceUsd: 1150,
    mediaUrl: VERIFIED_MEDIA_ASSETS['access-point'],
    mediaAttribution: 'NetForge Studio Hardware Reference — Rugged Wi-Fi 6 AP',
    playbookId: 'pb-allied-tq6702e',
    features: [
      'IP67 weatherproof rugged housing rated for -40°C to +65°C industrial & outdoor sites',
      'Dual-band Wi-Fi 6 (802.11ax) 4x4:4 MIMO with external N-type antenna flexibility',
      'Hybrid 5G mGig PoE+ copper port plus native 1G SFP fiber cage for long warehouse spans',
      'Autonomous Wave Control (AWC) + Channel Blanket mode removes roaming drops for handheld scanners',
      'WPA3-Enterprise 802.1X, Captive Portal, VLAN-per-SSID, and rogue AP containment',
      'Centralized Vista Manager EX / AWC management or standalone Web/CLI provisioning',
    ],
    notes: 'Extended -40C to +65C operating rating with native SFP cage for warehouse high-bay spans.',
    published: true,
  },
  {
    id: 'allied-ar4050s',
    brandId: 'allied-telesis',
    brandName: 'Allied Telesis',
    model: 'AR4050S-5G UTM Firewall Router',
    sku: 'AT-AR4050S-5G',
    category: 'router',
    tier: 'Branch',
    formFactor: '1U Rackmount UTM Security Router',
    interfacesSummary: '2x 1G Combo WAN, 8x 1G LAN, Integrated 5G Cellular Backup',
    portCount: 10,
    poeStandard: 'None (UTM Router)',
    poeBudgetWatts: 0,
    throughputGbps: 2.5,
    uplinkSpec: '2x 1G SFP/RJ45 + 5G LTE Failover',
    wifiStandard: '',
    channelWidthNotes: 'AlliedWare Plus CLI with SD-WAN link steering, IPsec VPN, and AMF Master role.',
    maxClients: 800,
    coverageSqFt: 0,
    estimatedPriceUsd: 1590,
    mediaUrl: VERIFIED_MEDIA_ASSETS.router,
    mediaAttribution: 'NetForge Studio Hardware Reference — UTM Branch Router',
    playbookId: 'pb-allied-ar4050s',
    features: [
      'Integrated 5G/LTE cellular modem provides automatic WAN survivability on fiber cuts',
      '2x 1G Combo SFP/RJ45 WAN ports + 8x 1G LAN ports in a rackmount UTM chassis',
      'Built-in AMF Plus Master role automates backup and recovery for downstream switches',
      'Next-Gen UTM security: Deep Packet Inspection, IPS, Malware Protection, and Web Control',
      'SD-WAN dynamic application routing, IPsec site-to-site VPN, and OSPF/BGP support',
      'AlliedWare Plus CLI with unified firewall zones and Vista Manager EX dashboards',
    ],
    notes: 'Ideal branch/industrial gateway with built-in cellular WAN survivability.',
    published: true,
  },
];

function ensureStepList(customSteps: string[], defaults: string[]): string[] {
  const cleaned = customSteps.filter((step) => step.trim().length > 0);
  if (cleaned.length >= 3) return cleaned;
  const merged = [...cleaned];
  for (const fallback of defaults) {
    if (merged.length >= 3) break;
    if (!merged.includes(fallback)) merged.push(fallback);
  }
  return merged;
}

function createStandardFivePhases(spec: {
  baselineCli: string;
  managementCli: string;
  securityCli: string;
  qosRfCli: string;
  verificationCli: string;
  baselineChecks: string[];
  managementChecks: string[];
  securityChecks: string[];
  qosRfChecks: string[];
  verifyChecks: string[];
  verifyCmds: string[];
}): PlaybookPhase[] {
  return [
    {
      phaseKey: 'baseline',
      title: '1. Baseline & Firmware Hardening',
      objective: 'Set hostname, time synchronization, DNS, logging, and verified firmware baseline.',
      cliTemplate: spec.baselineCli,
      guiChecklist: ensureStepList(spec.baselineChecks, [
        'Connect via console or out-of-band management port and upgrade to the latest vendor LTS firmware release.',
        'Apply hostname {{hostname}}, NTP server {{ntpServer}}, and primary DNS {{dnsPrimary}} using the CLI or Web UI.',
        'Enable LLDP neighbor discovery and remote syslog auditing before connecting production uplinks.',
      ]),
      verificationCommands: [spec.verifyCmds[0] || 'show version'],
    },
    {
      phaseKey: 'management',
      title: '2. Management Plane & VLANs',
      objective: 'Isolate management SVI/interface on dedicated VLAN and configure uplink trunks & PoE budget.',
      cliTemplate: spec.managementCli,
      guiChecklist: ensureStepList(spec.managementChecks, [
        'Create dedicated Management VLAN {{managementVlan}} and assign management IP {{mgmtHostIp}}/{{cidrPrefix}} with gateway {{gatewayIp}}.',
        'Configure uplink trunk interfaces ({{trunkPorts}}) with explicit allowed VLAN lists and a non-default native VLAN.',
        'Confirm reachability to the gateway and verify uplink speed/duplex and PoE power allocation on {{poePorts}}.',
      ]),
      verificationCommands: [spec.verifyCmds[1] || 'show vlan brief'],
    },
    {
      phaseKey: 'security',
      title: '3. Security, ACLs & 802.1X NAC',
      objective: 'Enforce SSHv2-only access, management ACLs, DHCP Snooping/DAI, and 802.1X / WPA3 auth.',
      cliTemplate: spec.securityCli,
      guiChecklist: ensureStepList(spec.securityChecks, [
        'Disable unencrypted Telnet/HTTP services and enforce SSHv2 + HTTPS restricted to management subnet {{managementSubnet}}.',
        'Apply management ACLs and enable Layer 2 protections (DHCP Snooping, Dynamic ARP Inspection, or WPA3/802.1X {{authMode}}).',
        'Verify RADIUS/TACACS+ AAA authentication and confirm unauthorized hosts cannot access the management plane.',
      ]),
      verificationCommands: [spec.verifyCmds[2] || 'show access-lists'],
    },
    {
      phaseKey: 'qos_rf',
      title: '4. QoS, Routing & RF Tuning',
      objective: 'Configure DSCP QoS queues, RSTP deterministic root priority, routing protocol, or RF channel plan.',
      cliTemplate: spec.qosRfCli,
      guiChecklist: ensureStepList(spec.qosRfChecks, [
        'Apply DSCP QoS trust boundaries to prioritize voice (EF/46) and real-time control traffic across uplinks.',
        'Configure deterministic Spanning Tree priority ({{stpPriority}}) with edge-port BPDU Guard or RF channel/power plan for {{ssidName}}.',
        'Validate dynamic routing ({{routingProtocol}}) or wireless client roaming parameters (802.11r/k/v) under load.',
      ]),
      verificationCommands: [spec.verifyCmds[3] || 'show spanning-tree summary'],
    },
    {
      phaseKey: 'verification',
      title: '5. Verification & Post-Change Audit',
      objective: 'Validate forwarding health, PoE draw, routing adjacencies, and persist startup configuration.',
      cliTemplate: spec.verificationCli,
      guiChecklist: ensureStepList(spec.verifyChecks, [
        'Run the post-change verification commands below to confirm interface links, VLAN tagging, PoE draw, and routing/RF health.',
        'Save the running configuration to startup flash/NVRAM so settings survive power cycles.',
        'Export the parameterized runbook (.txt/.json) and archive a golden configuration backup in your NOC repository.',
      ]),
      verificationCommands: spec.verifyCmds,
    },
  ];
}

const RAW_SEED_PLAYBOOKS: ConfigPlaybook[] = [
  // CISCO C9300
  {
    id: 'pb-cisco-c9300',
    deviceId: 'cisco-c9300-48uxm',
    brandId: 'cisco',
    title: 'Catalyst 9300 Optimum Campus Access Switch Playbook',
    cliDialect: 'Cisco IOS-XE 17.x',
    summary: 'Deterministic RSTP, UPOE+ mGig provisioning, IBNS 2.0 802.1X, and AutoQoS DSCP trust for Cisco Catalyst 9300.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-ACC-C9300-01', trunkPorts: 'Te1/1/1-2', poePorts: 'Tw1/0/1-36' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
no ip domain-lookup
ip name-server {{dnsPrimary}}
ntp server {{ntpServer}} prefer
clock timezone UTC 0 0
service timestamps log datetime msec localtime show-timezone
service password-encryption
logging buffered 65536 informational
lldp run
end`,
      managementCli: `configure terminal
vlan {{managementVlan}}
 name MGMT_OOB
!
interface Vlan{{managementVlan}}
 description Management SVI
 ip address {{mgmtHostIp}} {{subnetMask}}
 no shutdown
!
ip default-gateway {{gatewayIp}}
!
interface range {{trunkPorts}}
 description UPLINK_CORE_LACP
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan {{managementVlan}},10,20,30
 channel-group 1 mode active
!
interface range {{poePorts}}
 description ACCESS_POE_ENDPOINTS
 switchport mode access
 power inline auto
 power inline police
 spanning-tree portfast
 spanning-tree bpduguard enable
end`,
      securityCli: `configure terminal
ip ssh version 2
ip ssh time-out 60
ip ssh authentication-retries 3
no ip http server
no ip http secure-server
!
ip access-list standard ACL_MGMT_VTY
 permit {{networkIp}} {{wildcardMask}}
 deny any log
!
line vty 0 15
 access-class ACL_MGMT_VTY in
 transport input ssh
 exec-timeout 10 0
!
ip dhcp snooping
ip dhcp snooping vlan 10,20,30
ip arp inspection vlan 10,20,30
dot1x system-auth-control
end`,
      qosRfCli: `configure terminal
spanning-tree mode rapid-pvst
spanning-tree vlan 1-4094 priority {{stpPriority}}
!
! Trust DSCP on AP & VoIP ports; enforce EF (46) priority queue
interface range {{poePorts}}
 auto qos trust dscp
 storm-control broadcast level 10.00
 storm-control multicast level 15.00
!
! Routing baseline: {{routingProtocol}}
ip routing
router ospf 1
 router-id {{mgmtHostIp}}
 passive-interface default
 no passive-interface Vlan{{managementVlan}}
 network {{networkIp}} {{wildcardMask}} area 0
end`,
      verificationCli: `write memory
show version | include IOS XE|Uptime
show power inline
show etherchannel summary
show spanning-tree root
show ip ospf neighbor`,
      baselineChecks: [
        'Verify IOS-XE 17.9.x or 17.12.x Recommended Release installed via `install add file ... activate commit`.',
        'Confirm dual PSU operational status and StackWise-480 ring redundancy.',
        'Verify NTP stratum lock against {{ntpServer}}.',
      ],
      managementChecks: [
        'Verify Management SVI {{mgmtHostIp}}/{{cidrPrefix}} responds to ICMP/SSH from NOC jump host.',
        'Confirm native VLAN is parked on unused VLAN 999 across {{trunkPorts}}.',
        'Confirm PoE policing is active on {{poePorts}} to isolate faulty cabling.',
      ],
      securityChecks: [
        'Confirm Telnet and HTTP are completely disabled on VTY lines.',
        'Verify DHCP Snooping trust is enabled ONLY on {{trunkPorts}}.',
        'Validate RADIUS server reachability for 802.1X ({{authMode}}).',
      ],
      qosRfChecks: [
        'Confirm Rapid-PVST root bridge priority is set to {{stpPriority}}.',
        'Verify DSCP EF (Voice) and CS4 (Video) queue counters increment under load.',
      ],
      verifyChecks: [
        'Save running configuration to startup NVRAM (`write memory`).',
        'Archive golden config snapshot to NetForge runbook repository.',
      ],
      verifyCmds: [
        'show version | include IOS XE',
        'show interfaces trunk',
        'show ip dhcp snooping',
        'show spanning-tree summary',
        'show power inline',
      ],
    }),
  },

  // CISCO CW9166I AP
  {
    id: 'pb-cisco-cw9166i',
    deviceId: 'cisco-cw9166i',
    brandId: 'cisco',
    title: 'Catalyst CW9166I / 9800 WLC High-Density Wi-Fi 6E Playbook',
    cliDialect: 'Cisco IOS-XE 9800 WLC CLI',
    summary: 'Tri-band 2.4/5/6 GHz RF profiles, WPA3-Enterprise 802.1X, 802.11r/k/v fast roaming, and CleanAir tuning.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-FL1-CW9166-01', trunkPorts: 'GigabitEthernet0', poePorts: '5G-mGig-UPOE' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ntp server {{ntpServer}}
ip name-server {{dnsPrimary}}
ap country US
ap dot11 6ghz shutdown
ap dot11 5ghz shutdown
! Confirm CW9166I negotiated 802.3bt (30W) via LLDP before enabling 6 GHz radio
end`,
      managementCli: `configure terminal
vlan {{managementVlan}}
 name AP_MGMT
!
wireless profile flex FLX-CAMPUS-01
 native-vlan-id {{managementVlan}}
 vlan-name CORP_DATA
  vlan-id 20
!
wireless tag site SITE-CAMPUS-01
 description Campus Floor Site Tag ({{managementSubnet}})
 flex-profile FLX-CAMPUS-01
end`,
      securityCli: `configure terminal
wlan {{ssidName}} 10 {{ssidName}}
 security wpa wpa3
 security wpa akm dot1x
 security pmf mandatory
 security dot1x authentication-list RADIUS_CORP
 ft adaptive
 no shutdown
!
! Auth mode profile: {{authMode}}
! Enforce Protected Management Frames (PMF) required for 6 GHz compliance
end`,
      qosRfCli: `configure terminal
ap dot11 24ghz rf-profile RF-24G-HD
 rate RATE_1M unsupported
 rate RATE_2M unsupported
 rate RATE_5_5M unsupported
 rate RATE_11M unsupported
 rate RATE_12M mandatory
 tx-power-min 5
 tx-power-max 11
!
ap dot11 5ghz rf-profile RF-5G-HD
 channel chan-width 40
 rate RATE_12M mandatory
 tx-power-min 8
 tx-power-max 17
!
ap dot11 6ghz rf-profile RF-6G-PSC
 channel chan-width 80
 channel psc-en
 no shutdown
end`,
      verificationCli: `write memory
show ap summary
show ap name {{hostname}} config general
show wlan summary
show ap dot11 6ghz summary
show wireless client summary`,
      baselineChecks: [
        'Confirm AP negotiates 2.5G/5G mGig link speed and 802.3bt PoE power on switch port.',
        'Verify regulatory domain country code matches physical deployment site.',
      ],
      managementChecks: [
        'Verify CAPWAP tunnel forms cleanly from {{managementSubnet}} to WLC/Meraki cloud.',
        'Confirm AP management VLAN {{managementVlan}} is untagged native on AP switch port.',
      ],
      securityChecks: [
        'Validate {{authMode}} with mandatory 802.11w PMF for 6 GHz compatibility.',
        'Verify 802.11r Fast Transition (Adaptive) for iOS/Windows roaming.',
      ],
      qosRfChecks: [
        'Disable 802.11b legacy rates (1–11 Mbps) to minimize management beacon airtime.',
        'Lock 6 GHz radio to Preferred Scanning Channels (PSC) at 80 MHz.',
      ],
      verifyChecks: [
        'Walk test roaming threshold (-67 dBm) and verify zero packet loss during VoIP call.',
        'Confirm CleanAir spectrum score > 90% on 5 GHz and 6 GHz.',
      ],
      verifyCmds: [
        'show ap summary',
        'show ap dot11 5ghz channel',
        'show wlan name {{ssidName}}',
        'show ap dot11 6ghz summary',
        'show wireless client summary',
      ],
    }),
  },

  // CISCO C8300 ROUTER
  {
    id: 'pb-cisco-c8300',
    deviceId: 'cisco-c8300-1n1s',
    brandId: 'cisco',
    title: 'Catalyst 8300 Edge Router & ZBFW Playbook',
    cliDialect: 'Cisco IOS-XE Routing CLI',
    summary: 'Hardened WAN edge routing with OSPF/eBGP, Zone-Based Firewall, CoPP control-plane protection, and QoS shaping.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'RTR-EDGE-C8300-01', trunkPorts: 'Te0/0/4-5', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ip cef
no ip source-route
no ip proxy-arp
ntp server {{ntpServer}}
ip name-server {{dnsPrimary}}
service tcp-keepalives-in
service tcp-keepalives-out
end`,
      managementCli: `configure terminal
interface TenGigabitEthernet0/0/4.{{managementVlan}}
 description LAN_CORE_MGMT_SUBIF
 encapsulation dot1Q {{managementVlan}}
 ip address {{gatewayIp}} {{subnetMask}}
 no ip redirects
 no ip unreachables
!
interface TenGigabitEthernet0/0/5
 description WAN_ISP_PRIMARY
 bandwidth 10000000
 no shutdown
end`,
      securityCli: `configure terminal
ip ssh version 2
login block-for 120 attempts 3 within 60
!
ip access-list extended ACL_EDGE_INBOUND
 permit icmp any any echo-reply
 permit esp any any
 permit udp any any eq isakmp non500-isakmp
 deny ip any any log-input
!
control-plane
 service-policy input COPP_SYSTEM_DEFAULT
end`,
      qosRfCli: `configure terminal
! Dynamic Routing Profile: {{routingProtocol}}
router ospf 1
 router-id {{gatewayIp}}
 auto-cost reference-bandwidth 100000
 passive-interface default
 no passive-interface TenGigabitEthernet0/0/4.{{managementVlan}}
 network {{networkIp}} {{wildcardMask}} area 0
!
policy-map QOS_WAN_EGRESS
 class class-default
  shape average percent 95
end`,
      verificationCli: `write memory
show ip interface brief
show ip route summary
show ip ospf neighbor
show policy-map interface TenGigabitEthernet0/0/5`,
      baselineChecks: [
        'Enable Cisco Express Forwarding (CEF) and disable IP source routing.',
        'Verify hardware QAT crypto offload status for IPsec VPN.',
      ],
      managementChecks: [
        'Verify 802.1Q subinterface {{gatewayIp}}/{{cidrPrefix}} reaches core switch SVI.',
        'Configure dedicated OOB management VRF if available.',
      ],
      securityChecks: [
        'Enforce Control Plane Policing (CoPP) and SSH brute-force lockout.',
        'Confirm uRPF strict mode on single-homed WAN interfaces.',
      ],
      qosRfChecks: [
        'Set OSPF auto-cost reference bandwidth to 100 Gbps for accurate 10G/25G path cost.',
        'Apply egress traffic shaper at 95% of CIR to prevent ISP policer tail-drops.',
      ],
      verifyChecks: [
        'Validate full OSPF adjacency and default route failover under simulated WAN pull.',
        'Save startup config and export runbook JSON.',
      ],
      verifyCmds: [
        'show ip interface brief',
        'show ip route',
        'show ip access-lists ACL_EDGE_INBOUND',
        'show ip ospf neighbor',
        'show platform hardware qfp active datapath utilization',
      ],
    }),
  },

  // UNIFI U7 PRO MAX
  {
    id: 'pb-unifi-u7',
    deviceId: 'unifi-u7-pro-max',
    brandId: 'ubiquiti',
    title: 'UniFi U7 Pro Max Wi-Fi 7 Optimization Playbook',
    cliDialect: 'UniFi Network Controller / SSH Verification',
    summary: 'Optimal channel plan, 6 GHz MLO & WPA3 setup, minimum data rates, and spectral scan hygiene for U7 Pro Max.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-UNIFI-U7-01', trunkPorts: 'eth0 (2.5G)', poePorts: '802.3at PoE+' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# UniFi Network Controller Baseline Profile — {{hostname}}
set-inform http://{{ntpServer}}:8080/inform
# Controller -> Settings -> System -> Advanced:
#   Device SSH Authentication: Enabled (Ed25519 key only)
#   NTP Server: {{ntpServer}}
#   DNS Primary: {{dnsPrimary}}
#   Firmware Track: Official Release (Auto-Update Disabled — Scheduled Window)`,
      managementCli: `# UniFi Network -> Settings -> Networks:
#   Management Network: VLAN {{managementVlan}} ({{managementSubnet}})
#   Default Gateway: {{gatewayIp}}
# Switch Uplink Port Profile ({{trunkPorts}}):
#   Native VLAN / Network: {{managementVlan}} (Management)
#   Tagged VLAN Management: Allow All (or Corporate + Guest + IoT VLANs)`,
      securityCli: `# UniFi Network -> Settings -> WiFi -> Create "{{ssidName}}"
#   Security Protocol: {{authMode}}
#   Protected Management Frames (PMF): Required (Mandatory for 6 GHz)
#   RADIUS Profile: Enterprise NAC (802.1X Dynamic VLAN)
#   Fast Roaming (802.11r): Enabled
#   BSS Transition (802.11v) + UAPSD: Enabled
#   Client Device Isolation: Enabled on Guest/IoT SSIDs`,
      qosRfCli: `# UniFi Radio Manager Tuning — {{hostname}}
#   2.4 GHz Radio: Channel Width 20 MHz | Channels 1, 6, 11 | TX Power Low (9-11 dBm)
#   5 GHz Radio:   Channel Width 40 MHz | Non-overlapping DFS | TX Power Medium (14-17 dBm)
#   6 GHz Radio:   Channel Width 80 MHz (PSC) | TX Power High | MLO Enabled
#   Minimum Data Rate Control: 2.4 GHz >= 12 Mbps | 5 GHz >= 12 Mbps
#   Band Steering: Off (use TX power delta +6 dB on 5/6 GHz instead)`,
      verificationCli: `# Execute on AP via SSH for live RF & link audit:
info
ethtool eth0 | grep -E "Speed|Duplex"
iwconfig
mca-cli-op info`,
      baselineChecks: [
        'Confirm U7 Pro Max negotiates 2500Mb/s Full Duplex on eth0.',
        'Lock firmware updates to a maintenance window rather than unscheduled auto-updates.',
      ],
      managementChecks: [
        'Assign static DHCP reservation inside {{managementSubnet}} on VLAN {{managementVlan}}.',
        'Verify native management VLAN matches switch port configuration.',
      ],
      securityChecks: [
        'Set {{ssidName}} to {{authMode}} with PMF Required so 6 GHz radio broadcasts.',
        'Enable GTK Rekeying (3600s) and disable legacy Wi-Fi 4/b rates.',
      ],
      qosRfChecks: [
        'Maintain 6 dB TX power delta between 2.4 GHz (Low) and 5 GHz (Medium).',
        'Review UniFi Real-Time Spectral Scan graph before pinning static 5/6 GHz channels.',
      ],
      verifyChecks: [
        'Verify Wi-Fi 7 clients connect on 6 GHz with RSSI >= -65 dBm and PHY rate > 1.2 Gbps.',
        'Export UniFi Network backup (.unf) after deployment sign-off.',
      ],
      verifyCmds: [
        'info',
        'ethtool eth0 | grep Speed',
        'iwinfo',
        'cat /var/log/messages | tail -n 30',
        'mca-cli-op info',
      ],
    }),
  },

  // UNIFI PRO MAX 48 POE
  {
    id: 'pb-unifi-sw48',
    deviceId: 'unifi-pro-max-48-poe',
    brandId: 'ubiquiti',
    title: 'UniFi Pro Max 48 PoE Layer 3 Switch Playbook',
    cliDialect: 'UniFi Network / Switch CLI',
    summary: 'RSTP deterministic priority, 10G SFP+ LACP aggregation, 2.5G PoE++ port profiles, and storm control.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-UNIFI-PM48-01', trunkPorts: 'SFP+49-50', poePorts: 'Ports 1-48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# UniFi Pro Max 48 PoE Baseline — {{hostname}}
# Controller -> Devices -> {{hostname}} -> Settings:
#   Device Name: {{hostname}}
#   Network Override: VLAN {{managementVlan}} ({{managementSubnet}})
#   NTP Server: {{ntpServer}} | DNS: {{dnsPrimary}}
#   Jumbo Frames: Enabled (if iSCSI/Storage VLAN present)`,
      managementCli: `# Port Manager Configuration:
#   Uplink Aggregation ({{trunkPorts}}):
#     Operation: Aggregate (802.3ad LACP)
#     Native VLAN: {{managementVlan}} (MGMT) | Tagged: Allow All
#   PoE Access Ports ({{poePorts}}):
#     Ports 33-48 (2.5G PoE++): Assign AP Profile (Native VLAN {{managementVlan}}, Tagged SSIDs)
#     Ports 1-32 (1G PoE+): Assign VoIP/Workstation Profile (Voice VLAN + LLDP-MED)`,
      securityCli: `# Switch Security Hardening:
#   802.1X Control: Auto (RADIUS Profile for {{authMode}})
#   DHCP Guarding: Enabled (Trusted Server IP: {{gatewayIp}})
#   Port Isolation: Enabled on Guest / Camera PoE ports
#   Storm Control: Broadcast 100 pps / Multicast 100 pps on edge ports`,
      qosRfCli: `# Spanning Tree & L3 Services:
#   Spanning Tree Protocol: RSTP (Mandatory — disable legacy STP)
#   RSTP Priority: {{stpPriority}} (Core/Dist = 4096, Access = 8192/16384)
#   IGMP Snooping: Enabled on Media & Camera VLANs
#   Routing Protocol: {{routingProtocol}} (via UniFi L3 Gateway)`,
      verificationCli: `# Verify via SSH on USW-Pro-Max-48-PoE:
cli
show spanning-tree summary
show poe status all
show port-channel brief
show vlan`,
      baselineChecks: [
        'Confirm switch adopts cleanly into UniFi Network Application and pulls latest official firmware.',
        'Verify Etherlighting port color mapping matches VLAN/Speed scheme.',
      ],
      managementChecks: [
        'Configure {{trunkPorts}} as LACP 802.3ad 20G aggregated uplink to core/gateway.',
        'Assign Wi-Fi 7 APs strictly to 2.5G PoE++ ports (33–48).',
      ],
      securityChecks: [
        'Enable DHCP Guarding pointing to authorized DHCP server {{gatewayIp}}.',
        'Enable Storm Control on all access ports ({{poePorts}}).',
      ],
      qosRfChecks: [
        'Explicitly set RSTP priority to {{stpPriority}} to prevent accidental root bridge election.',
        'Enable LLDP-MED for automatic VoIP VLAN tagging.',
      ],
      verifyChecks: [
        'Confirm PoE budget utilization stays below 75% (<= 540W of 720W).',
        'Verify zero RSTP topology changes (TCN) over 15-minute soak test.',
      ],
      verifyCmds: [
        'show version',
        'show poe status all',
        'show port-channel brief',
        'show spanning-tree summary',
        'show mac address-table count',
      ],
    }),
  },

  // UNIFI EFG GATEWAY
  {
    id: 'pb-unifi-efg',
    deviceId: 'unifi-efg-gateway',
    brandId: 'ubiquiti',
    title: 'UniFi Enterprise Fortress Gateway Security Playbook',
    cliDialect: 'UniFi OS / FRR Routing Config',
    summary: 'Dual-WAN failover, Zone-Based Firewall, 12.5 Gbps IDS/IPS, Shadow Mode HA, and OSPF/BGP edge routing.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'GW-UNIFI-EFG-01', trunkPorts: 'SFP28-1-2', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# UniFi Enterprise Fortress Gateway — {{hostname}}
# Dual PSU Verification: PSU1 + PSU2 Active
# System Settings:
#   Hostname: {{hostname}}
#   NTP: {{ntpServer}} | Upstream DNS: {{dnsPrimary}}
#   Shadow Mode HA: Pair secondary EFG over dedicated HA link`,
      managementCli: `# Networks & VLAN Gateway Interfaces:
#   VLAN {{managementVlan}} (Management): Gateway {{gatewayIp}}/{{cidrPrefix}}
#   LAN Core Uplink ({{trunkPorts}}): 25G SFP28 LACP to Core Switch
#   WAN1 (SFP+ 10G): Primary Fiber ISP | WAN2 (2.5G RJ45): Distributed Failover`,
      securityCli: `# Zone-Based Firewall & Threat Management:
#   Intrusion Prevention (IPS): Notify & Block (High Sensitivity)
#   Country Restrictions & Dark Web Blocker: Enabled
#   Management Zone Policy: Allow SSH/HTTPS ONLY from {{managementSubnet}}
#   Inter-VLAN Default Policy: Block IoT/Guest -> Corporate & Management VLAN {{managementVlan}}`,
      qosRfCli: `# Dynamic Routing ({{routingProtocol}}) & Smart Queues:
#   Routing -> OSPF:
#     Router ID: {{gatewayIp}}
#     Area 0.0.0.0: Advertise {{managementSubnet}} + Corporate Subnets
#   SD-WAN SLA: Failover trigger > 3% packet loss or > 120ms RTT`,
      verificationCli: `# SSH Verification on EFG:
ip -br addr
vtysh -c "show ip ospf neighbor"
vtysh -c "show ip route summary"
ubnt-systool cputemp`,
      baselineChecks: [
        'Verify both hot-swap power supplies report OK in UniFi Console.',
        'Configure Shadow Mode HA synchronization if deploying redundant gateways.',
      ],
      managementChecks: [
        'Validate VLAN {{managementVlan}} gateway {{gatewayIp}} routes cleanly to downstream switches.',
        'Test WAN1 pull failover to WAN2 (< 5s convergence).',
      ],
      securityChecks: [
        'Verify IPS signatures are current and SSL inspection exceptions are set for pinned certs.',
        'Confirm zero RFC1918 leaks on WAN egress.',
      ],
      qosRfChecks: [
        'Verify FRR {{routingProtocol}} adjacencies with core switches.',
        'Enable Hardware Offload for multi-gigabit NAT and WireGuard VPN.',
      ],
      verifyChecks: [
        'Run iperf3 across 10G/25G LAN segments to validate IDS/IPS throughput.',
        'Download encrypted UniFi OS backup.',
      ],
      verifyCmds: [
        'ip -br addr',
        'vtysh -c "show ip ospf neighbor"',
        'iptables -L -n -v | head -n 25',
        'vtysh -c "show ip route"',
        'uptime',
      ],
    }),
  },

  // MIKROTIK CCR2116
  {
    id: 'pb-mikrotik-ccr2116',
    deviceId: 'mikrotik-ccr2116',
    brandId: 'mikrotik',
    title: 'MikroTik CCR2116 RouterOS v7 Core Edge Playbook',
    cliDialect: 'MikroTik RouterOS v7 CLI',
    summary: 'Hardened RouterOS v7 core routing with L3HW offload, FastTrack, stateful firewall, and OSPF/BGP edge tuning.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'RTR-MT-CCR2116-01', trunkPorts: 'sfp-sfpplus1-2', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `/system identity set name="{{hostname}}"
/system clock set time-zone-name=UTC
/system ntp client set enabled=yes
/system ntp client servers add address={{ntpServer}}
/ip dns set servers={{dnsPrimary}} allow-remote-requests=no
/system routerboard settings set auto-upgrade=yes
/tool bandwidth-server set enabled=no`,
      managementCli: `/interface vlan
add interface=bridge-core name=vlan{{managementVlan}}-mgmt vlan-id={{managementVlan}}
/ip address
add address={{gatewayIp}}/{{cidrPrefix}} interface=vlan{{managementVlan}}-mgmt comment="Mgmt Gateway"
/interface bonding
add mode=802.3ad lacp-rate=1sec name=bond-core slaves={{trunkPorts}} transmit-hash-policy=layer-3-and-4`,
      securityCli: `/ip service
set telnet disabled=yes
set ftp disabled=yes
set www disabled=yes
set api disabled=yes
set ssh port=22 address={{managementSubnet}}
set winbox address={{managementSubnet}}
/ip ssh set strong-crypto=yes
/ip neighbor discovery-settings set discover-interface-list=MGMT
/ip firewall address-list
add address={{managementSubnet}} list=MGMT_NET
/ip firewall filter
add chain=input connection-state=established,related action=accept
add chain=input src-address-list=MGMT_NET action=accept comment="Allow Management"
add chain=input action=drop comment="Drop all other input"`,
      qosRfCli: `/routing ospf instance
add name=ospf-core router-id={{gatewayIp}}
/routing ospf area
add instance=ospf-core name=backbone area-id=0.0.0.0
/routing ospf interface-template
add area=backbone networks={{managementSubnet}} passive
! Enable L3 Hardware Offload on switch chip for wire-speed inter-VLAN routing
/interface ethernet switch set 0 l3-hw-offloading=yes`,
      verificationCli: `/system resource print
/ip address print
/routing ospf neighbor print
/ip firewall filter print stats
/export file={{hostname}}-golden-backup`,
      baselineChecks: [
        'Upgrade RouterOS and RouterBOARD firmware to matching v7.15+ stable release.',
        'Disable Bandwidth Test server, MAC WinBox on WAN, and unused services.',
      ],
      managementChecks: [
        'Bind WinBox and SSH services strictly to {{managementSubnet}}.',
        'Verify 802.3ad LACP bonding uses layer-3-and-4 transmit hash policy.',
      ],
      securityChecks: [
        'Confirm default admin user is replaced with dedicated named admin + SSH key.',
        'Verify input chain drops all unsolicited WAN packets.',
      ],
      qosRfChecks: [
        'Confirm L3 Hardware Offload is active for high-rate inter-VLAN forwarding.',
        'Verify OSPF/BGP instance router-id matches loopback/gateway {{gatewayIp}}.',
      ],
      verifyChecks: [
        'Export text RSC backup (`/export`) and encrypted binary backup.',
        'Monitor CPU core balance under `/tool profile`.',
      ],
      verifyCmds: [
        '/system resource print',
        '/interface bonding monitor bond-core once',
        '/ip firewall filter print stats',
        '/routing ospf neighbor print',
        '/interface ethernet switch print',
      ],
    }),
  },

  // MIKROTIK CRS354
  {
    id: 'pb-mikrotik-crs354',
    deviceId: 'mikrotik-crs354-48p',
    brandId: 'mikrotik',
    title: 'MikroTik CRS354-48P Wire-Speed VLAN & PoE Switch Playbook',
    cliDialect: 'MikroTik RouterOS v7 Bridge CLI',
    summary: 'Hardware-offloaded single-bridge VLAN filtering, RSTP root guard, 10G/40G trunks, and PoE auto-on management.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-MT-CRS354-01', trunkPorts: 'sfp-sfpplus1-2', poePorts: 'ether1-ether48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `/system identity set name="{{hostname}}"
/system ntp client set enabled=yes
/system ntp client servers add address={{ntpServer}}
/ip dns set servers={{dnsPrimary}}
/interface bridge
add name=bridge1 protocol-mode=rstp priority={{stpPriority}} vlan-filtering=no`,
      managementCli: `/interface bridge port
add bridge=bridge1 interface={{trunkPorts}} frame-types=admit-only-vlan-tagged
/interface bridge vlan
add bridge=bridge1 tagged=bridge1,{{trunkPorts}} vlan-ids={{managementVlan}}
/interface vlan
add interface=bridge1 name=vlan{{managementVlan}} vlan-id={{managementVlan}}
/ip address add address={{mgmtHostIp}}/{{cidrPrefix}} interface=vlan{{managementVlan}}
/ip route add gateway={{gatewayIp}}
/interface bridge set bridge1 vlan-filtering=yes`,
      securityCli: `/ip service
set telnet disabled=yes
set ftp disabled=yes
set www disabled=yes
set ssh address={{managementSubnet}}
set winbox address={{managementSubnet}}
/interface bridge set bridge1 dhcp-snooping=yes
/interface bridge port set [find interface={{trunkPorts}}] trusted=yes`,
      qosRfCli: `/interface ethernet poe
set [find] poe-out=auto-on poe-priority=10
/interface ethernet switch port
set [find] storm-rate=5
# Confirm every port shows "H" (Hardware Offload) under /interface bridge port print`,
      verificationCli: `/interface bridge port print
/interface bridge vlan print
/interface ethernet poe monitor [find] once
/system health print`,
      baselineChecks: [
        'Use ONE single hardware bridge (`bridge1`) so all 48 ports remain ASIC hardware-offloaded.',
        'Enable `vlan-filtering=yes` ONLY AFTER adding bridge1 as tagged member of VLAN {{managementVlan}}.',
      ],
      managementChecks: [
        'Verify management IP {{mgmtHostIp}}/{{cidrPrefix}} is reachable via {{gatewayIp}}.',
        'Ensure Safe Mode is toggled ON before activating VLAN filtering.',
      ],
      securityChecks: [
        'Enable bridge DHCP Snooping and mark only uplink trunk ports as `trusted=yes`.',
        'Restrict SSH/WinBox to {{managementSubnet}}.',
      ],
      qosRfChecks: [
        'Verify RSTP priority {{stpPriority}} aligns with campus spanning tree hierarchy.',
        'Check PoE draw per port does not exceed 750W total switch budget.',
      ],
      verifyChecks: [
        'Confirm `H` flag on every bridge port (`/interface bridge port print`).',
        'Save RSC config export.',
      ],
      verifyCmds: [
        '/interface bridge port print',
        '/interface bridge vlan print',
        '/interface ethernet poe print',
        '/interface bridge monitor bridge1 once',
        '/system health print',
      ],
    }),
  },

  // MIKROTIK CAP AX
  {
    id: 'pb-mikrotik-cap-ax',
    deviceId: 'mikrotik-cap-ax',
    brandId: 'mikrotik',
    title: 'MikroTik cAP ax Wi-Fi 6 CAPsMAN v2 Playbook',
    cliDialect: 'MikroTik RouterOS v7 wifi-qcom',
    summary: 'wifi-qcom AX radio provisioning, WPA3 SAE/Enterprise, 802.11r/k/v fast roaming, and VLAN datapath tagging.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-MT-CAPAX-01', trunkPorts: 'ether1', poePorts: '802.3at-in' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `/system identity set name="{{hostname}}"
/system ntp client set enabled=yes
/system ntp client servers add address={{ntpServer}}
/ip dns set servers={{dnsPrimary}}`,
      managementCli: `/interface bridge add name=bridgeLocal vlan-filtering=yes
/interface vlan add interface=bridgeLocal name=vlan{{managementVlan}} vlan-id={{managementVlan}}
/ip address add address={{mgmtHostIp}}/{{cidrPrefix}} interface=vlan{{managementVlan}}
/ip route add gateway={{gatewayIp}}`,
      securityCli: `/interface wifi security
add name=sec-corp authentication-types=wpa3-psk,wpa2-psk ft=yes ft-over-ds=yes wps=disable
# Target Auth Profile: {{authMode}}`,
      qosRfCli: `/interface wifi channel
add name=ch-2g band=2ghz-ax width=20mhz frequency=2412,2437,2462
add name=ch-5g band=5ghz-ax width=20/40mhz-Ce skip-dfs-channels=10min-cac
/interface wifi configuration
add name=cfg-corp ssid="{{ssidName}}" security=sec-corp country="United States"
/interface wifi set wifi1 configuration=cfg-corp channel=ch-5g disabled=no
/interface wifi set wifi2 configuration=cfg-corp channel=ch-2g disabled=no`,
      verificationCli: `/interface wifi print detail
/interface wifi registration-table print
/ip address print`,
      baselineChecks: ['Verify `wifi-qcom` package is installed on RouterOS v7.13+.'],
      managementChecks: ['Confirm ether1 receives VLAN {{managementVlan}} tagged from access switch.'],
      securityChecks: ['Disable WPS and enforce 802.11r Fast Transition (`ft=yes`).'],
      qosRfChecks: ['Lock 2.4 GHz strictly to 20 MHz channels 1/6/11 and 5 GHz to 40 MHz.'],
      verifyChecks: ['Verify client AX MCS rates in registration table.'],
      verifyCmds: ['/interface wifi print', '/interface wifi registration-table print', '/ip service print', '/interface bridge vlan print', '/system health print'],
    }),
  },

  // HPE ARUBA CX 6300M
  {
    id: 'pb-aruba-cx6300',
    deviceId: 'aruba-cx-6300m-48g',
    brandId: 'aruba',
    title: 'Aruba CX 6300M AOS-CX Access & VSF Stacking Playbook',
    cliDialect: 'Aruba AOS-CX 10.13 CLI',
    summary: 'AOS-CX Layer 3 campus switch hardening with Class 6 PoE++, RPVST, LACP LAGs, and ClearPass 802.1X.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-ARUBA-6300-01', trunkPorts: '1/1/49-1/1/50', poePorts: '1/1/1-1/1/48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ntp server {{ntpServer}} prefer
ntp enable
ip dns server-address {{dnsPrimary}}
lldp enable
https-server rest access-mode read-write`,
      managementCli: `vlan {{managementVlan}}
 name MGMT_CAMPUS
interface vlan {{managementVlan}}
 ip address {{mgmtHostIp}}/{{cidrPrefix}}
 no shutdown
ip route 0.0.0.0/0 {{gatewayIp}}
interface lag 1 multi-chassis
 no shutdown
 vlan trunk native 999
 vlan trunk allowed {{managementVlan}},10,20,30
 lacp mode active
interface {{trunkPorts}}
 no shutdown
 lag 1`,
      securityCli: `ssh server vrf default
aaa authentication port-access dot1x authenticator
 enable
dhcpv4-snooping
dhcpv4-snooping vlan 10,20,30
arp-inspection vlan 10,20,30
access-list ip ACL_MGMT
 10 permit any {{managementSubnet}} any
 20 deny any any any log`,
      qosRfCli: `spanning-tree
spanning-tree mode rpvst
spanning-tree vlan 1-4094 priority {{stpPriority}}
interface {{poePorts}}
 power-over-ethernet
 power-over-ethernet allocate-by class
 spanning-tree admin-edge
 spanning-tree bpdu-guard
 qos trust dscp
router ospf 1
 router-id {{mgmtHostIp}}
 area 0.0.0.0`,
      verificationCli: `write memory
show version
show power-over-ethernet brief
show lacp interfaces
show spanning-tree summary root`,
      baselineChecks: ['Verify AOS-CX 10.13 LTS firmware and dual PSU power redundancy.'],
      managementChecks: ['Confirm LAG 1 25G/50G uplink forms active LACP with core VSX pair.'],
      securityChecks: ['Enable DHCPv4 Snooping and ARP inspection on all client VLANs.'],
      qosRfChecks: ['Use `allocate-by class` on PoE ports for deterministic LLDP power budgeting.'],
      verifyChecks: ['Execute `write memory` and confirm `show checkpoint list`.'],
      verifyCmds: ['show version', 'show power-over-ethernet brief', 'show lacp interfaces', 'show spanning-tree summary root', 'show ip ospf neighbors'],
    }),
  },

  // ARUBA AP-655
  {
    id: 'pb-aruba-ap655',
    deviceId: 'aruba-ap-655',
    brandId: 'aruba',
    title: 'Aruba AP-655 AOS 10 / Instant Wi-Fi 6E Playbook',
    cliDialect: 'Aruba AOS 10 / Aruba Central CLI',
    summary: 'Dual-5G hitless PoE failover, Ultra Tri-Band 6 GHz AirMatch tuning, and ClearPass 802.1X WPA3 SSID.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-ARUBA-655-01', trunkPorts: 'eth0+eth1 (LACP)', poePorts: '802.3bt Class 6' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `hostname {{hostname}}
ntp-server {{ntpServer}}
name-server {{dnsPrimary}}
country US
# Verify dual eth0/eth1 5G mGig link and IPM (Intelligent Power Monitoring) active`,
      managementCli: `wired-port-profile UPLINK_AP655
 switchport-mode trunk
 allowed-vlan {{managementVlan}},10,20,30
 native-vlan {{managementVlan}}
 no shutdown`,
      securityCli: `wlan ssid-profile {{ssidName}}
 essid {{ssidName}}
 opmode wpa3-aes-ccm-128
 dot1x-auth-profile RADIUS_CLEARPASS
 mfp-capable
 mfp-required
 dot11r
 dot11k
 dot11v`,
      qosRfCli: `rf dot11a-radio-profile RF-5G-CAMPUS
 max-tx-power 15
 min-tx-power 9
 channel-width 40
rf dot11-6ghz-radio-profile RF-6G-PSC
 channel-width 80
 psc-channels-only
rf dot11g-radio-profile RF-24G-LOW
 max-tx-power 9
 min-tx-power 3`,
      verificationCli: `show ap active
show ap bss-table
show ap arm rf-summary
show ap power-mgmt-statistics`,
      baselineChecks: ['Verify AP-655 draws Class 6 PoE without IPM throttling 6 GHz chains.'],
      managementChecks: ['Test hitless failover by disconnecting eth0 while monitoring ping loss.'],
      securityChecks: ['Confirm WPA3 + 802.11w MFP Required on {{ssidName}} ({{authMode}}).'],
      qosRfChecks: ['Enable AirMatch scheduled nightly optimization and 6 GHz PSC channels.'],
      verifyChecks: ['Verify ClientMatch steers dual-band clients cleanly to 5/6 GHz.'],
      verifyCmds: ['show ap active', 'show ap bss-table', 'show ap arm rf-summary', 'show ap power-mgmt-statistics', 'show clients'],
    }),
  },

  // ARUBA 9012 GATEWAY
  {
    id: 'pb-aruba-9012',
    deviceId: 'aruba-9012-gw',
    brandId: 'aruba',
    title: 'Aruba 9012 SD-Branch Gateway Playbook',
    cliDialect: 'Aruba AOS 10 Gateway CLI',
    summary: 'SD-Branch dual-WAN uplink steering, role-based PEF firewall, and OSPF/IPsec VPN orchestration.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'GW-ARUBA-9012-01', trunkPorts: 'GE0/0/0-1', poePorts: 'GE0/0/6-11' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `hostname {{hostname}}
ntp server {{ntpServer}}
ip name-server {{dnsPrimary}}
logging level warnings system`,
      managementCli: `vlan {{managementVlan}}
interface vlan {{managementVlan}}
 ip address {{gatewayIp}} {{subnetMask}}
 no shutdown
interface gigabitethernet 0/0/0
 description WAN_PRIMARY
 trusted`,
      securityCli: `netdestination MGMT_SUBNET
 network {{networkIp}} {{subnetMask}}
ip access-list session ACL_PEF_CORP
 alias MGMT_SUBNET any svc-ssh permit
 any any any deny`,
      qosRfCli: `router ospf
 router-id {{gatewayIp}}
 area 0.0.0.0
 network {{networkIp}} {{subnetMask}} area 0.0.0.0
wan-health-check SLA_PRIMARY
 probe-ip {{dnsPrimary}}
 threshold latency 100 jitter 30 loss 2`,
      verificationCli: `write memory
show ip interface brief
show ip ospf neighbor
show wan uplink-health`,
      baselineChecks: ['Verify Aruba Central onboarding token and NTP sync.'],
      managementChecks: ['Validate management SVI {{gatewayIp}}/{{cidrPrefix}} reachability.'],
      securityChecks: ['Verify PEF role policies isolate Guest/IoT from {{managementSubnet}}.'],
      qosRfChecks: ['Validate SD-WAN health probes steer voice/video over lowest-jitter WAN.'],
      verifyChecks: ['Commit and archive running configuration.'],
      verifyCmds: ['show version', 'show ip interface brief', 'show rights', 'show ip ospf neighbor', 'show wan uplink-health'],
    }),
  },

  // OMADA EAP773
  {
    id: 'pb-omada-eap773',
    deviceId: 'omada-eap773',
    brandId: 'omada',
    title: 'TP-Link Omada EAP773 Wi-Fi 7 SDN Playbook',
    cliDialect: 'Omada SDN Controller Profile',
    summary: '10G PoE++ Wi-Fi 7 deployment with MLO, WPA3 6 GHz compliance, Fast Roaming, and AI WLAN Optimization.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-OMADA-EAP773-01', trunkPorts: '10G-ETH0', poePorts: '802.3bt PoE++' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# Omada Controller -> Site Settings -> Services:
#   Device Name: {{hostname}}
#   NTP Server: {{ntpServer}} | DNS: {{dnsPrimary}}
#   LED Control: Site Schedule (Off After Hours)`,
      managementCli: `# Omada -> Devices -> {{hostname}} -> Config -> Services:
#   Management VLAN: Custom -> VLAN {{managementVlan}} ({{managementSubnet}})
#   IP Settings: Static {{mgmtHostIp}} / Gateway {{gatewayIp}}`,
      securityCli: `# Omada -> Settings -> Wireless Networks -> "{{ssidName}}":
#   Bands: 2.4 GHz + 5 GHz + 6 GHz (MLO Enabled)
#   Security: {{authMode}} (PMF Mandatory for 6 GHz)
#   802.11r Fast Roaming: Enabled | 802.11k/v: Enabled`,
      qosRfCli: `# Omada -> Devices -> {{hostname}} -> Config -> Radios:
#   2.4 GHz: 20 MHz | Ch 1/6/11 | Low Power (10 dBm)
#   5 GHz:   40 MHz | Auto DFS  | Medium Power (15 dBm)
#   6 GHz:   80 MHz | PSC Auto  | High Power
#   Rate Limit / Airtime Fairness: Enabled for Hospitality/Office`,
      verificationCli: `# Verify in Omada Controller -> Insights -> Switch/AP Telemetry:
#   Check Uplink Speed == 10Gbps (or 2.5Gbps mGig)
#   Check PoE Negotiation == 802.3bt (full radio power)
#   Run Omada WLAN Optimization Scan`,
      baselineChecks: ['Verify EAP773 receives 802.3bt PoE++ so 6 GHz and 10G PHY run without throttling.'],
      managementChecks: ['Confirm Management VLAN {{managementVlan}} is native on access switch port.'],
      securityChecks: ['Enable WPA3 / PMF Mandatory on {{ssidName}} for Wi-Fi 7 clients.'],
      qosRfChecks: ['Cap 6 GHz to 80 MHz in multi-AP deployments to prevent channel overlap.'],
      verifyChecks: ['Verify roaming handoff across adjacent EAP773 cells.'],
      verifyCmds: ['Check Controller -> Devices -> Link Speed', 'Check Controller -> Radios -> Channel Utilization', 'Check Controller -> Clients -> 6 GHz Association', 'Run WLAN Optimization', 'Export Site Backup'],
    }),
  },

  // OMADA SG3452XP
  {
    id: 'pb-omada-sg3452xp',
    deviceId: 'omada-sg3452xp',
    brandId: 'omada',
    title: 'JetStream SG3452XP PoE+ Access Switch Playbook',
    cliDialect: 'TP-Link JetStream CLI',
    summary: 'Managed 48-port PoE+ switch hardening with 10G SFP+ LAG, RSTP root guard, DHCP Snooping, and 802.1X.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-OMADA-3452-01', trunkPorts: 'Te1/0/49-50', poePorts: 'Gi1/0/1-48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure
hostname {{hostname}}
sntp server {{ntpServer}}
ip name-server {{dnsPrimary}}
lldp run
exit`,
      managementCli: `configure
vlan {{managementVlan}}
 name MGMT
exit
interface vlan {{managementVlan}}
 ip address {{mgmtHostIp}} {{subnetMask}}
exit
ip route 0.0.0.0 0.0.0.0 {{gatewayIp}}
interface range {{trunkPorts}}
 channel-group 1 mode active
 switchport general allowed vlan {{managementVlan}},10,20,30 tagged
exit`,
      securityCli: `configure
ip ssh server
no ip http server
no telnet enable
ip dhcp snooping
ip dhcp snooping vlan 10,20,30
dot1x system-auth-control
exit`,
      qosRfCli: `configure
spanning-tree
spanning-tree mode rstp
spanning-tree mst configuration
exit
spanning-tree priority {{stpPriority}}
interface range {{poePorts}}
 power inline supply enable
 spanning-tree ext-cost auto
 spanning-tree bpduguard
exit`,
      verificationCli: `copy running-config startup-config
show version
show power inline configuration interface
show etherchannel summary
show spanning-tree summary`,
      baselineChecks: ['Verify latest JetStream / Omada compatible firmware is installed.'],
      managementChecks: ['Confirm 10G SFP+ LACP trunk {{trunkPorts}} carries VLAN {{managementVlan}}.'],
      securityChecks: ['Disable HTTP/Telnet and enable DHCP Snooping on access VLANs.'],
      qosRfChecks: ['Set RSTP priority {{stpPriority}} and BPDU Guard on edge ports {{poePorts}}.'],
      verifyChecks: ['Persist startup config (`copy running-config startup-config`).'],
      verifyCmds: ['show version', 'show vlan brief', 'show ip dhcp snooping', 'show spanning-tree summary', 'show power inline configuration interface'],
    }),
  },

  // OMADA ER8411
  {
    id: 'pb-omada-er8411',
    deviceId: 'omada-er8411',
    brandId: 'omada',
    title: 'Omada ER8411 10G Multi-WAN VPN Router Playbook',
    cliDialect: 'Omada SDN Gateway Profile',
    summary: 'Dual-10G SFP+ WAN/LAN edge router setup with WireGuard/IPsec VPN, ACL segmentation, and multi-WAN failover.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'RTR-OMADA-8411-01', trunkPorts: 'SFP+10 (10G LAN)', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# Omada ER8411 Baseline — {{hostname}}
# Confirm Dual Power Supply Health: PSU1 + PSU2 OK
# NTP: {{ntpServer}} | Primary DNS: {{dnsPrimary}}`,
      managementCli: `# Wired Networks -> LAN -> Create Interfaces:
#   MGMT VLAN {{managementVlan}}: {{gatewayIp}}/{{cidrPrefix}}
#   10G LAN Uplink ({{trunkPorts}}): Tagged all Corporate, Voice, Guest, IoT VLANs
#   WAN1 (SFP+ 10G): Primary ISP | WAN2 (1G SFP): Backup ISP (Link Backup Active)`,
      securityCli: `# Network Security -> Gateway ACL:
#   Permit {{managementSubnet}} -> Gateway SSH/HTTPS
#   Deny Guest/IoT VLANs -> RFC1918 Corporate & Management Subnets
#   Enable DoS Defense (SYN/UDP/ICMP Flood) & DPI Application Control`,
      qosRfCli: `# Transmission -> Routing ({{routingProtocol}}) & Bandwidth Control:
#   Enable Hardware Offload
#   Configure Policy Routing for VoIP/Critical Apps over Primary Fiber WAN
#   Configure WireGuard / IKEv2 IPsec VPN with AES-256-GCM`,
      verificationCli: `# Controller -> Devices -> {{hostname}} -> Diagnostics:
#   Verify WAN1/WAN2 Ping Health Check
#   Verify NAT Session Table & CPU Utilization < 30%`,
      baselineChecks: ['Verify dual PSU modules are connected to independent UPS circuits.'],
      managementChecks: ['Confirm 10G SFP+ LAN link negotiates cleanly with core switch.'],
      securityChecks: ['Enable stateful Gateway ACL blocking inter-VLAN lateral movement.'],
      qosRfChecks: ['Test automatic WAN failover and failback hysteresis timer.'],
      verifyChecks: ['Export Omada router configuration backup.'],
      verifyCmds: ['WAN SLA Status', 'LAN VLAN Interface Table', 'Gateway ACL Hit Counts', 'VPN Tunnel Status', 'CPU / Memory Telemetry'],
    }),
  },

  // FORTINET FORTIGATE 100F
  {
    id: 'pb-fortinet-fg100f',
    deviceId: 'fortinet-fg-100f',
    brandId: 'fortinet',
    title: 'FortiGate 100F NGFW & FortiLink Fabric Playbook',
    cliDialect: 'FortiOS 7.4 CLI',
    summary: 'SOC4-accelerated FortiGate edge hardening with SD-WAN, FortiLink switch/AP management, and OSPF/IPS profiles.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'FW-FG100F-01', trunkPorts: 'x1,x2 (FortiLink)', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `config system global
 set hostname "{{hostname}}"
 set timezone 00
 set admin-sport 8443
 set strong-crypto enable
end
config system ntp
 set ntpsync enable
 set type custom
 config ntpserver
  edit 1
   set server "{{ntpServer}}"
  next
 end
end
config system dns
 set primary {{dnsPrimary}}
end`,
      managementCli: `config system interface
 edit "mgmt_vlan{{managementVlan}}"
  set vdom "root"
  set ip {{gatewayIp}} {{subnetMask}}
  set allowaccess ping https ssh
  set interface "fortilink"
  set vlanid {{managementVlan}}
 next
end`,
      securityCli: `config system admin
 edit "noc-admin"
  set trusthost1 {{networkIp}} {{subnetMask}}
  set accprofile "super_admin"
 next
end
config firewall policy
 edit 10
  set name "CORP_TO_WAN_NGFW"
  set srcintf "mgmt_vlan{{managementVlan}}"
  set dstintf "virtual-wan-link"
  set action accept
  set srcaddr "all"
  set dstaddr "all"
  set schedule "always"
  set service "ALL"
  set utm-status enable
  set ips-sensor "high_security"
  set ssl-ssh-profile "certificate-inspection"
  set nat enable
 next
end`,
      qosRfCli: `config router ospf
 set router-id {{gatewayIp}}
 config area
  edit 0.0.0.0
  next
 end
 config network
  edit 1
   set prefix {{networkIp}} {{subnetMask}}
   set area 0.0.0.0
  next
 end
end`,
      verificationCli: `get system status
get router info ospf neighbor
diagnose sys sdwan health-check
execute switch-controller get-conn-status`,
      baselineChecks: ['Verify FortiOS 7.4 Mature release and active FortiGuard IPS/AV license.'],
      managementChecks: ['Confirm FortiLink 10G SFP+ ports x1/x2 authorize downstream FortiSwitches.'],
      securityChecks: ['Bind trusted hosts ({{managementSubnet}}) to every admin account.'],
      qosRfChecks: ['Configure SD-WAN Performance SLAs for packet loss, latency, and jitter.'],
      verifyChecks: ['Verify NPU/SOC4 hardware session offload via `diagnose sys session list`.'],
      verifyCmds: ['get system status', 'execute switch-controller get-conn-status', 'get firewall policy', 'get router info ospf neighbor', 'diagnose sys sdwan health-check'],
    }),
  },

  // FORTISWITCH 148F
  {
    id: 'pb-fortinet-fsw148f',
    deviceId: 'fortinet-fsw-148f-fpoe',
    brandId: 'fortinet',
    title: 'FortiSwitch 148F-FPOE FortiLink Fabric Playbook',
    cliDialect: 'FortiOS Switch-Controller CLI',
    summary: 'Zero-touch FortiLink switch fabric, RSTP root tuning, NAC dynamic VLANs, and 740W PoE+ management.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-FSW148F-01', trunkPorts: 'port49-port52', poePorts: 'port1-port48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `config switch-controller managed-switch
 edit "{{hostname}}"
  set description "Access Layer Full-PoE Switch"
 next
end`,
      managementCli: `config switch-controller managed-switch
 edit "{{hostname}}"
  config ports
   edit "port1"
    set vlan "mgmt_vlan{{managementVlan}}"
    set poe-status enable
    set stp-root-guard enable
    set stp-bpdu-guard enable
   next
  end
 next
end`,
      securityCli: `config switch-controller security-policy 802-1X
 edit "NAC-8021X-CORP"
  set security-mode 802.1X-mac-based
  set user-group "CORP_RADIUS_GRP"
  set guest-vlan enable
 next
end`,
      qosRfCli: `config switch-controller stp-settings
 set name "CAMPUS_STP"
 set revision 1
 set hello-time 2
 set forward-time 15
 set max-age 20
end
# Apply RSTP priority {{stpPriority}} on primary distribution FortiSwitch`,
      verificationCli: `execute switch-controller get-conn-status
diagnose switch-controller switch-info poe summary {{hostname}}
diagnose switch-controller switch-info stp {{hostname}}`,
      baselineChecks: ['Authorize FortiSwitch over FortiLink and verify firmware sync.'],
      managementChecks: ['Enable MCLAG across dual FortiSwitches for active-active redundancy.'],
      securityChecks: ['Enable DHCP Snooping and NAC 802.1X policy on {{poePorts}}.'],
      qosRfChecks: ['Confirm BPDU Guard and Root Guard on all access ports.'],
      verifyChecks: ['Verify PoE wattage allocation stays below 75% of 740W budget.'],
      verifyCmds: ['execute switch-controller get-conn-status', 'diagnose switch-controller switch-info poe summary', 'diagnose switch-controller switch-info stp', 'diagnose switch-controller switch-info trunk', 'get switch-controller managed-switch'],
    }),
  },

  // FORTIAP 431G
  {
    id: 'pb-fortinet-fap431g',
    deviceId: 'fortinet-fap-431g',
    brandId: 'fortinet',
    title: 'FortiAP 431G Wi-Fi 6E Security Fabric Playbook',
    cliDialect: 'FortiOS Wireless-Controller CLI',
    summary: 'Tri-band 6 GHz DARRP radio profile, WPA3-Enterprise VAP, and FortiGate firewall policy integration.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-FAP431G-01', trunkPorts: 'LAN1 (5G mGig)', poePorts: '802.3bt PoE++' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `config wireless-controller wtp
 edit "{{hostname}}"
  set admin enable
  set wtp-profile "FAP431G-CAMPUS-6E"
 next
end`,
      managementCli: `config wireless-controller vap
 edit "{{ssidName}}"
  set ssid "{{ssidName}}"
  set local-bridging enable
  set vlanid {{managementVlan}}
 next
end`,
      securityCli: `config wireless-controller vap
 edit "{{ssidName}}"
  set security wpa3-enterprise
  set pmf enable
  set fast-roaming enable
  set radius-server "CORP_RADIUS"
 next
end`,
      qosRfCli: `config wireless-controller wtp-profile
 edit "FAP431G-CAMPUS-6E"
  config radio-1
   set band 802.11ax-2G
   set channel-bonding 20MHz
   set power-level 40
  end
  config radio-2
   set band 802.11ax-5G
   set channel-bonding 40MHz
   set darrp enable
  end
  config radio-3
   set band 802.11ax-6G
   set channel-bonding 80MHz
   set darrp enable
  end
 next
end`,
      verificationCli: `diagnose wireless-controller wlac -c wtp
diagnose wireless-controller wlac -c sta
diagnose wireless-controller wlac -c rrm`,
      baselineChecks: ['Verify FortiAP 431G negotiates 802.3bt PoE++ and appears Online on FortiGate.'],
      managementChecks: ['Confirm local-bridging or tunnel-mode VAP aligns with VLAN {{managementVlan}}.'],
      securityChecks: ['Enable WPA3-Enterprise + PMF Required ({{authMode}}).'],
      qosRfChecks: ['Enable DARRP automatic radio resource provisioning on 5/6 GHz.'],
      verifyChecks: ['Confirm zero rogue AP alerts in WIDS profile.'],
      verifyCmds: ['diagnose wireless-controller wlac -c wtp', 'diagnose wireless-controller wlac -c sta', 'diagnose wireless-controller wlac -c vap', 'diagnose wireless-controller wlac -c rrm', 'get wireless-controller wtp-status'],
    }),
  },

  // NETGATE 6100 MAX
  {
    id: 'pb-netgate-6100',
    deviceId: 'netgate-6100-max',
    brandId: 'netgate',
    title: 'Netgate 6100 MAX pfSense Plus Production Playbook',
    cliDialect: 'pfSense Plus / FreeBSD & FRR CLI',
    summary: 'Hardened FreeBSD edge firewall with VLAN subinterfaces, CARP HA, WireGuard/IPsec, Suricata IDS, and FRR OSPF.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'FW-NG6100-01', trunkPorts: 'ix0,ix1 (10G SFP+)', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# pfSense Plus System -> General Setup ({{hostname}}):
#   Hostname: {{hostname}} | NTP: {{ntpServer}} | DNS: {{dnsPrimary}}
#   System -> Advanced -> Admin Access:
#     Protocol: HTTPS (Port 8443) | SSH: Public Key Only
#     Disable DNS Rebind bypass & enable Hardware Crypto (Intel QAT)`,
      managementCli: `# Interfaces -> Assignments -> VLANs:
#   Parent Interface: ix0 (10G SFP+ LAN Trunk)
#   VLAN Tag: {{managementVlan}} | Interface: ix0.{{managementVlan}}
#   Static IPv4: {{gatewayIp}}/{{cidrPrefix}}
#   Configure WAN1 on ix1 (10G SFP+) + WAN2 Failover Group`,
      securityCli: `# Firewall -> Rules -> Floating & MGMT_VLAN{{managementVlan}}:
#   Allow TCP 8443/22 ONLY from {{managementSubnet}} -> This Firewall
#   Block RFC1918 & Bogon networks on WAN ingress
#   Enable pfBlockerNG-devel DNSBL + Suricata Inline IPS on LAN/DMZ`,
      qosRfCli: `# Services -> FRR -> OSPF ({{routingProtocol}}):
router ospf
 ospf router-id {{gatewayIp}}
 passive-interface default
 no passive-interface ix0.{{managementVlan}}
 network {{managementSubnet}} area 0.0.0.0
# Traffic Shaper: Configure FQ_CODEL Limiters at 95% WAN bandwidth for A+ Bufferbloat`,
      verificationCli: `# Execute via SSH Shell (Option 8):
pfctl -si
ifconfig ix0.{{managementVlan}}
vtysh -c "show ip ospf neighbor"
vmstat -i | grep ix`,
      baselineChecks: ['Enable Intel QAT hardware crypto and verify ZFS boot environment snapshot.'],
      managementChecks: ['Confirm 10G SFP+ `ix0` VLAN {{managementVlan}} trunk reaches core switch.'],
      securityChecks: ['Disable Anti-Lockout rule once explicit {{managementSubnet}} allow rule is verified.'],
      qosRfChecks: ['Configure FQ_CODEL limiter queues to eliminate WAN bufferbloat under saturation.'],
      verifyChecks: ['Download encrypted `config.xml` backup and verify ACB (Auto Config Backup).'],
      verifyCmds: ['pfctl -si', 'ifconfig -u', 'vtysh -c "show ip ospf neighbor"', 'pftop -b -o bytes', 'zpool status'],
    }),
  },

  // OPNSENSE DEC2752
  {
    id: 'pb-opnsense-dec2752',
    deviceId: 'opnsense-dec2752',
    brandId: 'netgate',
    title: 'OPNsense DEC2752 10G Enterprise Firewall Playbook',
    cliDialect: 'OPNsense / FreeBSD & FRR CLI',
    summary: 'High-throughput 10G OPNsense appliance hardening with WireGuard, CrowdSec, CARP HA, and FRR OSPF/BGP.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'FW-OPN-2752-01', trunkPorts: 'ax0,ax1 (10G SFP+)', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# OPNsense System -> Settings -> General:
#   Hostname: {{hostname}} | NTP: {{ntpServer}} | DNS: {{dnsPrimary}}
#   Unbound DNS: Enable DNSSEC + DoT Forwarding
#   Enable RSS (Receive Side Scaling) tunables for multi-core 10G throughput`,
      managementCli: `# Interfaces -> Other Types -> VLAN:
#   Device: vlan0{{managementVlan}} | Parent: ax0 (10G SFP+) | Tag: {{managementVlan}}
#   Assign Static IPv4: {{gatewayIp}}/{{cidrPrefix}}
#   Enable CARP Virtual IP if deploying active-standby pair`,
      securityCli: `# Firewall -> Rules -> MGMT ({{managementSubnet}}):
#   Restrict WebGUI (HTTPS) & SSH strictly to {{managementSubnet}}
#   Enable Intrusion Detection (Suricata IPS Mode) + CrowdSec Plugin
#   Enable WireGuard Kernel Module for remote admin VPN`,
      qosRfCli: `# Routing -> FRR ({{routingProtocol}}):
router ospf
 ospf router-id {{gatewayIp}}
 network {{managementSubnet}} area 0.0.0.0
# Firewall -> Shaper: Configure FQ-CoDel Pipe at 95% WAN CIR`,
      verificationCli: `pfctl -s info
ifconfig ax0
vtysh -c "show ip route"
wg show`,
      baselineChecks: ['Verify OPNsense Business Edition updates and ZFS snapshot before changes.'],
      managementChecks: ['Confirm 10G SFP+ `ax0` trunk links cleanly with core switch.'],
      securityChecks: ['Enable CrowdSec remediation bouncer and restrict SSH to key-only auth.'],
      qosRfChecks: ['Verify FRR OSPF/BGP adjacencies and FQ-CoDel latency under load.'],
      verifyChecks: ['Export encrypted OPNsense XML backup to Git/Nextcloud or local vault.'],
      verifyCmds: ['pfctl -s info', 'ifconfig ax0', 'vtysh -c "show ip ospf neighbor"', 'wg show', 'systat -ifstat 1'],
    }),
  },

  // JUNIPER EX4100
  {
    id: 'pb-juniper-ex4100',
    deviceId: 'juniper-ex4100-48mp',
    brandId: 'juniper',
    title: 'Juniper EX4100-48MP Junos OS & Mist Switch Playbook',
    cliDialect: 'Juniper Junos OS CLI',
    summary: 'Transactional Junos commit-confirmed config with 25G AE LACP, 802.3bt PoE++, RSTP, and Mist telemetry.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-JUN-EX4100-01', trunkPorts: 'et-0/2/0-1', poePorts: 'mge-0/0/0-15' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure
set system host-name {{hostname}}
set system name-server {{dnsPrimary}}
set system ntp server {{ntpServer}} prefer
set system services ssh protocol-version v2
set system services ssh root-login deny`,
      managementCli: `set vlans MGMT vlan-id {{managementVlan}}
set vlans MGMT l3-interface irb.{{managementVlan}}
set interfaces irb unit {{managementVlan}} family inet address {{mgmtHostIp}}/{{cidrPrefix}}
set routing-options static route 0.0.0.0/0 next-hop {{gatewayIp}}
set interfaces ae0 aggregated-ether-options lacp active
set interfaces ae0 unit 0 family ethernet-switching interface-mode trunk
set interfaces ae0 unit 0 family ethernet-switching vlan members [ MGMT CORP VOICE ]`,
      securityCli: `set firewall family inet filter ACL-MGMT term allow-mgmt from source-address {{managementSubnet}}
set firewall family inet filter ACL-MGMT term allow-mgmt then accept
set firewall family inet filter ACL-MGMT term deny-all then discard
set interfaces lo0 unit 0 family inet filter input ACL-MGMT
set vlans CORP forwarding-options dhcp-security`,
      qosRfCli: `set protocols rstp bridge-priority {{stpPriority}}
set protocols rstp interface edge-ports edge
set poe interface all telemetries
set protocols ospf area 0.0.0.0 interface irb.{{managementVlan}} passive
commit confirmed 5`,
      verificationCli: `commit
show version
show poe controller
show lacp interfaces
show spanning-tree bridge`,
      baselineChecks: ['Always commit remote changes with `commit confirmed 5` to prevent lockout.'],
      managementChecks: ['Confirm 25G SFP28 `ae0` LACP bundle is Up/Up with core.'],
      securityChecks: ['Apply loopback firewall filter `ACL-MGMT` restricting SSH/NETCONF to {{managementSubnet}}.'],
      qosRfChecks: ['Enable PoE LLDP telemetry for Mist Wired Assurance analytics.'],
      verifyChecks: ['Run final `commit` after confirming SSH & Mist cloud heartbeat remain up.'],
      verifyCmds: ['show version', 'show poe controller', 'show lacp interfaces', 'show spanning-tree bridge', 'show ospf neighbor'],
    }),
  },

  // JUNIPER MIST AP45
  {
    id: 'pb-juniper-ap45',
    deviceId: 'juniper-mist-ap45',
    brandId: 'juniper',
    title: 'Juniper Mist AP45 Wi-Fi 6E RF Template Playbook',
    cliDialect: 'Juniper Mist RF Template / SLE',
    summary: 'Automated Mist RRM 6 GHz PSC design, WPA3-Enterprise 802.1X, and Marvis SLE verification.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-MIST-AP45-01', trunkPorts: 'eth0 (5G mGig)', poePorts: '802.3bt PoE++' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# Mist Cloud -> Organization -> RF Templates -> {{hostname}}:
#   Claim AP45 via QR/Claim Code & assign to Site
#   NTP: {{ntpServer}} | DNS: {{dnsPrimary}}`,
      managementCli: `# AP Device Profile -> IP Config:
#   Management VLAN: {{managementVlan}} ({{managementSubnet}})
#   Gateway: {{gatewayIp}} | Eth0 Uplink: 5G mGig Tagged VLANs`,
      securityCli: `# WLAN Template -> "{{ssidName}}":
#   Security: {{authMode}} (WPA3-Enterprise + PMF Required)
#   Fast Roaming: 802.11r + OKC + 802.11k/v
#   WXLAN Policy: Isolate Guest/IoT from Corporate Subnets`,
      qosRfCli: `# Mist RF Template Settings:
#   2.4 GHz: 20 MHz | Power 6-11 dBm | Auto-Cancel Redundant 2.4G Radios
#   5 GHz:   40 MHz | Power 11-17 dBm | DFS Enabled
#   6 GHz:   80 MHz | PSC Channels Only | Auto Power`,
      verificationCli: `# Mist Cloud -> Monitor -> Service Levels (SLE):
#   Verify Time-to-Connect >= 98%, Successful Connects >= 99%, Coverage >= 95%
#   Verify Marvis Actions shows 0 Bad Cable / PoE Insufficient alerts`,
      baselineChecks: ['Confirm AP45 reports 802.3bt PoE++ power in Mist Device Telemetry.'],
      managementChecks: ['Confirm AP reaches Mist Cloud (`ep-terminator.mistsys.net:443`).'],
      securityChecks: ['Validate RADIUS CoA and dynamic VLAN assignment for {{authMode}}.'],
      qosRfChecks: ['Enable Automatic 2.4 GHz radio conversion to dual-5G where density permits.'],
      verifyChecks: ['Review Mist SLE Coverage & Capacity dashboards after 24 hours.'],
      verifyCmds: ['Mist SLE Coverage Check', 'Mist SLE Capacity Check', 'Marvis Cable/PoE Audit', 'AP45 Radio Power Matrix', '6 GHz Client Association Count'],
    }),
  },

  // JUNIPER SRX345
  {
    id: 'pb-juniper-srx345',
    deviceId: 'juniper-srx345',
    brandId: 'juniper',
    title: 'Juniper SRX345 Branch Services Gateway Playbook',
    cliDialect: 'Juniper Junos Security CLI',
    summary: 'Zone-based SRX345 firewall hardening, dual-ISP RPM failover, OSPF routing, and IKEv2 IPsec VPN.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'FW-JUN-SRX345-01', trunkPorts: 'ge-0/0/8-9', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure
set system host-name {{hostname}}
set system ntp server {{ntpServer}}
set system name-server {{dnsPrimary}}
set system services ssh protocol-version v2`,
      managementCli: `set interfaces ge-0/0/8 vlan-tagging
set interfaces ge-0/0/8 unit {{managementVlan}} vlan-id {{managementVlan}}
set interfaces ge-0/0/8 unit {{managementVlan}} family inet address {{gatewayIp}}/{{cidrPrefix}}
set security zones security-zone MGMT interfaces ge-0/0/8.{{managementVlan}} host-inbound-traffic system-services ssh
set security zones security-zone MGMT interfaces ge-0/0/8.{{managementVlan}} host-inbound-traffic system-services ping`,
      securityCli: `set security policies from-zone TRUST to-zone UNTRUST policy CORP-OUT match source-address any
set security policies from-zone TRUST to-zone UNTRUST policy CORP-OUT match destination-address any
set security policies from-zone TRUST to-zone UNTRUST policy CORP-OUT match application any
set security policies from-zone TRUST to-zone UNTRUST policy CORP-OUT then permit
set security screen ids-option UNTRUST-SCREEN tcp syn-flood`,
      qosRfCli: `set protocols ospf area 0.0.0.0 interface ge-0/0/8.{{managementVlan}} passive
set routing-options router-id {{gatewayIp}}
commit confirmed 5`,
      verificationCli: `commit
show security flow session summary
show security zones
show ospf neighbor`,
      baselineChecks: ['Verify Junos Recommended Release and root-login disabled over SSH.'],
      managementChecks: ['Confirm host-inbound-traffic allows SSH ONLY on MGMT zone.'],
      securityChecks: ['Apply IDS screen profile on UNTRUST WAN security zone.'],
      qosRfChecks: ['Verify RPM probe failover between primary and backup ISP links.'],
      verifyChecks: ['Confirm final `commit` and archive configuration.'],
      verifyCmds: ['show version', 'show security zones', 'show security policies', 'show ospf neighbor', 'show security flow session summary'],
    }),
  },

  // RUCKUS R770
  {
    id: 'pb-ruckus-r770',
    deviceId: 'ruckus-r770',
    brandId: 'ruckus',
    title: 'RUCKUS R770 High-Density Wi-Fi 7 & BeamFlex+ Playbook',
    cliDialect: 'RUCKUS One / SmartZone CLI',
    summary: 'High-density auditorium & hospitality Wi-Fi 7 configuration with BeamFlex+, 6 GHz AFC readiness, and WPA3.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-RUCKUS-R770-01', trunkPorts: '10G-ETH0', poePorts: '802.3bt Class 6' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# RUCKUS One / SmartZone AP Baseline — {{hostname}}
# NTP: {{ntpServer}} | DNS: {{dnsPrimary}}
# Confirm 802.3bt Class 6 PoE++ via LLDP (prevents 6 GHz chain reduction)`,
      managementCli: `# AP Zone -> Network Settings:
#   Management VLAN: {{managementVlan}} ({{managementSubnet}})
#   Default Gateway: {{gatewayIp}}
#   10G Multigig Uplink: Auto-Negotiate 10G/5G/2.5G`,
      securityCli: `# WLAN Profile -> "{{ssidName}}":
#   Auth Method: {{authMode}} (WPA3 + Mandatory MFP)
#   802.11r Fast BSS Transition + 802.11k Neighbor Report: Enabled
#   DPSK3 / Cloudpath 802.1X Policy Enforcement`,
      qosRfCli: `# ChannelFly & RF Optimization:
#   2.4 GHz: 20 MHz | ChannelFly Background Scan | OFDM-Only (12 Mbps min)
#   5 GHz:   40 MHz | Max TX -3 dB from Max | BeamFlex+ Auto
#   6 GHz:   80 MHz PSC | AFC Standard Power (when enabled)`,
      verificationCli: `get ap-mode
get power-mode
get wlanlist
get channel wlan0`,
      baselineChecks: ['Verify `get power-mode` reports 802.3bt full power mode.'],
      managementChecks: ['Confirm 10G mGig uplink links cleanly to ICX PoE++ switch.'],
      securityChecks: ['Enable WPA3 / DPSK3 or 802.1X ({{authMode}}) with PMF Mandatory.'],
      qosRfChecks: ['Enable OFDM-only on 2.4 GHz and ChannelFly dynamic interference avoidance.'],
      verifyChecks: ['Confirm BeamFlex+ airtime utilization remains below 45% under peak load.'],
      verifyCmds: ['get version', 'get power-mode', 'get wlanlist', 'get station wlan0 list', 'get stats'],
    }),
  },

  // RUCKUS ICX 8200
  {
    id: 'pb-ruckus-icx8200',
    deviceId: 'ruckus-icx8200-48zp2',
    brandId: 'ruckus',
    title: 'RUCKUS ICX 8200-48ZP2 FastIron PoE++ Switch Playbook',
    cliDialect: 'RUCKUS FastIron 10.x CLI',
    summary: '25G SFP28 stacking, 90W Class 8 PoE++ perpetual power, RSTP priority, and 802.1X FlexAuth.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-ICX8200-01', trunkPorts: '1/2/1-2', poePorts: '1/1/1-48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ntp
 server {{ntpServer}}
exit
ip dns server-address {{dnsPrimary}}
lldp run`,
      managementCli: `vlan {{managementVlan}} name MGMT
 tagged ethernet {{trunkPorts}}
 router-interface ve {{managementVlan}}
interface ve {{managementVlan}}
 ip address {{mgmtHostIp}}/{{cidrPrefix}}
ip route 0.0.0.0/0 {{gatewayIp}}
lag CORE_UPLINK dynamic id 1
 ports ethernet {{trunkPorts}}`,
      securityCli: `ip ssh key-authentication yes
no telnet server
no web-management http
ip dhcp snooping vlan 10 20 30
authentication
 auth-default-vlan 999`,
      qosRfCli: `vlan 1 to 4094
 spanning-tree 802-1w
 spanning-tree 802-1w priority {{stpPriority}}
interface ethernet {{poePorts}}
 inline power
 inline power power-by-class 4
 stp-bpdu-guard`,
      verificationCli: `write memory
show version
show inline power
show lag brief
show 802-1w`,
      baselineChecks: ['Verify FastIron 10.0.x UFI image and perpetual PoE flag enabled.'],
      managementChecks: ['Confirm dynamic LACP LAG `CORE_UPLINK` is active across 25G SFP28 ports.'],
      securityChecks: ['Disable Telnet/HTTP and enforce SSHv2 key auth.'],
      qosRfChecks: ['Confirm 802.1w RSTP priority {{stpPriority}} and BPDU guard on access ports.'],
      verifyChecks: ['Run `write memory` and validate `show inline power` headroom.'],
      verifyCmds: ['show version', 'show inline power', 'show lag brief', 'show 802-1w', 'show ip route'],
    }),
  },

  // HUAWEI AIRENGINE 6776
  {
    id: 'pb-huawei-ae6776',
    deviceId: 'huawei-airengine-6776',
    brandId: 'huawei',
    title: 'Huawei AirEngine 6776-56TP Wi-Fi 7 VRP Playbook',
    cliDialect: 'Huawei VRP / iMaster NCE CLI',
    summary: 'Tri-band Wi-Fi 7 smart-antenna provisioning, 10G copper/optical backhaul, and WPA3 security profile.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-HW-AE6776-01', trunkPorts: '10GE0/0/0', poePorts: '802.3bt PoE++' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `system-view
sysname {{hostname}}
ntp-service unicast-server {{ntpServer}}
dns server {{dnsPrimary}}`,
      managementCli: `vlan {{managementVlan}}
 description AP_MGMT
interface Vlanif{{managementVlan}}
 ip address {{mgmtHostIp}} {{subnetMask}}
ip route-static 0.0.0.0 0.0.0.0 {{gatewayIp}}`,
      securityCli: `wlan
 security-profile name SEC_CORP
  security wpa3 dot1x aes
  pmf mandatory
 ssid-profile name SSID_CORP
  ssid {{ssidName}}
 vap-profile name VAP_CORP
  security-profile SEC_CORP
  ssid-profile SSID_CORP
  service-vlan vlan-id 20`,
      qosRfCli: `wlan
 radio-2g-profile name RF_2G
  channel-mode auto
  eirp 11
 radio-5g-profile name RF_5G
  bandwidth 40mhz
  eirp 16
 radio-6g-profile name RF_6G
  bandwidth 80mhz`,
      verificationCli: `save
display ap all
display vap all
display station all`,
      baselineChecks: ['Verify AirEngine 6776 negotiates 10G RJ45 or 10G SFP+ optical link.'],
      managementChecks: ['Confirm CAPWAP source interface bound to VLAN {{managementVlan}}.'],
      securityChecks: ['Enforce WPA3 + Mandatory PMF ({{authMode}}) on VAP_CORP.'],
      qosRfChecks: ['Enable Smart Radio calibration with 40 MHz (5G) and 80 MHz (6G).'],
      verifyChecks: ['Run `save` to persist VRP configuration.'],
      verifyCmds: ['display version', 'display ap all', 'display vap all', 'display radio all', 'display station all'],
    }),
  },

  // HUAWEI S5735
  {
    id: 'pb-huawei-s5735',
    deviceId: 'huawei-s5735-l48p4x',
    brandId: 'huawei',
    title: 'Huawei CloudEngine S5735 PoE+ VRP Switch Playbook',
    cliDialect: 'Huawei VRP Switch CLI',
    summary: 'Eth-Trunk 10G LACP uplinks, RSTP root tuning, Fast/Perpetual PoE+, and DHCP Snooping hardening.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-HW-S5735-01', trunkPorts: 'XGigabitEthernet0/0/1-2', poePorts: 'GigabitEthernet0/0/1-48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `system-view
sysname {{hostname}}
ntp-service unicast-server {{ntpServer}}
lldp enable`,
      managementCli: `vlan batch {{managementVlan}} 10 20 30
interface Vlanif{{managementVlan}}
 ip address {{mgmtHostIp}} {{subnetMask}}
ip route-static 0.0.0.0 0.0.0.0 {{gatewayIp}}
interface Eth-Trunk 1
 mode lacp-static
 port link-type trunk
 port trunk allow-pass vlan {{managementVlan}} 10 20 30`,
      securityCli: `stelnet server enable
undo telnet server enable
dhcp enable
dhcp snooping enable
acl number 2001
 rule 5 permit source {{networkIp}} {{wildcardMask}}
 rule 10 deny`,
      qosRfCli: `stp mode rstp
stp priority {{stpPriority}}
stp bpdu-protection
poe legacy enable
ospf 1 router-id {{mgmtHostIp}}
 area 0.0.0.0
  network {{networkIp}} {{wildcardMask}}`,
      verificationCli: `save
display version
display poe power-state
display eth-trunk 1
display stp brief`,
      baselineChecks: ['Verify VRP patch level and Fast PoE configuration.'],
      managementChecks: ['Confirm Eth-Trunk 1 LACP uplink status is Selected on both 10G ports.'],
      securityChecks: ['Disable Telnet and restrict Stelnet VTY via ACL 2001.'],
      qosRfChecks: ['Set RSTP priority {{stpPriority}} and BPDU protection on edge ports.'],
      verifyChecks: ['Run `save` and check PoE power budget margin.'],
      verifyCmds: ['display version', 'display poe power-state', 'display eth-trunk 1', 'display stp brief', 'display ospf peer'],
    }),
  },

  // HUAWEI AR6280
  {
    id: 'pb-huawei-ar6280',
    deviceId: 'huawei-ar6280',
    brandId: 'huawei',
    title: 'Huawei NetEngine AR6280 Enterprise Edge Router Playbook',
    cliDialect: 'Huawei VRP Router CLI',
    summary: '10G SFP+ enterprise routing with OSPF/BGP, zone ACL hardening, and hardware IPsec VPN.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'RTR-HW-AR6280-01', trunkPorts: 'XGigabitEthernet0/0/1-2', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `system-view
sysname {{hostname}}
ntp-service unicast-server {{ntpServer}}
dns server {{dnsPrimary}}`,
      managementCli: `interface XGigabitEthernet0/0/1.{{managementVlan}}
 dot1q termination vid {{managementVlan}}
 ip address {{gatewayIp}} {{subnetMask}}
 arp broadcast enable`,
      securityCli: `stelnet server enable
acl number 3000
 rule 5 permit tcp source {{networkIp}} {{wildcardMask}} destination-port eq 22
 rule 100 deny ip`,
      qosRfCli: `ospf 1 router-id {{gatewayIp}}
 bandwidth-reference 100000
 area 0.0.0.0
  network {{networkIp}} {{wildcardMask}}`,
      verificationCli: `save
display ip interface brief
display ospf peer brief
display ip routing-table statistics`,
      baselineChecks: ['Verify dual PSU modules and SRU temperature telemetry.'],
      managementChecks: ['Confirm dot1q termination subinterface responds on {{gatewayIp}}.'],
      securityChecks: ['Apply ACL 3000 on management VTY and WAN edge.'],
      qosRfChecks: ['Set OSPF reference bandwidth to 100G for 10G SFP+ links.'],
      verifyChecks: ['Run `save` and verify routing convergence.'],
      verifyCmds: ['display version', 'display ip interface brief', 'display ospf peer brief', 'display acl 3000', 'display cpu-usage'],
    }),
  },

  // ALLIED TELESIS X530L
  {
    id: 'pb-allied-x530l',
    deviceId: 'allied-x530l-52gpx',
    brandId: 'allied-telesis',
    title: 'Allied Telesis x530L-52GPX AlliedWare Plus Playbook',
    cliDialect: 'AlliedWare Plus (AW+) CLI',
    summary: 'AMF Plus self-healing access switch, continuous PoE+, 10G LACP trunks, and RSTP protection.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'SW-AT-X530L-01', trunkPorts: 'port1.0.49-1.0.50', poePorts: 'port1.0.1-1.0.48' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ntp peer {{ntpServer}}
ip name-server {{dnsPrimary}}
lldp run`,
      managementCli: `vlan database
 vlan {{managementVlan}} name MGMT state enable
exit
interface vlan{{managementVlan}}
 ip address {{mgmtHostIp}}/{{cidrPrefix}}
ip route 0.0.0.0/0 {{gatewayIp}}
interface {{trunkPorts}}
 channel-group 1 mode active
 switchport mode trunk
 switchport trunk allowed vlan add {{managementVlan}},10,20,30`,
      securityCli: `service ssh
no service telnet
no service http
ip dhcp snooping
ip dhcp snooping vlan 10,20,30`,
      qosRfCli: `spanning-tree mode rstp
spanning-tree rstp priority {{stpPriority}}
interface {{poePorts}}
 power-inline enable
 spanning-tree portfast
 spanning-tree bpduguard enable`,
      verificationCli: `write
show system
show power-inline
show etherchannel summary
show spanning-tree`,
      baselineChecks: ['Verify AlliedWare Plus 5.5.x release and AMF Plus node backup active.'],
      managementChecks: ['Confirm 10G SFP+ channel-group 1 forms active LACP.'],
      securityChecks: ['Disable Telnet/HTTP and enable DHCP Snooping.'],
      qosRfChecks: ['Enable Continuous PoE and RSTP priority {{stpPriority}}.'],
      verifyChecks: ['Run `write` and confirm AMF backup snapshot completed.'],
      verifyCmds: ['show system', 'show power-inline', 'show etherchannel summary', 'show spanning-tree', 'show atmf nodes'],
    }),
  },

  // ALLIED TELESIS TQ6702E
  {
    id: 'pb-allied-tq6702e',
    deviceId: 'allied-tq6702e-gen2',
    brandId: 'allied-telesis',
    title: 'Allied Telesis TQ6702e GEN2 Industrial Wi-Fi 6 Playbook',
    cliDialect: 'Vista Manager EX / AWC Profile',
    summary: 'Rugged IP67 warehouse Wi-Fi 6 setup with AWC Channel Blanket zero-roam handoff and fiber SFP uplink.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'AP-AT-TQ6702-01', trunkPorts: 'SFP/5G-mGig', poePorts: '802.3at PoE+' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `# Vista Manager EX -> AWC Wireless Profile ({{hostname}}):
#   NTP: {{ntpServer}} | DNS: {{dnsPrimary}}
#   Operating Profile: Industrial / Warehouse High-Bay`,
      managementCli: `# Management Network:
#   Management VLAN: {{managementVlan}} ({{managementSubnet}})
#   Static IP: {{mgmtHostIp}} | Gateway: {{gatewayIp}}`,
      securityCli: `# VAP Security ({{ssidName}}):
#   Mode: {{authMode}} (WPA3-Enterprise / PMF)
#   RADIUS Server & VLAN Isolation Enabled`,
      qosRfCli: `# Autonomous Wave Control (AWC):
#   Enable AWC Channel Blanket for zero-handoff barcode scanners/AGVs
#   5 GHz: 40 MHz | 2.4 GHz: 20 MHz | Directional External Antenna Gain Configured`,
      verificationCli: `# Vista Manager -> Wireless -> Status:
#   Verify AWC Blanket Sync, SNR >= 25 dB across aisles, and PoE/SFP link health`,
      baselineChecks: ['Verify IP67 cable glands and grounding lug are sealed for outdoor/warehouse use.'],
      managementChecks: ['Confirm SFP fiber or 5G mGig uplink negotiates cleanly.'],
      securityChecks: ['Enforce {{authMode}} and disable legacy TKIP ciphers.'],
      qosRfChecks: ['Calibrate AWC Channel Blanket overlap for mobile handhelds.'],
      verifyChecks: ['Perform warehouse aisle walk-test validating zero TCP drops.'],
      verifyCmds: ['AWC Status Check', 'AP Uplink Telemetry', 'Client SNR Distribution', 'Channel Blanket Sync', 'Export AWC Profile'],
    }),
  },

  // ALLIED TELESIS AR4050S
  {
    id: 'pb-allied-ar4050s',
    deviceId: 'allied-ar4050s',
    brandId: 'allied-telesis',
    title: 'Allied Telesis AR4050S-5G UTM Branch Router Playbook',
    cliDialect: 'AlliedWare Plus UTM CLI',
    summary: 'Dual-WAN + 5G cellular failover branch gateway with zone firewall, OSPF, and AMF Master automation.',
    defaultParams: { ...DEFAULT_CONFIG_PARAMS, hostname: 'RTR-AT-AR4050-01', trunkPorts: 'eth1-2 (WAN) / vlan99', poePorts: 'N/A' },
    published: true,
    phases: createStandardFivePhases({
      baselineCli: `configure terminal
hostname {{hostname}}
ntp peer {{ntpServer}}
ip name-server {{dnsPrimary}}`,
      managementCli: `vlan database
 vlan {{managementVlan}} name MGMT state enable
exit
interface vlan{{managementVlan}}
 ip address {{gatewayIp}}/{{cidrPrefix}}
zone private
 network lan
  ip subnet {{managementSubnet}} interface vlan{{managementVlan}}`,
      securityCli: `service ssh
no service telnet
firewall
 rule 10 permit tcp from private.lan to private.lan.host port 22
 rule 20 permit any from private.lan to public
 rule 99 deny any from public to private`,
      qosRfCli: `router ospf 1
 router-id {{gatewayIp}}
 network {{managementSubnet}} area 0.0.0.0
# Configure 5G Cellular interface as weighted failover default route`,
      verificationCli: `write
show ip interface brief
show firewall rules
show ip ospf neighbor`,
      baselineChecks: ['Confirm 5G SIM signal strength (RSRP > -95 dBm) for backup survivability.'],
      managementChecks: ['Validate zone-to-interface mapping for VLAN {{managementVlan}}.'],
      securityChecks: ['Enable UTM IPS/Web Control signatures and SSH-only admin access.'],
      qosRfChecks: ['Test WAN1 disconnect failover to 5G cellular backup.'],
      verifyChecks: ['Run `write` and backup AW+ configuration.'],
      verifyCmds: ['show system', 'show ip interface brief', 'show firewall rules', 'show ip ospf neighbor', 'show cellular status'],
    }),
  },
];

export const SEED_PLAYBOOKS: ConfigPlaybook[] = RAW_SEED_PLAYBOOKS.map(
  attachApAdminUiWalkthrough,
);
