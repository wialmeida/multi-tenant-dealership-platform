import { resolveTenantFromRequest } from "@/lib/apiAuth";
import { apiJson, apiOptions, unauthorized } from "@/lib/apiResponse";
import { createAdminClient } from "@/lib/supabase/admin";

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function POST(request: Request) {
  const tenant = await resolveTenantFromRequest(request);
  if (!tenant) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiJson({ error: "Corpo da requisição precisa ser JSON válido." }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const name = asNonEmptyString(payload.name);
  if (!name) {
    return apiJson({ error: "Campo 'name' é obrigatório." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("leads")
    .insert({
      tenant_id: tenant.id,
      name,
      phone: asNonEmptyString(payload.phone),
      vehicle_id: asNonEmptyString(payload.vehicle_id),
      note: asNonEmptyString(payload.note),
      stage: "lead",
    })
    .select("id")
    .single();

  if (error) return apiJson({ error: error.message }, { status: 500 });

  return apiJson({ id: data.id }, { status: 201 });
}

export async function OPTIONS() {
  return apiOptions();
}
