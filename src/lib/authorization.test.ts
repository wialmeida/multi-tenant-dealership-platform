import { afterEach, describe, expect, it } from "vitest";
import { resolveTenantSlugFromHost, DEFAULT_TENANT_SLUG } from "@/lib/tenant";
import { isSuperAdminEmail } from "@/lib/superadmin";

describe("resolveTenantSlugFromHost — subdomain tenant resolution", () => {
  it("falls back to the default tenant for a missing host or a bare apex domain", () => {
    expect(resolveTenantSlugFromHost(null)).toBe(DEFAULT_TENANT_SLUG);
    expect(resolveTenantSlugFromHost("wapmotors.app")).toBe(DEFAULT_TENANT_SLUG);
  });

  it("extracts the slug from a tenant subdomain, ignoring the port", () => {
    expect(resolveTenantSlugFromHost("car-premium.wapmotors.app")).toBe("car-premium");
    expect(resolveTenantSlugFromHost("car-premium.wapmotors.app:3000")).toBe("car-premium");
  });

  it("treats reserved 'www'/'app' subdomains as no tenant, not as a slug", () => {
    expect(resolveTenantSlugFromHost("www.wapmotors.app")).toBe(DEFAULT_TENANT_SLUG);
    expect(resolveTenantSlugFromHost("app.wapmotors.app")).toBe(DEFAULT_TENANT_SLUG);
  });

  it("resolves each tenant's own subdomain independently (no cross-tenant bleed)", () => {
    expect(resolveTenantSlugFromHost("dealer-a.wapmotors.app")).toBe("dealer-a");
    expect(resolveTenantSlugFromHost("dealer-b.wapmotors.app")).toBe("dealer-b");
  });
});

describe("isSuperAdminEmail — platform-level admin allowlist", () => {
  const ORIGINAL_ENV = process.env.SUPERADMIN_EMAILS;

  afterEach(() => {
    process.env.SUPERADMIN_EMAILS = ORIGINAL_ENV;
  });

  it("rejects every email when the allowlist is unset, and null/undefined without throwing", () => {
    process.env.SUPERADMIN_EMAILS = "";
    expect(isSuperAdminEmail("owner@example.com")).toBe(false);
    expect(isSuperAdminEmail(null)).toBe(false);
  });

  it("accepts an allowlisted email case-insensitively", () => {
    process.env.SUPERADMIN_EMAILS = "owner@example.com, ops@example.com";
    expect(isSuperAdminEmail("Owner@Example.com")).toBe(true);
  });

  it("rejects a regular tenant user who is not on the allowlist", () => {
    process.env.SUPERADMIN_EMAILS = "owner@example.com";
    expect(isSuperAdminEmail("vendedor@dealership.example.com")).toBe(false);
  });
});
