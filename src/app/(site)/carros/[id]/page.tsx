import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPublicVehicle, getTenantBySlug, listPublicVehicles } from "@/lib/queries/public.server";
import { resolveTenantSlugFromHost } from "@/lib/tenant";
import { CarDetail } from "./CarDetail";

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headerList = await headers();
  const slug = resolveTenantSlugFromHost(headerList.get("host"));
  const tenant = await getTenantBySlug(slug);
  if (!tenant) notFound();

  const vehicle = await getPublicVehicle(tenant.id, id);
  if (!vehicle) notFound();

  const others = (await listPublicVehicles(tenant.id)).filter((v) => v.id !== vehicle.id).slice(0, 4);

  return <CarDetail vehicle={vehicle} others={others} tenant={tenant} />;
}
