export const SOLE_ADMIN_EMAIL = 'bethelabiyo@gmail.com';

/**
 * Verifies whether the authenticated user matches the sole authorized administrator account.
 * Both a verified email token and an exact case-insensitive email match are required.
 */
export function isSoleAdminAccount(
  email: string | null | undefined,
  emailVerified: boolean | undefined,
): boolean {
  if (!emailVerified || !email) return false;
  return email.trim().toLowerCase() === SOLE_ADMIN_EMAIL;
}

/**
 * Validates hardware media URLs to prevent untrusted protocols (e.g., javascript:, data:, http:).
 * Allows empty string (falls back to technical SVG schematic), local root-relative paths
 * (excluding protocol-relative "//" URLs), or HTTPS URLs.
 */
export function isAllowedMediaUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.length === 0) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && /^\/[a-zA-Z0-9._/\-]+$/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
