import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTenantBySlug, listPublicVehicles } from "@/lib/queries/public.server";
import { resolveTenantSlugFromHost } from "@/lib/tenant";
import { CarrosListing } from "./CarrosListing";

export default async function CarrosPage() {
  const headerList = await headers();
  const slug = resolveTenantSlugFromHost(headerList.get("host"));
  const tenant = await getTenantBySlug(slug);
  if (!tenant) notFound();

  const vehicles = await listPublicVehicles(tenant.id);

  return <CarrosListing vehicles={vehicles} />;
}
