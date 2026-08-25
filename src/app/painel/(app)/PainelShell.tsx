"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Calendar,
  Car,
  CircleHelp,
  Eye,
  FileText,
  LogOut,
  Menu,
  Plus,
  Trophy,
  Users,
  UserCog,
  AlertTriangle,
  PhoneMissed,
} from "lucide-react";
import { Sidebar, Topbar, SearchBar, IconButton, DsAvatar } from "@/components/ds";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TenantRole } from "@/lib/auth";
import { signOut } from "./actions";
import { AccountDialog } from "./AccountDialog";
import { TeamDialog } from "./TeamDialog";
import { HelpDialog } from "./HelpDialog";

const NAV = [
  { href: "/painel", label: "Painel", Icon: BarChart3 },
  { href: "/painel/estoque", label: "Estoque", Icon: Car },
  { href: "/painel/clientes", label: "Clientes", Icon: Users },
  { href: "/painel/agenda", label: "Agenda", Icon: Calendar },
  { href: "/painel/metas", label: "Metas", Icon: Trophy },
  { href: "/painel/relatorios", label: "Relatórios", Icon: FileText },
] as const;

export function PainelShell({
  tenantName,
  logoUrl,
  userEmail,
  userId,
  avatarUrl,
  role,
  estoqueCount,
  semMargemCount = 0,
  overdueCount = 0,
  children,
}: {
  tenantName: string;
  logoUrl: string | null;
  userEmail: string | null;
  userId: string;
  avatarUrl: string | null;
  role: TenantRole;
  estoqueCount?: number;
  semMargemCount?: number;
  overdueCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [accountOpen, setAccountOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = role === "administrador";
  const notificationCount = semMargemCount + overdueCount;

  const items = NAV.map(({ href, label, Icon }) => ({
    label,
    icon: <Icon size={17} />,
    badge: href === "/painel/estoque" ? estoqueCount || undefined : undefined,
    active: href === "/painel" ? pathname === "/painel" : pathname.startsWith(href),
    onClick: () => {
      setSidebarOpen(false);
      router.push(href);
    },
  }));

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--surface-page)" }}>
      {sidebarOpen && (
        <div
          aria-hidden
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar
          logo={
            logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={tenantName} style={{ height: 42 }} />
            ) : (
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 16, color: "var(--text-strong)" }}>
                {tenantName}
              </span>
            )
          }
          action={
            <Button
              className="w-full"
              onClick={() => {
                setSidebarOpen(false);
                router.push("/painel/clientes?novo=1");
              }}
            >
              <Plus size={15} /> Novo cliente
            </Button>
          }
          items={items}
        />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Topbar
          search={
            <div className="flex items-center gap-2">
              <div className="lg:hidden">
                <IconButton label="Abrir menu" onClick={() => setSidebarOpen(true)}>
                  <Menu size={18} />
                </IconButton>
              </div>
              <div className="min-w-0 flex-1">
                <SearchBar placeholder="Buscar veículo..." />
              </div>
            </div>
          }
          actions={
            <>
              <DropdownMenu>
                <DropdownMenuTrigger
                  nativeButton={false}
                  render={
                    <span style={{ position: "relative", display: "inline-flex" }}>
                      <IconButton label="Notificações">
                        <Bell size={18} />
                      </IconButton>
                      {notificationCount > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: 2,
                            right: 2,
                            minWidth: 15,
                            height: 15,
                            borderRadius: "var(--radius-pill)",
                            background: "var(--color-primary)",
                            color: "#fff",
                            fontSize: 9.5,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "0 3px",
                          }}
                        >
                          {notificationCount}
                        </span>
                      )}
                    </span>
                  }
                />
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel>Notificações</DropdownMenuLabel>
                  {notificationCount === 0 && (
                    <div className="px-1.5 py-2 text-sm text-text-faint">Tudo em dia por aqui.</div>
                  )}
                  {semMargemCount > 0 && (
                    <DropdownMenuItem onClick={() => router.push("/painel/estoque")}>
                      <AlertTriangle size={15} className="text-amber-500" />
                      {semMargemCount} carro{semMargemCount === 1 ? "" : "s"} sem margem definida
                    </DropdownMenuItem>
                  )}
                  {overdueCount > 0 && (
                    <DropdownMenuItem onClick={() => router.push("/painel/clientes")}>
                      <PhoneMissed size={15} className="text-primary" />
                      {overdueCount} retorno{overdueCount === 1 ? "" : "s"} atrasado{overdueCount === 1 ? "" : "s"}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <IconButton label="Ajuda" onClick={() => setHelpOpen(true)}>
                <CircleHelp size={18} />
              </IconButton>
              <IconButton label="Ver site" onClick={() => window.open("/", "_blank")}>
                <Eye size={18} />
              </IconButton>
            </>
          }
          userMenu={
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 10, cursor: "pointer" }}>
                    <DsAvatar name={userEmail ?? tenantName} src={avatarUrl ?? undefined} />
                    <div className="hidden sm:block" style={{ lineHeight: 1.2, textAlign: "left" }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-strong)" }}>{userEmail}</div>
                      <div style={{ fontSize: 12, color: "var(--text-faint)" }}>
                        {role === "administrador" ? "Administrador" : "Vendedor"}
                      </div>
                    </div>
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => setAccountOpen(true)}>
                  <UserCog size={15} /> Minha conta
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => setTeamOpen(true)}>
                    <Users size={15} /> Usuários da equipe
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
                  <LogOut size={15} /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />
        <div style={{ flex: 1, overflowY: "auto" }}>{children}</div>
      </div>

      <AccountDialog open={accountOpen} onOpenChange={setAccountOpen} userId={userId} email={userEmail} avatarUrl={avatarUrl} />
      {isAdmin && <TeamDialog open={teamOpen} onOpenChange={setTeamOpen} currentUserId={userId} />}
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}
