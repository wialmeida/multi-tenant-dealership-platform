import type { TenantRole } from "@/lib/auth";

export type VehicleStatus = "disponivel" | "vendido" | "removido";

export interface Vehicle {
  id: string;
  tenant_id: string;
  title: string;
  brand: string | null;
  category: string | null;
  year: number | null;
  km: number | null;
  doors: number | null;
  color: string | null;
  gear: string | null;
  fuel: string | null;
  description: string | null;
  engine: string | null;
  owners_count: number | null;
  table_price: number;
  cost: number | null;
  acquired_at: string | null;
  options: string[];
  premium: boolean;
  status: VehicleStatus;
  margin_min_price: number | null;
  photo_urls: string[];
  video_url: string | null;
  sold_price: number | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Fields a `vendedor` is allowed to see — never cost, sold_price, or raw profit. */
export type VehicleForSeller = Omit<Vehicle, "cost" | "sold_price">;

/** Shape of the `public.public_vehicles` view — the only thing the storefront ever reads. */
export interface PublicVehicle {
  id: string;
  tenant_id: string;
  title: string;
  brand: string | null;
  category: string | null;
  year: number | null;
  km: number | null;
  doors: number | null;
  color: string | null;
  gear: string | null;
  fuel: string | null;
  description: string | null;
  engine: string | null;
  owners_count: number | null;
  table_price: number;
  options: string[];
  premium: boolean;
  photo_urls: string[];
  video_url: string | null;
  created_at: string;
}

export const OPTIONS_CATALOG = [
  "Ar condicionado",
  "Ar digital",
  "Direção elétrica",
  "Direção hidráulica",
  "Vidros elétricos",
  "Travas elétricas",
  "Retrovisores elétricos",
  "Câmera de ré",
  "Sensor de estacionamento",
  "Sensor de chuva",
  "Central multimídia",
  "Bluetooth",
  "GPS / Navegador",
  "Banco de couro",
  "Bancos aquecidos",
  "Teto solar",
  "Teto panorâmico",
  "Rodas de liga leve",
  "Airbag duplo",
  "Airbag lateral",
  "ABS",
  "Controle de tração",
  "Controle de estabilidade",
  "Piloto automático",
  "Freio a disco nas 4 rodas",
  "Volante multifuncional",
  "Keyless Entry / Start",
  "Computador de bordo",
  "Start/Stop automático",
  "Carregador wireless",
  "Apple CarPlay / Android Auto",
  "Kit multimídia original",
  "4x4 / AWD / Tração integral",
  "Blindagem",
  "GNV instalado",
] as const;

export const CATEGORY_OPTIONS = ["SUV", "Sedã", "Hatch", "Picape", "Moto", "Outro"] as const;
export const GEAR_OPTIONS = ["Manual", "Automático", "CVT"] as const;
export const FUEL_OPTIONS = ["Flex", "Gasolina", "Gasolina e álcool", "Diesel", "Elétrico", "Híbrido"] as const;

/** Days a vehicle has been sitting in stock — drives "Giro do estoque" and the
 * "Carros parados há mais tempo" ranking on the Painel (Fase 4). */
export function daysInStock(acquiredAt: string | null): number | null {
  if (!acquiredAt) return null;
  const ms = Date.now() - new Date(acquiredAt).getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

/**
 * Strips administrador-only fields before a vehicle is rendered/serialized to a
 * `vendedor`. Always call this in Server Components/Actions before sending vehicle
 * data to a client component — never rely on the UI alone to hide it.
 */
export function maskVehicleForRole(vehicle: Vehicle, role: TenantRole): Vehicle | VehicleForSeller {
  if (role === "administrador") return vehicle;
  const { cost: _cost, sold_price: _soldPrice, ...safe } = vehicle;
  return safe;
}

export function formatBRL(value: number | null | undefined): string {
  if (value == null) return "—";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}
