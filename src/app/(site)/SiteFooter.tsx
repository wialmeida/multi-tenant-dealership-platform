import Link from "next/link";
import { Star } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { FacebookIcon } from "@/components/icons/FacebookIcon";
import { LinkedinIcon } from "@/components/icons/LinkedinIcon";
import type { Tenant } from "@/lib/auth";

type IconComponent = (props: { size?: number }) => React.ReactElement;

export function SiteFooter({ tenant }: { tenant: Tenant }) {
  const socials = [
    { url: tenant.instagram_url, label: "Instagram", icon: InstagramIcon },
    { url: tenant.facebook_url, label: "Facebook", icon: FacebookIcon },
    { url: tenant.linkedin_url, label: "LinkedIn", icon: LinkedinIcon },
    { url: tenant.google_reviews_url, label: "Avaliações no Google", icon: Star as IconComponent },
  ].filter((s): s is { url: string; label: string; icon: IconComponent } => Boolean(s.url));

  return (
    <footer style={{ background: "var(--ink)", color: "rgba(255,255,255,.7)" }} className="px-6 py-14 lg:px-10">
      <div className="mx-auto grid max-w-(--container) grid-cols-1 gap-10 md:grid-cols-3">
        <div>
          {tenant.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={tenant.logo_url} alt={tenant.name} className="h-20" />
          ) : (
            <span className="font-display text-lg font-extrabold text-white">{tenant.name}</span>
          )}
          <p className="mt-3 max-w-xs text-sm">Seminovos selecionados, procedência garantida e atendimento de quem entende de carro.</p>
          {socials.length > 0 && (
            <div className="mt-4 flex gap-2">
              {socials.map(({ url, label, icon: Icon }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "rgba(255,255,255,.5)" }}>
            Navegação
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li>
              <Link href="/">Página Inicial</Link>
            </li>
            <li>
              <Link href="/carros">Nossos carros</Link>
            </li>
            <li>
              <Link href="/#diferenciais">Diferenciais</Link>
            </li>
            <li>
              <Link href="/#fundador">O Fundador</Link>
            </li>
            <li>
              <Link href="/#contato">Contato</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "rgba(255,255,255,.5)" }}>
            Contato
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {tenant.whatsapp_number && (
              <li>
                <a href={`https://wa.me/${tenant.whatsapp_number}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
            )}
            {tenant.address && <li>{tenant.address}</li>}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-(--container) border-t border-white/10 pt-6 text-xs text-white/40">
        © {new Date().getFullYear()} {tenant.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
