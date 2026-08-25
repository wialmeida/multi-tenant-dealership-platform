/**
 * Resolves which tenant (loja) a request belongs to.
 *
 * v1: single tenant provisioned manually ("car-premium"), so every environment
 * without a matching subdomain falls back to NEXT_PUBLIC_DEFAULT_TENANT_SLUG.
 * Once multiple tenants exist, resolve by subdomain/custom domain here instead.
 */
export const DEFAULT_TENANT_SLUG =
  process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG ?? "car-premium";

export function resolveTenantSlugFromHost(host: string | null): string {
  if (!host) return DEFAULT_TENANT_SLUG;

  const hostname = host.split(":")[0];
  const parts = hostname.split(".");

  // e.g. car-premium.wapmotors.app -> "car-premium"; localhost/vercel previews -> default.
  if (parts.length >= 3 && parts[0] !== "www" && parts[0] !== "app") {
    return parts[0];
  }

  return DEFAULT_TENANT_SLUG;
}
