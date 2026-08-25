import { describe, expect, it } from "vitest";
import { daysInStock, formatBRL, maskVehicleForRole, type Vehicle } from "@/lib/vehicles";

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: "veh-1",
    tenant_id: "tenant-1",
    title: "Honda Civic Touring 2022",
    brand: "Honda",
    category: "Sedã",
    year: 2022,
    km: 32000,
    doors: 4,
    color: "Prata",
    gear: "Automático",
    fuel: "Flex",
    description: null,
    engine: null,
    owners_count: 1,
    table_price: 145000,
    cost: 120000,
    acquired_at: "2026-01-01T00:00:00.000Z",
    options: [],
    premium: false,
    status: "disponivel",
    margin_min_price: 135000,
    photo_urls: [],
    video_url: null,
    sold_price: 140000,
    sold_at: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("maskVehicleForRole — administrador-vs-vendedor masking rule", () => {
  it("returns cost and sold_price untouched for administrador", () => {
    const vehicle = makeVehicle();
    expect(maskVehicleForRole(vehicle, "administrador")).toStrictEqual(vehicle);
  });

  it("strips cost and sold_price from the object seen by a vendedor", () => {
    const result = maskVehicleForRole(makeVehicle(), "vendedor");
    expect("cost" in result).toBe(false);
    expect("sold_price" in result).toBe(false);
  });

  it("keeps every other field intact for a vendedor", () => {
    const vehicle = makeVehicle();
    const result = maskVehicleForRole(vehicle, "vendedor");
    expect(result).toMatchObject({
      id: vehicle.id,
      title: vehicle.title,
      table_price: vehicle.table_price,
      margin_min_price: vehicle.margin_min_price,
    });
  });
});

describe("daysInStock", () => {
  it("returns null when there is no acquisition date, and counts whole days otherwise", () => {
    expect(daysInStock(null)).toBeNull();
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    expect(daysInStock(tenDaysAgo)).toBe(10);
  });
});

describe("formatBRL", () => {
  it("renders an em dash for missing values and BRL currency for a real one", () => {
    expect(formatBRL(null)).toBe("—");
    expect(formatBRL(undefined)).toBe("—");
    const formatted = formatBRL(145000);
    expect(formatted).toContain("145.000");
    expect(formatted).toMatch(/R\$/);
  });
});
