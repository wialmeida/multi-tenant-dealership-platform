import Link from "next/link";
import { VehicleCard } from "@/components/ds";
import { formatBRL, type PublicVehicle } from "@/lib/vehicles";

export function SiteVehicleCard({ vehicle }: { vehicle: PublicVehicle }) {
  return (
    <Link href={`/carros/${vehicle.id}`}>
      <VehicleCard
        image={vehicle.photo_urls[0]}
        title={vehicle.title}
        meta={[vehicle.year, vehicle.km != null ? `${vehicle.km.toLocaleString("pt-BR")} km` : null].filter(Boolean).join(" · ")}
        footer={
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-text-strong">{formatBRL(vehicle.table_price)}</span>
            <span className="text-sm font-semibold text-primary">Ver detalhes ›</span>
          </div>
        }
      />
    </Link>
  );
}
