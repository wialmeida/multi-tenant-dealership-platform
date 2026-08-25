import { resolveTenantFromRequest } from "@/lib/apiAuth";
import { apiJson, apiOptions, unauthorized } from "@/lib/apiResponse";
import { listPublicVehicles } from "@/lib/queries/public.server";

export async function GET(request: Request) {
  const tenant = await resolveTenantFromRequest(request);
  if (!tenant) return unauthorized();

  const vehicles = await listPublicVehicles(tenant.id);
  return apiJson({ vehicles });
}

export async function OPTIONS() {
  return apiOptions();
}
