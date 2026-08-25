"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import type { Tenant } from "@/lib/auth";
import type { PublicVehicle } from "@/lib/vehicles";
import { SearchOverlay } from "./SearchOverlay";

const NAV = [
  { href: "/", label: "Página Inicial" },
  { href: "/carros", label: "Nossos carros" },
  { href: "/#diferenciais", label: "Diferenciais" },
  { href: "/#fundador", label: "O Fundador" },
  { href: "/#contato", label: "Contato" },
] as const;

export function SiteHeader({ tenant, vehicles }: { tenant: Tenant; vehicles: PublicVehicle[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent only over the home hero's dark photo; every other page (light
  // background right at the top) keeps the solid header so nav text stays legible.
  // Once the mobile menu is open we also force the solid background so the
  // dropdown never sits on top of a transparent/see-through bar.
  const transparent = pathname === "/" && !scrolled && !menuOpen;

  return (
    <header
      className="sticky top-0 z-40 flex h-20 items-center px-6 transition-[background,backdrop-filter] duration-300 lg:px-10"
      style={
        transparent
          ? { background: "transparent" }
          : { background: "rgba(10,10,12,.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,.08)" }
      }
    >
      <div className="mx-auto flex w-full max-w-(--container) items-center justify-between gap-6 lg:justify-center lg:gap-24">
        <Link href="/" className="flex items-center gap-2">
          {tenant.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={tenant.logo_url} alt={tenant.name} className="h-14" />
          ) : (
            <span className="font-display text-3xl font-extrabold text-white">{tenant.name}</span>
          )}
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-base font-medium text-white/75 transition-colors hover:text-white"
              style={item.href === pathname ? { color: "#fff", fontWeight: 600 } : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 lg:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar veículos"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/30 hover:text-white"
          >
            <Search size={20} />
          </button>

          {tenant.whatsapp_number && (
            <a
              href={`https://wa.me/${tenant.whatsapp_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full px-5 py-2.5 text-base font-semibold text-white sm:inline-flex"
              style={{ background: "var(--whatsapp)" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
              </svg>
              WhatsApp
            </a>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/30 hover:text-white lg:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-t border-white/10 px-6 py-4 lg:hidden"
          style={{ background: "rgba(10,10,12,.97)", backdropFilter: "blur(12px)" }}
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              style={item.href === pathname ? { color: "#fff", fontWeight: 600, background: "rgba(255,255,255,.06)" } : undefined}
            >
              {item.label}
            </Link>
          ))}
          {tenant.whatsapp_number && (
            <a
              href={`https://wa.me/${tenant.whatsapp_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-semibold text-white sm:hidden"
              style={{ background: "var(--whatsapp)" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
              </svg>
              WhatsApp
            </a>
          )}
        </nav>
      )}

      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} vehicles={vehicles} />
    </header>
  );
}
