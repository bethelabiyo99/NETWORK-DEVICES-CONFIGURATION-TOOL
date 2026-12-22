import type { ConfigPlaybook, PlaybookPhaseKey } from '../types/network';

export interface ApAdminUiSpec {
  portalName: string;
  phases: Record<PlaybookPhaseKey, string[]>;
}

/**
 * Vendor-accurate Admin Dashboard Web UI click-paths for every Access Point.
 * Written for ICT engineers logged directly into each vendor's controller or
 * AP web admin dashboard, with live parameterizer tokens ({{hostname}},
 * {{managementVlan}}, {{mgmtHostIp}}, {{gatewayIp}}, {{ntpServer}},
 * {{dnsPrimary}}, {{ssidName}}, {{authMode}}, {{trunkPorts}}).
 */
export const AP_ADMIN_UI_WALKTHROUGHS: Record<string, ApAdminUiSpec> = {
  // 1. Cisco Catalyst CW9166I (Meraki Dashboard / Catalyst 9800 WebUI)
  'pb-cisco-cw9166i': {
    portalName: 'Cisco Meraki Dashboard (dashboard.meraki.com) / Catalyst 9800 WebUI',
    phases: {
      baseline: [
        'Log in to the Admin Dashboard → navigate to Wireless → Monitor → Access points and claim/select the CW9166I serial number.',
        'Click the AP name → Edit details → set Device Name to {{hostname}}, assign site tags, and click Save.',
        'Open Organization → Configure → Firmware upgrades (or Administration → Management → Software in 9800 WebUI) → schedule/apply the latest stable Wi-Fi 6E release.',
        'Open Network-wide → Configure → General → configure NTP Server {{ntpServer}}, DNS {{dnsPrimary}}, and regulatory country code, then click Save Changes.',
      ],
      management: [
        'In the Admin Dashboard, open Wireless → Monitor → Access points → select {{hostname}} → click the pencil icon next to LAN IP.',
        'Switch IP assignment to Static (or DHCP Reservation) on Management VLAN {{managementVlan}} using IP {{mgmtHostIp}}/{{cidrPrefix}} and Gateway {{gatewayIp}}.',
        'Navigate to Wireless → Configure → Access control → Addressing and traffic → choose Bridge mode (or FlexConnect Local Switching) and enable VLAN tagging.',
        'Verify the AP uplink port ({{trunkPorts}}) shows 5 Gbps mGig link speed and 802.3at/bt PoE power draw with no low-power warning banner.',
      ],
      security: [
        'Navigate to Wireless → Configure → SSIDs → click "Edit settings" on an unused slot → rename SSID to {{ssidName}} and toggle status to Enabled.',
        'Under Network access → Association requirements, select {{authMode}} (WPA3-Enterprise 802.1X or WPA3-SAE) and enforce 802.11w Protected Management Frames (Required).',
        'Scroll to RADIUS servers → click "Add a server" → enter your RADIUS/ISE server IP, port 1812, and shared secret; enable RADIUS CoA if using dynamic VLANs.',
        'Under Firewall & traffic shaping, enable Client Isolation for guest SSIDs and click Save Changes at the bottom right.',
      ],
      qos_rf: [
        'Go to Wireless → Configure → Radio settings → RF profiles → click "New profile" (or edit Campus High-Density Profile).',
        'Under 2.4 GHz set Channel width to 20 MHz (channels 1, 6, 11) and Max power 11 dBm; under 5 GHz set Channel width to 40 MHz and Max power 17 dBm.',
        'Under 6 GHz enable PSC (Preferred Scanning Channels) at 80 MHz width, then set Minimum bitrate to 12 Mbps (2.4 GHz) and 24 Mbps (5/6 GHz).',
        'In Wireless → Configure → SSIDs → {{ssidName}} → enable 802.11r Fast Transition, 802.11k/v roaming assist, and WMM QoS DSCP tagging, then click Save.',
      ],
      verification: [
        'Open Wireless → Monitor → Access points → select {{hostname}} and confirm Status is Online (green) with 2.4 / 5 / 6 GHz radios broadcasting {{ssidName}}.',
        'Click the RF spectrum / Live tools tab → run a Ping test to {{gatewayIp}} and check Channel Utilization stays below 35%.',
        'Navigate to Wireless → Monitor → Clients → confirm test Wi-Fi 6E/7 clients connect via WPA3 on 5/6 GHz with RSSI better than -67 dBm.',
        'Export the network configuration snapshot from Organization → Monitor → Configuration changes for change-control records.',
      ],
    },
  },

  // 2. Ubiquiti UniFi U7 Pro Max
  'pb-unifi-u7': {
    portalName: 'UniFi Network Admin Dashboard (https://<console-ip> or unifi.ui.com)',
    phases: {
      baseline: [
        'Log in to the UniFi Network Admin Dashboard → click UniFi Devices in the left navigation rail.',
        'Locate the U7 Pro Max with status "Ready to Adopt" → click Click to Adopt and wait until status changes to Online.',
        'Click the adopted AP to open its right-hand Inspector drawer → click Settings (gear icon) → set Name to {{hostname}} and click Apply Changes.',
        'Click Update Firmware if an update badge appears, then go to Settings → System → Advanced → verify NTP Server ({{ntpServer}}) and Country/Territory are set.',
      ],
      management: [
        'Navigate to Settings → Networks → click New Virtual Network → create Management VLAN {{managementVlan}} ({{managementSubnet}}, Gateway {{gatewayIp}}) if not already present.',
        'Open UniFi Devices → select {{hostname}} → Settings → IP Settings → toggle Network Override to Management VLAN {{managementVlan}}.',
        'Select Static IP (optional for core APs) → enter IP {{mgmtHostIp}}, Subnet Mask {{subnetMask}}, Gateway {{gatewayIp}}, and DNS {{dnsPrimary}} → click Apply Changes.',
        'Verify under UniFi Devices → Overview that Uplink ({{trunkPorts}}) negotiates 2.5 GbE and PoE+ power draw is within budget.',
      ],
      security: [
        'Navigate to Settings → WiFi → click Create New → enter WiFi Name: {{ssidName}} and choose the target Corporate VLAN Network.',
        'Expand Advanced → switch Configuration to Manual → select Security Protocol: {{authMode}} (WPA3 Enterprise / WPA3 Personal) and set PMF to Required.',
        'If using 802.1X, select your RADIUS Profile under RADIUS settings (or create one in Settings → Profiles → RADIUS).',
        'Enable BSS Transition (802.11v), Fast Roaming (802.11r), and Client Device Isolation (for Guest networks) → click Add WiFi Network.',
      ],
      qos_rf: [
        'Open UniFi Devices → select {{hostname}} → Settings → Radios to configure per-band channel widths and transmit power.',
        'Set 2.4 GHz Channel Width to 20 MHz (Channel 1, 6, or 11; Transmit Power: Low), 5 GHz to 40 MHz (Transmit Power: Medium), and 6 GHz to 80 MHz PSC (Transmit Power: High).',
        'Enable Band Steering → Prefer 5 GHz / 6 GHz and configure Minimum Data Rate Control (12 Mbps on 2.4 GHz, 24 Mbps on 5 GHz) under Settings → WiFi → {{ssidName}}.',
        'Click Apply Changes and run Settings → WiFi → Channel Optimization (Nightly) or review the Dedicated Spectral Scan tab on the U7 Pro Max.',
      ],
      verification: [
        'Open UniFi Devices → select {{hostname}} → confirm Experience score is 98–100%, Uplink is 2.5 GbE, and 2.4 / 5 / 6 GHz radios are active.',
        'Open Radios → Environment / Spectral Scan to verify clean 6 GHz and 5 GHz channel utilization with minimal interference.',
        'Navigate to Client Devices → filter by {{hostname}} → verify test devices connect via Wi-Fi 7 (MLO / 6 GHz) on {{ssidName}} with strong signal (> -65 dBm).',
        'Go to Settings → System → Backups → click Download Backup to archive the UniFi controller configuration.',
      ],
    },
  },

  // 3. MikroTik cAP ax
  'pb-mikrotik-cap-ax': {
    portalName: 'MikroTik WebFig Admin Dashboard (https://<ap-ip>) / WinBox v3/v4',
    phases: {
      baseline: [
        'Log in to MikroTik WebFig (or WinBox) as admin → immediately change the default password under System → Password.',
        'Go to System → Identity → set Name to {{hostname}} and click Apply / OK.',
        'Open System → Packages → confirm `wifi-qcom` is active and click Check For Updates → Download & Install the latest RouterOS v7 stable release.',
        'Navigate to System → SNTP Client (or NTP Client) → check Enabled, add {{ntpServer}}, and set Primary DNS {{dnsPrimary}} under IP → DNS.',
      ],
      management: [
        'In the left menu click Bridge → Bridges → open `bridgeLocal` → switch to the VLAN tab and check VLAN Filtering (after adding management VLAN entry).',
        'Click Interfaces → VLAN → Add New → set Name: `vlan{{managementVlan}}`, VLAN ID: {{managementVlan}}, Interface: `bridgeLocal` → click OK.',
        'Open IP → Addresses → Add New → set Address: {{mgmtHostIp}}/{{cidrPrefix}} on Interface `vlan{{managementVlan}}`, then add Gateway {{gatewayIp}} in IP → Routes.',
        'Under Bridge → VLANs, tag `{{trunkPorts}}` and `bridgeLocal` on VLAN {{managementVlan}} and confirm management dashboard access over the new IP.',
      ],
      security: [
        'Click WiFi in the left navigation → select the Security tab → click Add New → set Name: `sec-corp`.',
        'Check Authentication Types matching {{authMode}} (WPA3 PSK / WPA3 EAP), enter Passphrase or EAP RADIUS settings, enable FT (802.11r) + FT Over DS, and disable WPS.',
        'Go to IP → Services → disable `telnet`, `ftp`, `www`, and `api`; keep `winbox`, `ssh`, and `www-ssl` restricted to Available From: {{managementSubnet}}.',
        'Click Apply and verify untrusted subnets cannot open the WebFig login screen.',
      ],
      qos_rf: [
        'Open WiFi → Channel tab → click Add New to create `ch-2g` (Band: 2GHz AX, Width: 20MHz, Freq: 2412,2437,2462) and `ch-5g` (Band: 5GHz AX, Width: 20/40MHz Ce, Skip DFS: 10min CAC).',
        'Switch to WiFi → Configuration tab → click Add New → set Name: `cfg-corp`, SSID: {{ssidName}}, Country: United States, Security: `sec-corp`, and Datapath VLAN.',
        'Open WiFi → WiFi tab → double-click `wifi1` (5 GHz) and `wifi2` (2.4 GHz) → assign Configuration `cfg-corp` and respective Channel profiles, then click Enable.',
        'If using centralized CAPsMAN v2, click WiFi → CAP → check Enabled, select Discovery Interface `vlan{{managementVlan}}`, and click OK.',
      ],
      verification: [
        'Open WiFi → WiFi tab → verify both `wifi1` and `wifi2` show running (`R`) status and are broadcasting {{ssidName}}.',
        'Click WiFi → Registration tab → inspect connected clients for AX data rates, signal strength (-45 to -67 dBm), and active VLAN assignment.',
        'Open System → Resources & System → Health → verify CPU load, free RAM, and PoE voltage are healthy.',
        'Go to Files → click Backup → save an encrypted `.backup` file and export configuration via Terminal (`export file={{hostname}}`).',
      ],
    },
  },

  // 4. HPE Aruba AP-655
  'pb-aruba-ap655': {
    portalName: 'HPE Aruba Central Admin Dashboard (common.cloud.hpe.com) / Instant WebUI',
    phases: {
      baseline: [
        'Log in to HPE Aruba Central (or Instant AP WebUI) → navigate to Global → Organization → Groups → select your Campus AP Group.',
        'Open Devices → Access Points → select the AP-655 → click Rename / Edit → set Hostname to {{hostname}} and confirm Regulatory Domain.',
        'Navigate to Maintain → Firmware → Access Points → select the AOS 10 LTS release and click Upgrade All (or schedule maintenance window).',
        'Open Devices → Access Points → System → General → set NTP Server {{ntpServer}} and Primary DNS {{dnsPrimary}}, then click Save Settings.',
      ],
      management: [
        'In Aruba Central, open Devices → Access Points → select {{hostname}} → click Configuration → Uplink / Wired Ports.',
        'Configure Wired Port Profile `UPLINK_AP655` with Mode: Trunk, Native VLAN: {{managementVlan}}, Allowed VLANs: {{managementVlan}},10,20,30.',
        'Verify Dual-Ethernet Hitless Failover is enabled across eth0 + eth1 ({{trunkPorts}}) and Intelligent Power Monitoring (IPM) is active for 802.3bt Class 6 PoE.',
        'Assign static or DHCP-reserved IP {{mgmtHostIp}}/{{cidrPrefix}} with Default Gateway {{gatewayIp}} and click Save Settings.',
      ],
      security: [
        'Navigate to Devices → Access Points → Configuration → WLANs → click "+ Add SSID".',
        'On the General tab, enter Name (SSID): {{ssidName}}, Primary Usage: Employee, Broadcast on 2.4 GHz + 5 GHz + 6 GHz → click Next.',
        'On the VLANs tab, choose Dynamic / Static VLAN assignment (e.g. VLAN 10/20/30) → on the Security tab, select {{authMode}} (Enterprise WPA3-AES-CCM-128) and link ClearPass RADIUS Server.',
        'Enable Management Frame Protection (802.11w MFP Required) and 802.11r/k/v Fast Roaming → click Finish to push to APs.',
      ],
      qos_rf: [
        'Navigate to Devices → Access Points → Configuration → RF → Radio Profiles.',
        'Configure 2.4 GHz Radio (Min 3 dBm / Max 9 dBm, 20 MHz), 5 GHz Radio (Min 9 dBm / Max 15 dBm, 40 MHz), and 6 GHz Radio (80 MHz, PSC Channels Only).',
        'Open Configuration → RF → AirMatch / ARM → enable Scheduled Nightly Optimization and ClientMatch band steering.',
        'Verify WMM (Wi-Fi Multimedia) and DSCP-to-WMM mapping are enabled on {{ssidName}} for voice/video QoS, then click Save Settings.',
      ],
      verification: [
        'Open Devices → Access Points → List → confirm {{hostname}} shows Up (green), dual 5G mGig uplinks active, and Class 6 PoE without IPM throttling.',
        'Click {{hostname}} → Overview → RF tab to inspect 2.4 / 5 / 6 GHz channel assignments, noise floor (< -90 dBm), and channel utilization.',
        'Navigate to Clients → Unified Clients List → confirm Wi-Fi 6E clients associate on 6 GHz with WPA3 encryption and clean ClientMatch steering.',
        'Open Audit Trail / Configuration Status to confirm zero "Pending Sync" or "Config Error" alerts.',
      ],
    },
  },

  // 5. TP-Link Omada EAP773
  'pb-omada-eap773': {
    portalName: 'TP-Link Omada SDN Controller Admin Dashboard (https://<controller-ip>:8043)',
    phases: {
      baseline: [
        'Log in to the Omada SDN Controller Admin Dashboard → choose your target Site in the top-right Site dropdown.',
        'Click Devices in the left sidebar → locate the EAP773 with status "Pending" → click the Adopt icon (check mark) on the right.',
        'Click the EAP773 row to open the Properties panel → go to Config → General → set Device Name to {{hostname}} and click Apply.',
        'Click Upgrade Firmware if available, then verify NTP Server ({{ntpServer}}) under Settings → Site → Services → NTP.',
      ],
      management: [
        'Navigate to Settings → Wired Networks → LAN → confirm Management VLAN {{managementVlan}} ({{managementSubnet}}, Gateway {{gatewayIp}}) is configured.',
        'Open Devices → click {{hostname}} → Config → Services → toggle Management VLAN to Custom and select VLAN {{managementVlan}}.',
        'Go to Config → IP Settings → select Static (or DHCP Reservation) → set IP {{mgmtHostIp}}, Mask {{subnetMask}}, Gateway {{gatewayIp}}, DNS {{dnsPrimary}} → click Apply.',
        'Confirm on the Overview tab that the 10G uplink port ({{trunkPorts}}) negotiates 10G/2.5G Full Duplex with 802.3at/bt PoE+ power.',
      ],
      security: [
        'Navigate to Settings → Wireless Networks → WLAN → click "+ Create New Wireless Network".',
        'Enter Network Name (SSID): {{ssidName}}, select Bands: 2.4 GHz + 5 GHz + 6 GHz, and set Security to {{authMode}} (WPA3-Enterprise or WPA3-Personal).',
        'Expand Advanced Settings → enable VLAN and assign your user VLAN ID; configure your RADIUS Profile if using 802.1X Enterprise.',
        'Enable PMF (802.11w) = Mandatory (required for 6 GHz) and click Apply to deploy to the EAP773.',
      ],
      qos_rf: [
        'Open Devices → select {{hostname}} → Config → Radios to tune all three Wi-Fi 7 radios.',
        'Set 2.4 GHz: Channel Width 20 MHz, Tx Power Low/Medium; 5 GHz: Channel Width 40 MHz, Tx Power Medium; 6 GHz: Channel Width 160 MHz (or 80 MHz high-density), Tx Power High.',
        'Enable Wi-Fi 7 Multi-Link Operation (MLO) under Settings → Wireless Networks → MLO Network if supported by target Wi-Fi 7 clients.',
        'Go to Settings → Site → Wireless Features → enable Fast Roaming (802.11r), AI Roaming (802.11k/v), and Band Steering → click Apply.',
      ],
      verification: [
        'Open Devices → verify {{hostname}} shows Connected (green), 10G uplink active, and 2.4 / 5 / 6 GHz radios transmitting.',
        'Navigate to Tools → RF Optimization / Channel Utilization → confirm clean spectrum across 5 GHz and 6 GHz bands.',
        'Open Clients → Wireless Clients → confirm test devices connect to {{ssidName}} on 6 GHz Wi-Fi 7 with RSSI > -67 dBm.',
        'Go to Settings → Maintenance → Backup & Restore → click Export Backup to save the Omada site configuration.',
      ],
    },
  },

  // 6. Fortinet FortiAP 431G
  'pb-fortinet-fap431g': {
    portalName: 'FortiGate Admin Dashboard (https://<fortigate-ip>) → WiFi & Switch Controller',
    phases: {
      baseline: [
        'Log in to the FortiGate Web Admin Dashboard → navigate to WiFi & Switch Controller → Managed FortiAPs.',
        'Locate the discovered FortiAP 431G (Status: Offline / Unauthorized) → right-click and select Authorize.',
        'Double-click the authorized FortiAP → set Name to {{hostname}}, assign Location, and click OK.',
        'Right-click {{hostname}} → select Upgrade → install the latest FortiAP 7.4/7.6 firmware matching FortiOS, and confirm NTP ({{ntpServer}}) under System → Settings.',
      ],
      management: [
        'Go to Network → Interfaces → confirm the FortiLink / Management VLAN {{managementVlan}} interface ({{managementSubnet}}) has Security Fabric Connection / CAPWAP enabled.',
        'Open WiFi & Switch Controller → Managed FortiAPs → edit {{hostname}} → verify IP Address ({{mgmtHostIp}}), Gateway ({{gatewayIp}}), and 5G mGig uplink ({{trunkPorts}}).',
        'Verify under Managed FortiSwitch Ports (if connected to FortiSwitch) that the AP port carries Management VLAN {{managementVlan}} native and client VLANs allowed.',
        'Confirm 802.3bt PoE power status shows Full Power Mode (no radio chain degradation warning).',
      ],
      security: [
        'Navigate to WiFi & Switch Controller → SSIDs → click "+ Create New" → select SSID.',
        'Enter Interface Name & SSID: {{ssidName}}, Traffic Mode: Tunnel (or Bridge to VLAN), and enable DHCP Server or VLAN tagging.',
        'Under WiFi Settings → set Security Mode to {{authMode}} (WPA3 Enterprise / WPA3 SAE), attach your RADIUS Server group, and set PMF to Required.',
        'Open Policy & Objects → Firewall Policy → create a policy from {{ssidName}} to WAN/LAN with AV, IPS, and Web Filter Security Profiles enabled → click OK.',
      ],
      qos_rf: [
        'Navigate to WiFi & Switch Controller → FortiAP Profiles → click "+ Create New" (Platform: FAP431G) and name it `FAP431G-CAMPUS`.',
        'Configure Radio 1 (2.4 GHz: 20 MHz, Ch 1/6/11, Tx 9–12 dBm), Radio 2 (5 GHz: 40 MHz, DARRP enabled), and Radio 3 (6 GHz: 80 MHz PSC Channels).',
        'Select SSIDs → Manual → attach {{ssidName}} to Radios 1, 2, and 3; enable WMM QoS and 802.11r/k/v Fast Roaming inside the SSID settings.',
        'Assign `FAP431G-CAMPUS` to {{hostname}} under Managed FortiAPs → click OK to push configuration over CAPWAP.',
      ],
      verification: [
        'Open WiFi & Switch Controller → Managed FortiAPs → confirm {{hostname}} shows Online (green check), CAPWAP tunnel Up, and all 3 radios active.',
        'Open Dashboard → WiFi → inspect Signal Strength, Channel Utilization, and Rogue AP Monitoring widgets.',
        'Navigate to Dashboard → WiFi → WiFi Clients → verify test client authenticates to {{ssidName}} via WPA3 and passes Firewall Policy inspection.',
        'Click Admin (top right) → Configuration → Backup to save the FortiGate + FortiAP golden configuration.',
      ],
    },
  },

  // 7. Juniper Mist AP45
  'pb-juniper-ap45': {
    portalName: 'Juniper Mist Cloud Admin Dashboard (manage.mist.com)',
    phases: {
      baseline: [
        'Log in to the Juniper Mist Cloud Admin Dashboard → navigate to Organization → Inventory → Access Points → click Claim APs and enter the AP45 Claim Code.',
        'Select the claimed AP45 → click More → Assign to Site → choose your target campus site.',
        'Open Access Points → click the AP45 → set Name to {{hostname}} and drag its icon onto the uploaded floorplan map with correct height and orientation.',
        'Navigate to Organization → Site Configuration → verify NTP Server ({{ntpServer}}), Country Code, and trigger Firmware Upgrade to the latest Mist production build.',
      ],
      management: [
        'In the Mist Dashboard, open Access Points → select {{hostname}} → scroll to IP Configuration.',
        'Confirm Management VLAN {{managementVlan}} and assign DHCP or Static IP {{mgmtHostIp}}/{{cidrPrefix}} with Gateway {{gatewayIp}} and DNS {{dnsPrimary}}.',
        'Verify under AP Details → Ethernet Properties that Eth0 ({{trunkPorts}}) negotiates 5 Gbps mGig and 802.3bt PoE (with LLDP-MED neighbor switch details displayed).',
        'Click Save in the top-right corner and verify Mist Cloud telemetry reconnects within 60 seconds.',
      ],
      security: [
        'Navigate to Organization → WLAN Templates (or Site → WLANs) → click Add WLAN.',
        'Set SSID to {{ssidName}}, enable Bands 2.4 GHz + 5 GHz + 6 GHz, and select Security: {{authMode}} (WPA3 Enterprise 802.1X or WPA3 Personal) with MFP Required.',
        'Under RADIUS Authentication Servers, add your RADIUS/NAC server IP, port 1812, and secret; set VLAN mode to Tagged or Dynamic VLAN.',
        'Enable Fast Roaming (802.11r/k/v) and WxLAN Policy rules if micro-segmentation is required → click Create / Save.',
      ],
      qos_rf: [
        'Navigate to Organization → RF Templates → click Create Template (or edit Campus Wi-Fi 6E Template) and apply to your site.',
        'Configure Radio Resource Management (RRM): 2.4 GHz = 20 MHz (Power 8–11 dBm), 5 GHz = 40 MHz (Power 11–17 dBm), 6 GHz = 80 MHz PSC Channels.',
        'Enable Band Steering and verify Mist AI RRM Auto-Optimization is enabled so channels and power adapt continuously.',
        'Verify the vBLE 16-antenna array is enabled under AP45 Location Settings if indoor asset tracking or wayfinding is used, then click Save.',
      ],
      verification: [
        'Open Access Points → confirm {{hostname}} shows Connected (green) with 2.4 / 5 / 6 GHz radios up and vBLE telemetry active.',
        'Navigate to Monitor → Service Levels (Wireless SLEs) → verify Time to Connect, Successful Connects, Coverage, and Capacity SLEs exceed 95%.',
        'Open Clients → WiFi Clients → click a connected test device on {{ssidName}} to inspect live RSSI, roaming timeline, and Marvis Insights.',
        'Check Organization → Audit Logs to verify all template pushes succeeded without warnings.',
      ],
    },
  },

  // 8. RUCKUS R770
  'pb-ruckus-r770': {
    portalName: 'RUCKUS One Cloud Dashboard (ruckus.cloud) / SmartZone Admin WebUI',
    phases: {
      baseline: [
        'Log in to RUCKUS One (or SmartZone Admin WebUI) → navigate to Wi-Fi → Access Points → AP List → click Add AP.',
        'Enter the R770 Serial Number, assign it to your Venue / AP Group, and set AP Name to {{hostname}} → click Add.',
        'Open Administration → Version Management (or AP Group → Firmware) → upgrade the venue to the latest Wi-Fi 7 release.',
        'Verify Venue System Settings include NTP Server {{ntpServer}}, DNS {{dnsPrimary}}, and the correct Country Code.',
      ],
      management: [
        'In RUCKUS One / SmartZone, open Wi-Fi → Access Points → select {{hostname}} → click Configure → Network Settings.',
        'Set Management VLAN to {{managementVlan}} and configure Static IP {{mgmtHostIp}}/{{cidrPrefix}} with Gateway {{gatewayIp}} (or DHCP Reservation).',
        'Verify Ethernet Port Settings ({{trunkPorts}}) show 10 Gbps Multi-Gigabit link negotiation and 802.3bt Class 6 PoE without power throttling.',
        'Click Apply to commit management interface settings.',
      ],
      security: [
        'Navigate to Wi-Fi → Wi-Fi Networks → Wi-Fi Network List → click Add Wi-Fi Network.',
        'Enter Network Name & SSID: {{ssidName}}, choose Network Type matching {{authMode}} (Enterprise AAA 802.1X or Passphrase WPA3-SAE), and click Next.',
        'Configure AAA / RADIUS Authentication Server details (or WPA3 Passphrase), enforce 802.11w MFP = Required, and map Access VLAN ID.',
        'Assign the Wi-Fi Network to your Venue and AP Group → review Summary → click Finish.',
      ],
      qos_rf: [
        'Open Venues → select your Venue → click Configure → Wi-Fi Configuration → Radio Settings.',
        'Set 2.4 GHz to 20 MHz (Ch 1/6/11), 5 GHz to 40 MHz, and 6 GHz to 80 MHz / 160 MHz PSC with ChannelFly AI dynamic channel selection enabled.',
        'Enable BeamFlex+ adaptive antenna optimization, SmartCast QoS, and 802.11r/k/v Fast Roaming on {{ssidName}}.',
        'Enable AFC (Automated Frequency Coordination) under 6 GHz Standard Power settings if deploying high-ceiling or outdoor-adjacent coverage → click Apply.',
      ],
      verification: [
        'Open Wi-Fi → Access Points → confirm {{hostname}} shows Operational (green), 10G uplink active, and 2.4 / 5 / 6 GHz Wi-Fi 7 radios broadcasting.',
        'Click {{hostname}} → Overview → RF tab to inspect ChannelFly selections, noise floor, and airtime utilization.',
        'Navigate to Clients → Wireless Clients → confirm Wi-Fi 7 / 6E test clients connect to {{ssidName}} with WPA3 encryption and strong SNR.',
        'Export Venue configuration report or capture SmartZone Cluster Backup under Administration → Backup & Restore.',
      ],
    },
  },

  // 9. Huawei AirEngine 6776-56TP
  'pb-huawei-ae6776': {
    portalName: 'Huawei iMaster NCE-Campus Admin Dashboard / AP Web Admin UI',
    phases: {
      baseline: [
        'Log in to Huawei iMaster NCE-Campus (or AP/AC Web Admin Dashboard) → navigate to Design → Site Design → Device Management → Add Device.',
        'Import the AirEngine 6776-56TP ESN/MAC, assign it to your campus site, and set Device Name to {{hostname}}.',
        'Open Maintenance → Device Upgrade → File Management → apply the recommended V600R023+ Wi-Fi 7 firmware image.',
        'Navigate to Design → Basic Network Design → Device Management → configure NTP Server {{ntpServer}}, DNS {{dnsPrimary}}, and Country Code.',
      ],
      management: [
        'In iMaster NCE-Campus (or AC Web UI), open Provision → Device Configuration → AP Wired Port / Management.',
        'Set Management VLAN to {{managementVlan}} and confirm IP address {{mgmtHostIp}}/{{cidrPrefix}} with Default Gateway {{gatewayIp}}.',
        'Verify the AP uplink ({{trunkPorts}}) negotiates 10G mGig or 10G SFP+ optical link with 802.3bt PoE++ power delivery.',
        'Click Commit / Deploy and verify CAPWAP/NETCONF status returns to Normal.',
      ],
      security: [
        'Navigate to Provision → Site Configuration → AP → Wi-Fi → SSID → click Create.',
        'Set SSID Name: {{ssidName}}, Effective Radios: 2.4G + 5G + 6G, and Network Connection Mode: Bridge / Tunnel with target Service VLAN.',
        'Click Next to Security Authentication → select {{authMode}} (WPA3-802.1X or WPA3-SAE), attach your RADIUS Server Template, and enable PMF Mandatory.',
        'Enable WIDS/WIPS Rogue AP Detection and click OK to push the SSID profile.',
      ],
      qos_rf: [
        'Open Provision → Site Configuration → AP → Radio → configure 2.4 GHz (20 MHz), 5 GHz (40 MHz), and 6 GHz (80/160 MHz) channel bandwidths.',
        'Enable SmartRadio Calibration (Scheduled + Event-Triggered) and Co-SR / Dynamic-Zoom Smart Antenna steering.',
        'Enable 802.11r/k/v Smart Roaming and WMM QoS DSCP priority mapping inside the SSID Advanced tab.',
        'Click Apply and wait for SmartRadio calibration to assign non-overlapping channels.',
      ],
      verification: [
        'Open Monitoring → Devices → AP → confirm {{hostname}} is Online (green) with 2.4 / 5 / 6 GHz radios operational.',
        'Navigate to Monitoring → CampusInsight / Radio Health → inspect channel utilization, interference rate, and client access success rate.',
        'Verify test clients associate to {{ssidName}} via WPA3 on 5/6 GHz with RSSI > -67 dBm and zero packet loss.',
        'Open Maintenance → Configuration File Management → click Backup to archive the running configuration.',
      ],
    },
  },

  // 10. Allied Telesis TQ6702e GEN2
  'pb-allied-tq6702e': {
    portalName: 'Allied Telesis Vista Manager EX (AWC) / TQ6702e Web Admin Dashboard',
    phases: {
      baseline: [
        'Log in to Vista Manager EX (or directly to the TQ6702e Web Admin GUI at https://<ap-ip>) as manager.',
        'Navigate to AWC Plug-in → Access Point Management → Discovered APs → register the TQ6702e GEN2 and set Device Name to {{hostname}}.',
        'Open Maintenance → Firmware Upgrade → upload/apply the latest TQ6702e GEN2 production firmware image.',
        'Go to System → General / Time → configure NTP Server {{ntpServer}}, DNS {{dnsPrimary}}, and regulatory Country Code → click Save.',
      ],
      management: [
        'Navigate to Network → IP Settings (or AWC AP Profile → Network) → set Management VLAN ID to {{managementVlan}}.',
        'Configure Static IP {{mgmtHostIp}} / Subnet Mask {{subnetMask}} / Default Gateway {{gatewayIp}} (or DHCP Reservation) → click Apply.',
        'Verify Uplink Interface ({{trunkPorts}}) negotiates 5G mGig PoE+ or 1G SFP Fiber cleanly with valid link LED/telemetry.',
        'Confirm VLAN tagging is enabled for all wireless client VLANs carried over the trunk.',
      ],
      security: [
        'Navigate to AWC Plug-in → Profiles → Wireless Profile → VAP (Virtual Access Point) → click Add VAP.',
        'Set SSID Name to {{ssidName}}, assign the target Client VLAN ID, and enable Broadcast SSID.',
        'Under Security, select {{authMode}} (WPA3-Enterprise 802.1X or WPA3-SAE), disable legacy TKIP, and set Protected Management Frames (PMF) to Required.',
        'Configure RADIUS Server IP & Secret (for 802.1X) → click Save and Apply Profile to {{hostname}}.',
      ],
      qos_rf: [
        'Open AWC Plug-in → Channel Blanket (or Radio Settings) → enable AWC Channel Blanket for zero-roaming warehouse barcode scanners and handhelds.',
        'Configure 2.4 GHz Radio to 20 MHz (Ch 1/6/11) and 5 GHz Radio to 40 MHz; select your installed external N-type antenna gain profile.',
        'Enable WMM QoS prioritization and Fast Roaming (802.11r/k/v) under the VAP Advanced settings.',
        'Click Apply and trigger an AWC Autonomous RF Calculation to balance channel/power across aisles.',
      ],
      verification: [
        'Open Vista Manager EX → AWC Plug-in → Wireless Status → confirm {{hostname}} is Online (green) and AWC Channel Blanket Sync is Active.',
        'Check AP Uplink Telemetry to verify 5G mGig or SFP fiber link health and PoE power draw.',
        'Open Wireless Clients → perform a warehouse aisle walk-test verifying SNR >= 25 dB and zero roaming drops on {{ssidName}}.',
        'Navigate to System → Configuration Management → Export Profile to archive the golden AP configuration.',
      ],
    },
  },
};

export function getFallbackApAdminUi(deviceModel: string, brandName: string): ApAdminUiSpec {
  return {
    portalName: `${brandName} Web Admin Dashboard / Wireless Controller UI`,
    phases: {
      baseline: [
        `Log in to the ${brandName} Admin Dashboard and adopt or select ${deviceModel}.`,
        'Open Device Settings → set Device Name to {{hostname}}, regulatory country, NTP server {{ntpServer}}, and DNS {{dnsPrimary}}.',
        'Navigate to Firmware Management → upgrade the access point to the latest vendor stable release and click Save/Apply.',
      ],
      management: [
        'Open Network / IP Settings inside the Admin Dashboard → set Management VLAN to {{managementVlan}}.',
        'Assign static IP {{mgmtHostIp}}/{{cidrPrefix}} with Default Gateway {{gatewayIp}} (or verify DHCP reservation).',
        'Verify the AP uplink port ({{trunkPorts}}) negotiates full multi-gigabit speed and sufficient PoE wattage.',
      ],
      security: [
        'Navigate to Wireless Networks / SSIDs → click Create New SSID and enter {{ssidName}}.',
        'Set Security Mode to {{authMode}}, require 802.11w Protected Management Frames (PMF), and configure RADIUS if using 802.1X.',
        'Map the SSID to the target client VLAN and click Save / Apply Changes.',
      ],
      qos_rf: [
        'Open Radio / RF Settings → set 2.4 GHz to 20 MHz (Ch 1/6/11), 5 GHz to 40 MHz, and 6 GHz (if available) to 80 MHz PSC.',
        'Enable Band Steering, WMM QoS prioritization, and 802.11r/k/v Fast Roaming on {{ssidName}}.',
        'Click Apply to push the tuned radio profile to the access point.',
      ],
      verification: [
        'Open the Access Points status table → confirm {{hostname}} is Online with all radios broadcasting {{ssidName}}.',
        'Inspect Connected Clients and RF Channel Utilization to verify WPA3 association and clean airtime (< 35%).',
        'Download/export a controller configuration backup from System → Backup & Restore.',
      ],
    },
  };
}

export function attachApAdminUiWalkthrough(playbook: ConfigPlaybook): ConfigPlaybook {
  const spec = AP_ADMIN_UI_WALKTHROUGHS[playbook.id];
  if (!spec) return playbook;

  return {
    ...playbook,
    phases: playbook.phases.map((phase) => ({
      ...phase,
      adminUiPortal: phase.adminUiPortal || spec.portalName,
      adminUiSteps:
        Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length >= 3
          ? phase.adminUiSteps
          : spec.phases[phase.phaseKey] || [],
    })),
  };
}
