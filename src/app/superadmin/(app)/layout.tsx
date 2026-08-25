import { requireSuperAdmin } from "@/lib/superadmin";
import { superAdminSignOut } from "./actions";
import { Button } from "@/components/ui/button";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSuperAdmin();

  return (
    <div style={{ minHeight: "100vh", background: "var(--surface-page)" }}>
      <header
        className="flex h-14 items-center justify-between px-6"
        style={{ background: "var(--ink)", color: "#fff" }}
      >
        <span className="font-display text-sm font-bold">WAP Motors · Administração</span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-white/60">{session.email}</span>
          <form action={superAdminSignOut}>
            <Button type="submit" variant="ghost" size="sm" className="text-white/80 hover:bg-white/10 hover:text-white">
              Sair
            </Button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}
