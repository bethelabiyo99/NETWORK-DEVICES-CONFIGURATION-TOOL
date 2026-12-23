import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cidrToSubnetInfo,
  computeLineDiff,
  DEFAULT_CONFIG_PARAMS,
  injectConfigParameters,
  validateConfigParameters,
  buildRunbookJson,
  buildRunbookText,
} from './configEngine';
import {
  buildVendorBomComparisons,
  calculateInfrastructureSizing,
  DEFAULT_SIZING_INPUTS,
} from './sizingEngine';
import { SEED_BRANDS, SEED_DEVICES, SEED_PLAYBOOKS } from '../data/seedCatalog';
import { isAllowedMediaUrl, isSoleAdminAccount, SOLE_ADMIN_EMAIL } from './security';
import { resolveFirebaseConfig } from './firebaseConfig';

test('cidrToSubnetInfo derives accurate mask and wildcard for /24 and /22', () => {
  const s24 = cidrToSubnetInfo('10.99.0.0/24');
  assert.equal(s24.mask, '255.255.255.0');
  assert.equal(s24.wildcard, '0.0.0.255');
  assert.equal(s24.prefix, 24);

  const s22 = cidrToSubnetInfo('172.16.4.0/22');
  assert.equal(s22.mask, '255.255.252.0');
  assert.equal(s22.wildcard, '0.0.3.255');
});

test('injectConfigParameters replaces all tokens cleanly', () => {
  const template = 'hostname {{hostname}}\nvlan {{managementVlan}}\nip address {{mgmtHostIp}} {{subnetMask}}\nntp {{ntpServer}}';
  const rendered = injectConfigParameters(template, {
    ...DEFAULT_CONFIG_PARAMS,
    hostname: 'SW-HQ-01',
    managementVlan: '150',
    managementSubnet: '10.150.10.0/24',
    ntpServer: '10.150.10.5',
  });
  assert.match(rendered, /hostname SW-HQ-01/);
  assert.match(rendered, /vlan 150/);
  assert.match(rendered, /ip address 10\.150\.10\.10 255\.255\.255\.0/);
  assert.match(rendered, /ntp 10\.150\.10\.5/);
  assert.equal(rendered.includes('{{'), false);
});

test('validateConfigParameters flags invalid VLAN, CIDR, and warns on VLAN 1', () => {
  const cleanIssues = validateConfigParameters(DEFAULT_CONFIG_PARAMS);
  assert.equal(cleanIssues.filter((i) => i.severity === 'error').length, 0);

  const badIssues = validateConfigParameters({
    ...DEFAULT_CONFIG_PARAMS,
    managementVlan: '5000',
    managementSubnet: '999.1.1.0/24',
    gatewayIp: 'not-an-ip',
  });
  assert.ok(badIssues.some((i) => i.field === 'managementVlan' && i.severity === 'error'));
  assert.ok(badIssues.some((i) => i.field === 'managementSubnet' && i.severity === 'error'));
  assert.ok(badIssues.some((i) => i.field === 'gatewayIp' && i.severity === 'error'));

  const vlan1Issues = validateConfigParameters({
    ...DEFAULT_CONFIG_PARAMS,
    managementVlan: '1',
  });
  assert.ok(vlan1Issues.some((i) => i.field === 'managementVlan' && i.severity === 'warning'));
});

test('computeLineDiff accurately detects added and removed lines', () => {
  const diff = computeLineDiff('hostname OLD\nvlan 10', 'hostname NEW\nvlan 10');
  assert.equal(diff.some((d) => d.type === 'removed' && d.text === 'hostname OLD'), true);
  assert.equal(diff.some((d) => d.type === 'added' && d.text === 'hostname NEW'), true);
  assert.equal(diff.some((d) => d.type === 'unchanged' && d.text === 'vlan 10'), true);
});

test('calculateInfrastructureSizing scales AP count, PoE headroom, and warnings deterministically', () => {
  const standard = calculateInfrastructureSizing(DEFAULT_SIZING_INPUTS);
  assert.ok(standard.recommendedAps >= 10);
  assert.ok(standard.totalPoeWattsWithHeadroom > standard.rawPoeWatts);
  assert.equal(
    standard.totalPoeWattsWithHeadroom,
    Math.ceil(standard.rawPoeWatts * 1.25),
  );

  // Concrete/High-RF must require strictly more or equal APs than Light Drywall for same floorplan
  const concrete = calculateInfrastructureSizing({
    ...DEFAULT_SIZING_INPUTS,
    wallDensity: 'Concrete/Brick/High-RF',
  });
  const drywall = calculateInfrastructureSizing({
    ...DEFAULT_SIZING_INPUTS,
    wallDensity: 'Light Drywall',
  });
  assert.ok(concrete.recommendedAps >= drywall.recommendedAps);
  assert.ok(concrete.warnings.some((w) => w.code === 'RF-ATTENUATION'));

  // Metric conversion sq m -> sq ft
  const metric = calculateInfrastructureSizing({
    ...DEFAULT_SIZING_INPUTS,
    areaUnit: 'sqm',
    areaValue: 1000,
  });
  assert.equal(metric.totalAreaSqFt, Math.round(1000 * 10.76391));
});

test('seed catalog covers all 11 vendors, every device has features, and maps to a complete 5-step playbook', () => {
  assert.equal(SEED_BRANDS.length, 11);
  assert.ok(SEED_DEVICES.length >= 25);

  const playbookMap = new Map(SEED_PLAYBOOKS.map((p) => [p.id, p]));
  for (const device of SEED_DEVICES) {
    assert.ok(
      Array.isArray(device.features) && device.features.length >= 5,
      `Device ${device.id} must have at least 5 key features`,
    );
    for (const feat of device.features) {
      assert.ok(feat.trim().length > 5, `Feature text on ${device.id} must be descriptive`);
    }

    const pb = playbookMap.get(device.playbookId);
    assert.ok(pb, `Missing playbook ${device.playbookId} for device ${device.id}`);
    assert.equal(pb.phases.length, 5, `Playbook ${pb.id} must have 5 ordered steps`);

    for (const phase of pb.phases) {
      assert.ok(
        phase.guiChecklist.length >= 3,
        `Playbook ${pb.id} phase ${phase.phaseKey} must include at least 3 step-by-step instructions`,
      );
      assert.ok(
        phase.cliTemplate.trim().length > 10,
        `Playbook ${pb.id} phase ${phase.phaseKey} must include CLI commands`,
      );
      assert.ok(
        phase.verificationCommands.length >= 1,
        `Playbook ${pb.id} phase ${phase.phaseKey} must include verification commands`,
      );
    }

    const txtRunbook = buildRunbookText(device, pb, pb.defaultParams);
    assert.ok(txtRunbook.includes('Key Device Features:'));
    assert.ok(txtRunbook.includes(device.features[0]));

    const jsonRunbook = buildRunbookJson(device, pb, pb.defaultParams);
    assert.ok(jsonRunbook.includes('netforge-runbook/v1'));
    assert.ok(jsonRunbook.includes('"features"'));
  }
});

test('buildVendorBomComparisons generates side-by-side vendor BOMs meeting port and PoE requirements', () => {
  const summary = calculateInfrastructureSizing(DEFAULT_SIZING_INPUTS);
  const boms = buildVendorBomComparisons(
    summary,
    SEED_DEVICES,
    SEED_BRANDS,
    DEFAULT_SIZING_INPUTS.environment,
  );
  assert.ok(boms.length >= 8);
  const fullStacks = boms.filter((b) => b.apItem && b.switchItem && b.routerItem);
  assert.ok(fullStacks.length >= 6);
  for (const stack of fullStacks) {
    assert.ok(stack.totalSwitchPorts >= summary.recommendedSwitchPorts);
    assert.ok(stack.totalPoeCapacityWatts >= summary.totalPoeWattsWithHeadroom);
  }
});

test('every Access Point includes vendor-specific Admin Dashboard UI walkthrough steps across all 5 phases and runbook exports', () => {
  const accessPoints = SEED_DEVICES.filter((d) => d.category === 'access-point');
  assert.equal(accessPoints.length, 10);

  const playbookMap = new Map(SEED_PLAYBOOKS.map((p) => [p.id, p]));
  for (const ap of accessPoints) {
    const pb = playbookMap.get(ap.playbookId);
    assert.ok(pb, `Missing playbook for AP ${ap.id}`);

    for (const phase of pb.phases) {
      assert.ok(
        phase.adminUiPortal && phase.adminUiPortal.trim().length > 5,
        `AP ${ap.id} phase ${phase.phaseKey} must define adminUiPortal`,
      );
      assert.ok(
        Array.isArray(phase.adminUiSteps) && phase.adminUiSteps.length >= 3,
        `AP ${ap.id} phase ${phase.phaseKey} must define at least 3 Admin Dashboard UI steps`,
      );
      for (const uiStep of phase.adminUiSteps) {
        const rendered = injectConfigParameters(uiStep, pb.defaultParams);
        assert.equal(
          rendered.includes('{{'),
          false,
          `Unresolved template token in AP ${ap.id} phase ${phase.phaseKey}: ${rendered}`,
        );
      }
    }

    const txtRunbook = buildRunbookText(ap, pb, pb.defaultParams);
    assert.ok(txtRunbook.includes('[Admin Dashboard UI Walkthrough'));
    assert.ok(txtRunbook.includes('UI 1.1'));

    const jsonRunbook = buildRunbookJson(ap, pb, pb.defaultParams);
    assert.ok(jsonRunbook.includes('"adminUiPortal"'));
    assert.ok(jsonRunbook.includes('"adminUiSteps"'));
  }
});

test('sole-admin check only grants access to verified owner email and rejects all others', () => {
  assert.equal(isSoleAdminAccount(SOLE_ADMIN_EMAIL, true), true);
  assert.equal(isSoleAdminAccount(SOLE_ADMIN_EMAIL.toUpperCase(), true), true);
  // Must require verified email
  assert.equal(isSoleAdminAccount(SOLE_ADMIN_EMAIL, false), false);
  // Must reject any other account even if verified
  assert.equal(isSoleAdminAccount('engineer@example.com', true), false);
  assert.equal(isSoleAdminAccount(`other+${SOLE_ADMIN_EMAIL}`, true), false);
  assert.equal(isSoleAdminAccount(null, true), false);
  assert.equal(isSoleAdminAccount('', true), false);
});

test('isAllowedMediaUrl permits local assets and HTTPS while rejecting unsafe URL schemes', () => {
  assert.equal(isAllowedMediaUrl(''), true);
  assert.equal(isAllowedMediaUrl('/src/assets/images/ap_unit.png'), true);
  assert.equal(isAllowedMediaUrl('https://cdn.example.com/hardware/ap.png'), true);
  assert.equal(isAllowedMediaUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedMediaUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isAllowedMediaUrl('http://insecure.example.com/ap.png'), false);
  assert.equal(isAllowedMediaUrl('//evil.example.com/ap.png'), false);
});

test('resolveFirebaseConfig prioritizes VITE_FIREBASE_* env vars and falls back to local config', () => {
  const fromEnv = resolveFirebaseConfig(
    {
      VITE_FIREBASE_API_KEY: 'test-env-key',
      VITE_FIREBASE_PROJECT_ID: 'env-project',
      VITE_FIREBASE_DATABASE_ID: 'env-db',
    },
    {
      apiKey: 'local-key',
      projectId: 'local-project',
      firestoreDatabaseId: 'local-db',
      authDomain: 'local-project.firebaseapp.com',
    },
  );
  assert.equal(fromEnv.apiKey, 'test-env-key');
  assert.equal(fromEnv.projectId, 'env-project');
  assert.equal(fromEnv.firestoreDatabaseId, 'env-db');
  assert.equal(fromEnv.authDomain, 'local-project.firebaseapp.com');

  // Placeholder values from .env.example should fall back to local config
  const ignoringPlaceholder = resolveFirebaseConfig(
    { VITE_FIREBASE_API_KEY: 'MY_FIREBASE_API_KEY' },
    { apiKey: 'local-key', projectId: 'local-project' },
  );
  assert.equal(ignoringPlaceholder.apiKey, 'local-key');
});
