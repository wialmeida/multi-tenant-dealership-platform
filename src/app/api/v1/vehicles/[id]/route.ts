import { resolveTenantFromRequest } from "@/lib/apiAuth";
import { apiJson, apiOptions, unauthorized } from "@/lib/apiResponse";
import { getPublicVehicle } from "@/lib/queries/public.server";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const tenant = await resolveTenantFromRequest(request);
  if (!tenant) return unauthorized();

  const { id } = await params;
  const vehicle = await getPublicVehicle(tenant.id, id);
  if (!vehicle) return apiJson({ error: "Veículo não encontrado." }, { status: 404 });

  return apiJson({ vehicle });
}

export async function OPTIONS() {
  return apiOptions();
}
