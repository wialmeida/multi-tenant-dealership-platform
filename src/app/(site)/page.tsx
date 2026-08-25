import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Search, Headset, MapPin, Clock, Star, Car, FileCheck, MessageCircle, ArrowLeftRight, CreditCard, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { FacebookIcon } from "@/components/icons/FacebookIcon";
import { LinkedinIcon } from "@/components/icons/LinkedinIcon";
import { getTenantBySlug, listPublicVehicles } from "@/lib/queries/public.server";
import { resolveTenantSlugFromHost } from "@/lib/tenant";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SiteVehicleCard } from "./SiteVehicleCard";
import { ShowroomGallery } from "./ShowroomGallery";

const TRUST_CHIPS = [
  { icon: FileCheck, label: "Documentação completa" },
  { icon: Car, label: "Test drive sem compromisso" },
  { icon: MessageCircle, label: "Atendimento de quem entende" },
  { icon: ShieldCheck, label: "Procedência verificada" },
  { icon: ArrowLeftRight, label: "Seu usado na troca" },
  { icon: CreditCard, label: "Financiamento aprovado" },
];

const DIFERENCIAIS = [
  {
    icon: Search,
    tone: "var(--ink)",
    title: "Curadoria de verdade",
    desc: "Não enchemos o pátio por encher. Selecionamos carros que nós mesmos compraríamos.",
  },
  {
    icon: ShieldCheck,
    tone: "var(--color-primary)",
    title: "Transparência total",
    desc: "Você sabe exatamente o que está levando: histórico, estado e documentação sem letra miúda.",
  },
  {
    icon: Headset,
    tone: "var(--color-success)",
    title: "Pós-venda que existe",
    desc: "Nosso relacionamento não acaba na venda. A gente continua por perto.",
  },
];

export default async function HomePage() {
  const headerList = await headers();
  const slug = resolveTenantSlugFromHost(headerList.get("host"));
  const tenant = await getTenantBySlug(slug);
  if (!tenant) notFound();

  const vehicles = await listPublicVehicles(tenant.id);
  const highlights = vehicles.slice(0, 8);

  return (
    <>
      <section
        className="relative flex min-h-dvh flex-col justify-end overflow-hidden px-6 pb-16 pt-24 lg:px-10"
        style={{
          marginTop: "-5rem",
          ...(tenant.hero_image_url
            ? { background: "var(--ink)" }
            : { background: "linear-gradient(160deg, #1a1a1e, var(--ink) 60%)" }),
        }}
      >
        {tenant.hero_image_url && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tenant.hero_image_url}
              alt=""
              className="animate-slow-zoom pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: "linear-gradient(to top, rgba(6,6,8,.65) 0%, rgba(6,6,8,.15) 45%, rgba(6,6,8,.35) 100%)" }}
            />
          </>
        )}

        <div className="relative mx-auto w-full max-w-(--container)">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="h-0.5 w-6 shrink-0" style={{ background: "var(--color-primary)" }} />
            <span
              className="text-xs font-bold uppercase tracking-[0.14em] text-white/70"
              style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}
            >
              {tenant.name} · seminovos premium
            </span>
          </div>
          <h1
            className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-tight lg:text-6xl"
            style={{ color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,.75), 0 4px 20px rgba(0,0,0,.55)" }}
          >
            Seu próximo carro, com a <span className="text-primary">procedência</span> que você merece.
          </h1>
          <p className="mt-4 max-w-lg text-white/85" style={{ textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>
            Seminovos selecionados, com avaliação justa do seu usado e financiamento aprovado nos principais bancos.
            Tudo só lugar, sem jeito certo.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href="/carros"
              className={cn(buttonVariants({ size: "lg" }), "h-14 gap-2.5 rounded-full px-9 text-lg font-bold")}
            >
              <Car size={26} />
              Ver veículos
            </Link>
            {tenant.whatsapp_number && (
              <a
                href={`https://wa.me/${tenant.whatsapp_number}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "h-14 gap-2.5 rounded-full px-9 text-lg font-bold")}
                style={{ background: "var(--whatsapp)", color: "#fff", borderColor: "transparent" }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
                </svg>
                WhatsApp
              </a>
            )}
          </div>
        </div>

        <span
          className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-180 text-[11px] font-bold uppercase tracking-[0.25em] text-white/50 lg:block"
          style={{ writingMode: "vertical-rl", textShadow: "0 1px 6px rgba(0,0,0,.6)" }}
        >
          Role para descobrir
        </span>
      </section>

      <section className="relative w-full overflow-hidden border-b border-white/10 py-6" style={{ background: "#0e0e10" }}>
        <div className="animate-marquee flex w-max items-center gap-x-14 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          {[...TRUST_CHIPS, ...TRUST_CHIPS].map(({ icon: Icon, label }, i) => (
            <div key={i} className="flex items-center gap-3 whitespace-nowrap">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                style={{ background: "rgba(224,30,43,.15)" }}
              >
                <Icon size={16} className="text-primary" />
              </span>
              <span className="text-lg font-bold text-white">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-(--container) px-6 py-16 lg:px-10">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="h-0.5 w-6 shrink-0" style={{ background: "var(--color-primary)" }} />
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-text-faint">Estoque atual</span>
        </div>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-text-strong">Destaques do estoque</h2>

        {highlights.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((v) => (
                <SiteVehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <Link href="/carros" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-7 text-base font-bold")}>
                Ver todos os carros ({vehicles.length} veículo{vehicles.length === 1 ? "" : "s"})
              </Link>
            </div>
          </>
        ) : (
          <p className="mt-6 text-text-muted">Estoque em atualização — volte em breve.</p>
        )}
      </section>

      <section id="diferenciais" className="bg-white px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-(--container)">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="h-0.5 w-6 shrink-0" style={{ background: "var(--color-primary)" }} />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-text-faint">Por que a {tenant.name}</span>
          </div>
          <h2 className="mt-2 max-w-xl font-display text-3xl font-extrabold text-text-strong">
            Comprar carro não precisa ser uma aposta.
          </h2>
          <p className="mt-2 max-w-xl text-text-muted">
            A gente vende carro do jeito que gostaria de comprar: transparente, sem letra miúda e olhando no olho.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {DIFERENCIAIS.map(({ icon: Icon, tone, title, desc }) => (
              <div key={title} className="rounded-xl border border-border-subtle bg-surface-card p-6">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-white"
                  style={{ background: tone }}
                >
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 font-semibold text-text-strong">{title}</h3>
                <p className="mt-1.5 text-sm text-text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {tenant.founder_name && (
        <section
          id="fundador"
          className="flex min-h-dvh flex-col justify-center px-6 py-20 lg:px-10"
          style={{ background: "var(--ink)" }}
        >
          <div className="mx-auto grid max-w-(--container) grid-cols-1 items-center gap-14 md:grid-cols-[440px_1fr]">
            <div className="relative w-full">
              <div className="h-140 w-full overflow-hidden rounded-2xl bg-white/10 md:w-110">
                {tenant.founder_photo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tenant.founder_photo_url} alt={tenant.founder_name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="animate-bubble-float absolute left-4 top-4 max-w-56 rounded-2xl rounded-br-none bg-white px-4 py-3 shadow-lg md:-top-8 md:-left-10 md:max-w-64 md:px-5 md:py-4">
                <p className="text-base font-bold leading-snug text-text-strong">
                  No meio da correria... quem controla <span className="text-primary">vende mais</span>.
                </p>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span aria-hidden className="h-0.5 w-6 shrink-0" style={{ background: "var(--color-primary)" }} />
                <span className="text-sm font-bold uppercase tracking-[0.14em] text-white/70">O fundador</span>
              </div>
              <h2 className="mt-3 font-display text-5xl font-extrabold" style={{ color: "#fff" }}>
                {tenant.founder_name}
              </h2>
              {tenant.founder_quote && (
                <blockquote
                  className="mt-6 max-w-2xl border-l-2 pl-5 text-2xl leading-snug text-white/80"
                  style={{ borderColor: "var(--color-primary)" }}
                >
                  {tenant.founder_quote}
                </blockquote>
              )}
              <div className="mt-7 flex items-center gap-4">
                {tenant.founder_photo_url && (
                  <div className="h-14 w-14 overflow-hidden rounded-full bg-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={tenant.founder_photo_url} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                <div>
                  <p className="text-base font-semibold text-white">{tenant.founder_name}</p>
                  <p className="text-sm text-white/50">Fundador da {tenant.name}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <ShowroomGallery facadeImage={tenant.hero_image_url ?? ""} photos={tenant.gallery_photo_urls} />

      <section
        id="contato"
        className="flex min-h-dvh flex-col justify-center px-6 py-20 lg:px-10"
        style={{ background: "#0e0e10" }}
      >
        <div
          className="mx-auto grid max-w-(--container) grid-cols-1 overflow-hidden rounded-[20px] shadow-2xl md:grid-cols-2"
          style={{ background: "#1a1a1d" }}
        >
          <div className="p-8 sm:p-10 lg:p-14">
            <div className="flex items-center gap-2.5">
              <span aria-hidden className="h-0.5 w-6 shrink-0" style={{ background: "var(--color-primary)" }} />
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/50">Vamos conversar</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold" style={{ color: "#fff" }}>
              Vamos achar o <span className="text-primary">seu carro</span>?
            </h2>
            <p className="mt-3 max-w-md text-white/70">
              Chama no WhatsApp e fala com o time. A gente mostra o estoque atualizado, avalia seu usado e tira todas
              as suas dúvidas na hora.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {tenant.whatsapp_number && (
                <a
                  href={`https://wa.me/${tenant.whatsapp_number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full px-6.5 py-3.75 text-[15px] font-semibold text-white"
                  style={{ background: "var(--whatsapp)" }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
                  </svg>
                  Falar no WhatsApp
                </a>
              )}
              {tenant.instagram_url && (
                <a
                  href={tenant.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/15 px-6.5 py-3.75 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <InstagramIcon size={16} />
                  Instagram
                </a>
              )}
            </div>
            <div className="mt-8 flex flex-col gap-4">
              {tenant.address && (
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/40">Endereço</p>
                    <p className="text-base font-semibold text-white/90">{tenant.address}</p>
                  </div>
                </div>
              )}
              {tenant.whatsapp_number && (
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary">
                    <Phone size={16} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/40">Telefone / WhatsApp</p>
                    <p className="text-base font-semibold text-white/90">{formatPhone(tenant.whatsapp_number)}</p>
                  </div>
                </div>
              )}
              {(tenant.hours_weekdays || tenant.hours_saturday) && (
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary">
                    <Clock size={16} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/40">Horário</p>
                    {tenant.hours_weekdays && <p className="text-base font-semibold text-white/90">{tenant.hours_weekdays}</p>}
                    {tenant.hours_saturday && <p className="text-base font-semibold text-white/90">{tenant.hours_saturday}</p>}
                  </div>
                </div>
              )}
            </div>

            {(tenant.facebook_url || tenant.linkedin_url || tenant.google_reviews_url) && (
              <div className="mt-6 flex gap-2">
                {tenant.facebook_url && <SocialIcon href={tenant.facebook_url} label="Facebook"><FacebookIcon size={16} /></SocialIcon>}
                {tenant.linkedin_url && <SocialIcon href={tenant.linkedin_url} label="LinkedIn"><LinkedinIcon size={16} /></SocialIcon>}
                {tenant.google_reviews_url && <SocialIcon href={tenant.google_reviews_url} label="Avaliações no Google"><Star size={16} /></SocialIcon>}
              </div>
            )}
          </div>

          {tenant.address && (
            <div className="h-96 w-full md:h-auto">
              <iframe
                title="Mapa"
                width="100%"
                height="100%"
                loading="lazy"
                style={{ border: 0, display: "block" }}
                src={`https://www.google.com/maps?q=${encodeURIComponent(tenant.address)}&output=embed`}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** "5511999990000" -> "(11) 99999-0000". Strips a leading country code (55) if present. */
function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return value;
}

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
    >
      {children}
    </a>
  );
}
