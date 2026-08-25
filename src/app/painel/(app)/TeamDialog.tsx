"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, UserPlus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TeamMember } from "@/lib/team";
import type { TenantRole } from "@/lib/auth";
import { getTeamMembers, inviteTeamMember, removeTeamMember, updateTeamMemberRole } from "./actions";

export function TeamDialog({
  open,
  onOpenChange,
  currentUserId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId: string;
}) {
  const router = useRouter();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<TenantRole>("vendedor");

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      const result = await getTeamMembers();
      if (result.error) setError(result.error);
      setMembers(result.members);
      setLoading(false);
    }

    load();
  }, [open]);

  function refresh() {
    getTeamMembers().then((result) => setMembers(result.members));
    router.refresh();
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await inviteTeamMember(email, password, role);
      if (result.error) {
        setError(result.error);
        return;
      }
      setEmail("");
      setPassword("");
      setRole("vendedor");
      refresh();
    });
  }

  function handleRoleChange(memberId: string, newRole: TenantRole) {
    startTransition(async () => {
      const result = await updateTeamMemberRole(memberId, newRole);
      if (result.error) setError(result.error);
      refresh();
    });
  }

  function handleRemove(memberId: string) {
    startTransition(async () => {
      const result = await removeTeamMember(memberId);
      if (result.error) setError(result.error);
      refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Usuários da equipe</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {loading ? (
            <p className="text-sm text-text-faint">Carregando...</p>
          ) : (
            <div className="flex flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle">
              {members.map((m) => (
                <div key={m.id} className="flex items-center gap-3 px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm text-text-strong">{m.email}</span>
                  <Select
                    value={m.role}
                    onValueChange={(v) => v && handleRoleChange(m.id, v as TenantRole)}
                    disabled={m.user_id === currentUserId || pending}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="administrador">Administrador</SelectItem>
                      <SelectItem value="vendedor">Vendedor</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={m.user_id === currentUserId || pending}
                    onClick={() => handleRemove(m.id)}
                    aria-label="Remover"
                  >
                    <Trash2 size={15} className="text-primary" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleInvite} className="flex flex-col gap-3 rounded-lg border border-border-subtle p-3">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-text-faint">Novo usuário</span>
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input placeholder="Senha temporária" type="text" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="flex items-center gap-3">
              <Select value={role} onValueChange={(v) => v && setRole(v as TenantRole)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="administrador">Administrador</SelectItem>
                  <SelectItem value="vendedor">Vendedor</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" disabled={pending} className="flex-1">
                <UserPlus size={15} /> Criar usuário
              </Button>
            </div>
          </form>

          {error && <p className="text-sm text-primary">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
