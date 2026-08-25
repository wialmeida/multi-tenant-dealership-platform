import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock every Supabase-touching boundary so these tests never hit a real database —
// only the route handlers' own auth/validation/tenant-scoping logic is under test.
vi.mock("@/lib/apiAuth", () => ({
  resolveTenantFromRequest: vi.fn(),
}));
vi.mock("@/lib/queries/public.server", () => ({
  listPublicVehicles: vi.fn(),
  getPublicVehicle: vi.fn(),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(),
}));

import { resolveTenantFromRequest } from "@/lib/apiAuth";
import { listPublicVehicles, getPublicVehicle } from "@/lib/queries/public.server";
import { createAdminClient } from "@/lib/supabase/admin";
import { GET as getVehicles } from "@/app/api/v1/vehicles/route";
import { GET as getVehicle } from "@/app/api/v1/vehicles/[id]/route";
import { POST as postLead } from "@/app/api/v1/leads/route";
import { generateApiKey } from "@/lib/apiKey";

const TENANT_A = { id: "tenant-a-uuid", name: "Car Premium" };

describe("generateApiKey — the credential these routes authenticate with", () => {
  it("uses the wap_live_ prefix followed by 64 unique hex characters per call", () => {
    expect(generateApiKey()).toMatch(/^wap_live_[0-9a-f]{64}$/);
    const keys = new Set(Array.from({ length: 20 }, () => generateApiKey()));
    expect(keys.size).toBe(20);
  });
});

beforeEach(() => {
  vi.mocked(resolveTenantFromRequest).mockReset();
  vi.mocked(listPublicVehicles).mockReset();
  vi.mocked(getPublicVehicle).mockReset();
  vi.mocked(createAdminClient).mockReset();
});

describe("GET /api/v1/vehicles — auth rejection & tenant isolation", () => {
  it("returns 401 when the API key does not resolve to a tenant", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(null);

    const response = await getVehicles(new Request("http://localhost/api/v1/vehicles"));

    expect(response.status).toBe(401);
    expect(listPublicVehicles).not.toHaveBeenCalled();
  });

  it("only ever queries vehicles scoped to the resolved tenant's id", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);
    vi.mocked(listPublicVehicles).mockResolvedValue([]);

    const response = await getVehicles(
      new Request("http://localhost/api/v1/vehicles", {
        headers: { Authorization: "Bearer wap_live_valid" },
      }),
    );

    expect(response.status).toBe(200);
    expect(listPublicVehicles).toHaveBeenCalledWith(TENANT_A.id);
    expect(listPublicVehicles).toHaveBeenCalledTimes(1);
  });
});

describe("GET /api/v1/vehicles/:id — error handling", () => {
  it("returns 404 when the vehicle does not exist for this tenant", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);
    vi.mocked(getPublicVehicle).mockResolvedValue(null);

    const response = await getVehicle(new Request("http://localhost/api/v1/vehicles/missing"), {
      params: Promise.resolve({ id: "missing" }),
    });

    expect(response.status).toBe(404);
  });

  it("returns the vehicle on the happy path, scoped to the resolved tenant", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);
    vi.mocked(getPublicVehicle).mockResolvedValue({
      id: "veh-1",
      tenant_id: TENANT_A.id,
    } as never);

    const response = await getVehicle(new Request("http://localhost/api/v1/vehicles/veh-1"), {
      params: Promise.resolve({ id: "veh-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(getPublicVehicle).toHaveBeenCalledWith(TENANT_A.id, "veh-1");
    expect(body.vehicle.id).toBe("veh-1");
  });
});

describe("POST /api/v1/leads — auth, validation, and tenant-scoped insert", () => {
  function mockAdminInsert(result: { data: unknown; error: unknown }) {
    const single = vi.fn().mockResolvedValue(result);
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });
    const from = vi.fn().mockReturnValue({ insert });
    vi.mocked(createAdminClient).mockReturnValue({ from } as never);
    return { from, insert };
  }

  it("returns 401 without ever touching the database when the API key is invalid", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(null);

    const response = await postLead(
      new Request("http://localhost/api/v1/leads", { method: "POST", body: JSON.stringify({ name: "Maria" }) }),
    );

    expect(response.status).toBe(401);
    expect(createAdminClient).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed JSON or a missing required 'name' field", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);

    const malformed = await postLead(
      new Request("http://localhost/api/v1/leads", { method: "POST", body: "{not-json" }),
    );
    expect(malformed.status).toBe(400);

    const missingName = await postLead(
      new Request("http://localhost/api/v1/leads", { method: "POST", body: JSON.stringify({ phone: "51999990000" }) }),
    );
    expect(missingName.status).toBe(400);
  });

  it("inserts the lead under the API-key-resolved tenant, ignoring any tenant_id in the payload", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);
    const { insert } = mockAdminInsert({ data: { id: "lead-new" }, error: null });

    const response = await postLead(
      new Request("http://localhost/api/v1/leads", {
        method: "POST",
        body: JSON.stringify({ name: "Maria Silva", tenant_id: "attacker-controlled-tenant" }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.id).toBe("lead-new");
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ tenant_id: TENANT_A.id, name: "Maria Silva" }));
  });

  it("propagates a database error as a 500 instead of a silent success", async () => {
    vi.mocked(resolveTenantFromRequest).mockResolvedValue(TENANT_A);
    mockAdminInsert({ data: null, error: { message: "insert failed" } });

    const response = await postLead(
      new Request("http://localhost/api/v1/leads", { method: "POST", body: JSON.stringify({ name: "Maria Silva" }) }),
    );

    expect(response.status).toBe(500);
  });
});
