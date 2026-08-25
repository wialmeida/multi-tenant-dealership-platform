import { listAllTenants } from "@/lib/queries/tenants.server";
import { TenantsView } from "./TenantsView";

export default async function SuperAdminPage() {
  const tenants = await listAllTenants();
  return <TenantsView tenants={tenants} />;
}
