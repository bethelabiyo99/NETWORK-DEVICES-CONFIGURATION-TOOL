import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules uses rules_version 2 and default-deny global safety net', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  const blueprintCollections = Object.keys(blueprint.firestore);
  assert.ok(blueprintCollections.length >= 6);
  for (const collPath of blueprintCollections) {
    const topCollection = collPath.split('/').filter(Boolean)[0];
    assert.ok(
      rulesContent.includes(`match /${topCollection}/{`),
      `Missing match block in firestore.rules for collection /${topCollection}`,
    );
  }
});

test('firestore.rules enforces verified email on admin gate and writes (Email Spoofing Test)', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /request\.auth\.token\.email == 'bethelabiyo@gmail\.com'/);
});

test('firestore.rules enforces PII isolation on users collection (no blanket list)', () => {
  const usersMatch = rulesContent.match(/match \/users\/\{userId\}[\s\S]*?match \/admins/);
  assert.ok(usersMatch, 'users match block must exist');
  assert.match(usersMatch[0], /allow list:\s*if false;/);
  assert.match(usersMatch[0], /incoming\(\)\.role == existing\(\)\.role/);
});

test('firestore.rules enforces strict keys, temporal integrity, and ownerId immutability on topologies', () => {
  const topoMatch = rulesContent.match(/match \/topologies\/\{topologyId\}[\s\S]*?match \/users/);
  assert.ok(topoMatch, 'topologies match block must exist');
  assert.match(topoMatch[0], /isValidTopology\(incoming\(\)\)/);
  assert.match(topoMatch[0], /incoming\(\)\.ownerId == request\.auth\.uid/);
  assert.match(topoMatch[0], /incoming\(\)\.ownerId == existing\(\)\.ownerId/);
  assert.match(topoMatch[0], /incoming\(\)\.createdAt == request\.time/);
  assert.match(topoMatch[0], /incoming\(\)\.updatedAt == request\.time/);
  assert.match(topoMatch[0], /affectedKeys\(\)\.hasOnly\(/);
});
