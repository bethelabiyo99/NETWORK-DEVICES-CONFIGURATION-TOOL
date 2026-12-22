# NetForge Config — Security Specification & Threat Model

## 1. Data Invariants
1. **Default Deny**: Any unmatched Firestore path is denied for both read and write.
2. **Public Catalog Integrity**: `brands`, `devices`, and `configPlaybooks` are readable by anyone only when `published == true` (or by an admin for unpublished drafts). Only verified admins may create, update, or delete catalog documents.
3. **Topology Ownership**: Every `topologies/{topologyId}` document MUST have `ownerId == request.auth.uid` on create, `ownerId` is immutable on update, and `list`/`get`/`delete` strictly enforce `resource.data.ownerId == request.auth.uid || isAdmin()`.
4. **PII Isolation & Role Hardening**: `users/{userId}` contains PII (`email`) and is readable ONLY by `isOwner(userId) || isAdmin()` with `allow list: if false;` (admins read individual profiles only when needed). Standard users can only create their own profile with `role == 'engineer'` and are forbidden from modifying `role` on update.
5. **Temporal Integrity**: All `createdAt` (on create) and `updatedAt` (on update) fields MUST match `request.time`.
6. **Size & Schema Discipline**: Every string field has an explicit `.size()` bound, every array has a `.size() <= MAX` bound plus index-0 type check, every document ID passes `isValidId()`, and every create/update strictly enforces `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)`.
7. **Verified Admin Gate**: Bootstrapped admin check verifies BOTH `request.auth.token.email == 'bethelabiyo@gmail.com'` AND `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Topology Create**: Valid topology payload + ghost key `{ "isAdminApproved": true }`.
2. **Identity Spoofing on Topology Create**: Authenticated user `uidA` creates a topology with `ownerId: "uidB"`.
3. **Owner Reassignment on Topology Update**: Authenticated owner attempts to change `ownerId` or `createdAt` on update.
4. **Privilege Escalation on User Profile Create**: Non-admin user creates `/users/uidA` with `role: "admin"`.
5. **Privilege Escalation on User Profile Update**: Non-admin user updates `/users/uidA` changing `role` from `"engineer"` to `"admin"`.
6. **PII Blanket Read / Cross-User Profile Read**: Authenticated `uidA` attempts `get(/users/uidB)` or `list(/users)`.
7. **Unverified Admin Email Spoof**: Caller with `email: "bethelabiyo@gmail.com"` and `email_verified: false` attempts to write to `/devices/cisco-c9300`.
8. **Non-Admin Catalog Tampering**: Standard verified engineer attempts to create or update `/brands/cisco` or `/configPlaybooks/pb-1`.
9. **ID Poisoning Attack**: Caller attempts to create `/topologies/../../etc/passwd` or a 200-character document ID.
10. **Denial-of-Wallet Oversized Payload**: Caller writes a topology with a 5,000-character `notes` field or 50-element `recommendedDeviceIds` array.
11. **Value Poisoning on Whitelisted Update Key**: Owner updates `name` on a topology with a boolean `true` or empty string `""`.
12. **Client Timestamp Forgery**: Caller creates a topology with a backdated client timestamp instead of `serverTimestamp()` (`request.time`).
