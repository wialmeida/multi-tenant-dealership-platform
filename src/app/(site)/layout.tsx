import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTenantBySlug, listPublicVehicles } from "@/lib/queries/public.server";
import { resolveTenantSlugFromHost } from "@/lib/tenant";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const slug = resolveTenantSlugFromHost(headerList.get("host"));
  const tenant = await getTenantBySlug(slug);
  if (!tenant) notFound();

  const vehicles = await listPublicVehicles(tenant.id);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader tenant={tenant} vehicles={vehicles} />
      <main className="flex-1">{children}</main>
      <SiteFooter tenant={tenant} />
      {tenant.whatsapp_number && (
        <a
          href={`https://wa.me/${tenant.whatsapp_number}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg"
          style={{ background: "var(--whatsapp)", boxShadow: "0 8px 24px rgba(37,211,102,.4)" }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
          </svg>
        </a>
      )}
    </div>
  );
}
