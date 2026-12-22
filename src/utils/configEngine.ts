import type {
  ConfigParameters,
  ConfigPlaybook,
  ConfigValidationIssue,
  DeviceProfile,
  DiffLine,
} from '../types/network';

export const DEFAULT_CONFIG_PARAMS: ConfigParameters = {
  hostname: 'CORE-DIST-01',
  managementVlan: '99',
  managementSubnet: '10.99.0.0/24',
  gatewayIp: '10.99.0.1',
  ntpServer: '10.99.0.10',
  dnsPrimary: '10.99.0.53',
  ssidName: 'CORP-SECURE-6E',
  authMode: 'WPA3-Enterprise-802.1X',
  trunkPorts: 'Te1/1/1-2',
  poePorts: 'Gi1/0/1-24',
  routingProtocol: 'OSPFv2 Area 0',
  stpPriority: '4096',
};

const IPV4_REGEX =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

const CIDR_REGEX =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\/([1-9]|[12]\d|3[0-2])$/;

const HOSTNAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9\-]{1,62}$/;

export function cidrToSubnetInfo(cidr: string): {
  networkIp: string;
  mgmtHostIp: string;
  prefix: number;
  mask: string;
  wildcard: string;
} {
  const clean = cidr.trim();
  const [ipPart = '10.99.0.0', prefixStr = '24'] = clean.split('/');
  const prefix = Math.min(32, Math.max(8, Number.parseInt(prefixStr, 10) || 24));
  const maskBits = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const maskOctets = [
    (maskBits >>> 24) & 255,
    (maskBits >>> 16) & 255,
    (maskBits >>> 8) & 255,
    maskBits & 255,
  ];
  const wildcardOctets = maskOctets.map((octet) => 255 - octet);
  const ipOctets = ipPart.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const hostLastOctet = Math.min(254, (ipOctets[3] ?? 0) + 10);
  const mgmtHostIp = `${ipOctets[0] ?? 10}.${ipOctets[1] ?? 99}.${ipOctets[2] ?? 0}.${hostLastOctet}`;

  return {
    networkIp: IPV4_REGEX.test(ipPart) ? ipPart : '10.99.0.0',
    mgmtHostIp,
    prefix,
    mask: maskOctets.join('.'),
    wildcard: wildcardOctets.join('.'),
  };
}

export function injectConfigParameters(
  template: string,
  params: ConfigParameters,
): string {
  const subnet = cidrToSubnetInfo(params.managementSubnet);
  const replacements: Record<string, string> = {
    '{{hostname}}': params.hostname.trim() || 'NETFORGE-NODE-01',
    '{{managementVlan}}': params.managementVlan.trim() || '99',
    '{{managementSubnet}}': params.managementSubnet.trim() || '10.99.0.0/24',
    '{{networkIp}}': subnet.networkIp,
    '{{mgmtHostIp}}': subnet.mgmtHostIp,
    '{{cidrPrefix}}': String(subnet.prefix),
    '{{subnetMask}}': subnet.mask,
    '{{wildcardMask}}': subnet.wildcard,
    '{{gatewayIp}}': params.gatewayIp.trim() || '10.99.0.1',
    '{{ntpServer}}': params.ntpServer.trim() || '10.99.0.10',
    '{{dnsPrimary}}': params.dnsPrimary.trim() || '10.99.0.53',
    '{{ssidName}}': params.ssidName.trim() || 'CORP-SECURE-6E',
    '{{authMode}}': params.authMode,
    '{{trunkPorts}}': params.trunkPorts.trim() || 'uplink-1',
    '{{poePorts}}': params.poePorts.trim() || 'access-1-24',
    '{{routingProtocol}}': params.routingProtocol,
    '{{stpPriority}}': params.stpPriority,
  };

  let rendered = template;
  for (const [token, value] of Object.entries(replacements)) {
    rendered = rendered.split(token).join(value);
  }
  return rendered;
}

export function validateConfigParameters(
  params: ConfigParameters,
): ConfigValidationIssue[] {
  const issues: ConfigValidationIssue[] = [];

  if (!HOSTNAME_REGEX.test(params.hostname.trim())) {
    issues.push({
      severity: 'error',
      field: 'hostname',
      message: 'Hostname must be 2–63 alphanumeric/hyphen characters without spaces.',
    });
  }

  const vlanNum = Number.parseInt(params.managementVlan.trim(), 10);
  if (Number.isNaN(vlanNum) || vlanNum < 1 || vlanNum > 4094) {
    issues.push({
      severity: 'error',
      field: 'managementVlan',
      message: 'Management VLAN ID must be an integer between 1 and 4094.',
    });
  } else if (vlanNum === 1) {
    issues.push({
      severity: 'warning',
      field: 'managementVlan',
      message: 'Avoid VLAN 1 for management traffic; assign a dedicated tagged OOB/Mgmt VLAN (e.g., 99 or 999).',
    });
  }

  if (!CIDR_REGEX.test(params.managementSubnet.trim())) {
    issues.push({
      severity: 'error',
      field: 'managementSubnet',
      message: 'Management subnet must be valid IPv4 CIDR notation (e.g., 10.99.0.0/24).',
    });
  }

  if (!IPV4_REGEX.test(params.gatewayIp.trim())) {
    issues.push({
      severity: 'error',
      field: 'gatewayIp',
      message: 'Gateway IP must be a valid IPv4 address.',
    });
  }

  if (
    !IPV4_REGEX.test(params.ntpServer.trim()) &&
    !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(params.ntpServer.trim())
  ) {
    issues.push({
      severity: 'error',
      field: 'ntpServer',
      message: 'NTP server must be a valid IPv4 address or FQDN (e.g., pool.ntp.org).',
    });
  }

  if (!IPV4_REGEX.test(params.dnsPrimary.trim())) {
    issues.push({
      severity: 'error',
      field: 'dnsPrimary',
      message: 'Primary DNS must be a valid IPv4 address.',
    });
  }

  if (params.ssidName.trim().length < 2 || params.ssidName.trim().length > 32) {
    issues.push({
      severity: 'error',
      field: 'ssidName',
      message: 'SSID name must be between 2 and 32 characters (IEEE 802.11 limit).',
    });
  }

  if (params.authMode === 'WPA2/WPA3-Transition') {
    issues.push({
      severity: 'warning',
      field: 'authMode',
      message: 'WPA2/WPA3-Transition is not permitted on 6 GHz radios; use WPA3-Enterprise-802.1X or WPA3-SAE for Wi-Fi 6E/7.',
    });
  }

  if (!params.trunkPorts.trim()) {
    issues.push({
      severity: 'error',
      field: 'trunkPorts',
      message: 'Specify at least one uplink/trunk port range.',
    });
  }

  if (!params.poePorts.trim()) {
    issues.push({
      severity: 'error',
      field: 'poePorts',
      message: 'Specify PoE access port range or N/A for non-PoE hardware.',
    });
  }

  return issues;
}

export function computeLineDiff(
  baselineText: string,
  currentText: string,
): DiffLine[] {
  const baseLines = baselineText.split('\n');
  const currLines = currentText.split('\n');
  const maxLen = Math.max(baseLines.length, currLines.length);
  const diff: DiffLine[] = [];

  let lineCounter = 1;
  for (let i = 0; i < maxLen; i += 1) {
    const baseLine = baseLines[i];
    const currLine = currLines[i];

    if (baseLine === currLine && currLine !== undefined) {
      diff.push({ type: 'unchanged', text: currLine, lineNumber: lineCounter });
      lineCounter += 1;
    } else {
      if (baseLine !== undefined) {
        diff.push({ type: 'removed', text: baseLine, lineNumber: lineCounter });
      }
      if (currLine !== undefined) {
        diff.push({ type: 'added', text: currLine, lineNumber: lineCounter });
        lineCounter += 1;
      }
    }
  }
  return diff;
}

export function buildFullPlaybookCli(
  playbook: ConfigPlaybook,
  params: ConfigParameters,
): string {
  return playbook.phases
    .map((phase, index) => {
      const renderedCli = injectConfigParameters(phase.cliTemplate, params);
      return [
        `! ====================================================================`,
        `! Phase ${index + 1}: ${phase.title}`,
        `! Objective: ${phase.objective}`,
        `! ====================================================================`,
        renderedCli,
      ].join('\n');
    })
    .join('\n\n');
}

export function buildRunbookText(
  device: DeviceProfile,
  playbook: ConfigPlaybook,
  params: ConfigParameters,
): string {
  const featuresBlock =
    device.features && device.features.length > 0
      ? ['Key Device Features:', ...device.features.map((f, i) => `  ${i + 1}. ${f}`), ''].join('\n')
      : '';

  const header = [
    `NETFORGE CONFIG — DEPLOYMENT RUNBOOK`,
    `Device: ${device.brandName} ${device.model} (${device.sku})`,
    `Category: ${device.category.toUpperCase()} | Tier: ${device.tier} | Form Factor: ${device.formFactor}`,
    `CLI Dialect: ${playbook.cliDialect}`,
    ``,
    featuresBlock,
    `Generated Parameters:`,
    `  Hostname: ${params.hostname}`,
    `  Management VLAN: ${params.managementVlan} (${params.managementSubnet}, GW ${params.gatewayIp})`,
    `  NTP / DNS: ${params.ntpServer} / ${params.dnsPrimary}`,
    `  SSID / Auth: ${params.ssidName} (${params.authMode})`,
    `  Trunk / PoE Ports: ${params.trunkPorts} | ${params.poePorts}`,
    `  Routing / RSTP Priority: ${params.routingProtocol} | ${params.stpPriority}`,
    ``,
  ].join('\n');

  const body = playbook.phases
    .map((phase, idx) => {
      const renderedCli = injectConfigParameters(phase.cliTemplate, params);
      const renderedVerify = phase.verificationCommands
        .map((cmd) => `  $ ${injectConfigParameters(cmd, params)}`)
        .join('\n');
      const checklist = phase.guiChecklist
        .map((step) => `  [ ] ${injectConfigParameters(step, params)}`)
        .join('\n');
      const adminUiBlock =
        Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length > 0
          ? [
              `[Admin Dashboard UI Walkthrough${phase.adminUiPortal ? ` — ${phase.adminUiPortal}` : ''}]`,
              ...phase.adminUiSteps.map(
                (step, uIdx) => `  [ ] UI ${idx + 1}.${uIdx + 1} ${injectConfigParameters(step, params)}`,
              ),
              ``,
            ].join('\n')
          : '';

      return [
        `----------------------------------------------------------------------`,
        `PHASE ${idx + 1}: ${phase.title.toUpperCase()}`,
        `Objective: ${phase.objective}`,
        ``,
        ...(adminUiBlock ? [adminUiBlock] : []),
        `[CLI / Configuration Block]`,
        renderedCli,
        ``,
        `[GUI / Operational Checklist]`,
        checklist,
        ``,
        `[Verification Commands]`,
        renderedVerify,
        ``,
      ].join('\n');
    })
    .join('\n');

  return `${header}\n${body}`;
}

export function buildRunbookJson(
  device: DeviceProfile,
  playbook: ConfigPlaybook,
  params: ConfigParameters,
): string {
  const payload = {
    schema: 'netforge-runbook/v1',
    generatedAt: new Date().toISOString(),
    device: {
      id: device.id,
      brand: device.brandName,
      model: device.model,
      sku: device.sku,
      category: device.category,
      tier: device.tier,
      interfaces: device.interfacesSummary,
      poeStandard: device.poeStandard,
      poeBudgetWatts: device.poeBudgetWatts,
      throughputGbps: device.throughputGbps,
      uplinkSpec: device.uplinkSpec,
      features: device.features ?? [],
    },
    parameters: params,
    cliDialect: playbook.cliDialect,
    phases: playbook.phases.map((phase, idx) => ({
      order: idx + 1,
      phaseKey: phase.phaseKey,
      title: phase.title,
      objective: phase.objective,
      ...(phase.adminUiPortal ? { adminUiPortal: phase.adminUiPortal } : {}),
      ...(Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length > 0
        ? { adminUiSteps: phase.adminUiSteps.map((s) => injectConfigParameters(s, params)) }
        : {}),
      cli: injectConfigParameters(phase.cliTemplate, params),
      guiChecklist: phase.guiChecklist.map((s) => injectConfigParameters(s, params)),
      verificationCommands: phase.verificationCommands.map((c) =>
        injectConfigParameters(c, params),
      ),
    })),
  };
  return JSON.stringify(payload, null, 2);
}
