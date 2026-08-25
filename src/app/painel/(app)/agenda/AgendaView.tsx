"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Phone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard, DsBadge } from "@/components/ds";
import { addDaysISO, todayISO, type AgendaEvent } from "@/lib/agenda";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatBR(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function AgendaView({ events }: { events: AgendaEvent[] }) {
  const today = todayISO();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(today);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, AgendaEvent[]>();
    for (const e of events) {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    }
    return map;
  }, [events]);

  const in7days = addDaysISO(today, 7);
  const visitasHoje = events.filter((e) => e.type === "visita" && e.date === today).length;
  const retornosHoje = events.filter((e) => e.type === "retorno" && e.date === today).length;
  const proximos7dias = events.filter((e) => e.date > today && e.date <= in7days).length;
  const retornosAtrasados = events.filter((e) => e.type === "retorno" && e.date < today).length;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  const selectedEvents = (eventsByDate.get(selectedDay) ?? []).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));

  const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <h1 className="text-3xl font-extrabold text-text-strong">Agenda</h1>
      <p className="mt-1 text-sm text-text-muted">Veja por mês ou em lista. No mês, clique num dia pra ver os agendamentos.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Visitas hoje" value={visitasHoje} icon={<CalendarIcon size={38} />} />
        <StatCard label="Retornos hoje" value={retornosHoje} icon={<Phone size={38} />} />
        <StatCard label="Próximos 7 dias" value={proximos7dias} icon={<CalendarIcon size={38} />} />
        <StatCard
          label="Retornos atrasados"
          value={retornosAtrasados}
          accent={retornosAtrasados > 0 ? "var(--color-primary)" : undefined}
          icon={<Phone size={38} />}
        />
      </div>

      <Tabs defaultValue="mes" className="mt-6">
        <TabsList>
          <TabsTrigger value="mes">Mês</TabsTrigger>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
        </TabsList>

        <TabsContent value="mes" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
            <div className="rounded-lg border border-border-subtle bg-surface-card p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setViewDate(new Date(year, month - 1, 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle"
                  aria-label="Mês anterior"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-display text-lg font-bold text-text-strong">
                  {MONTH_NAMES[month]} {year}
                </span>
                <button
                  onClick={() => setViewDate(new Date(year, month + 1, 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle"
                  aria-label="Próximo mês"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-text-faint">
                {WEEKDAYS.map((w) => (
                  <div key={w}>{w}</div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((date, i) => {
                  if (!date) return <div key={i} />;
                  const iso = toISO(date);
                  const dayEvents = eventsByDate.get(iso) ?? [];
                  const isToday = iso === today;
                  const isSelected = iso === selectedDay;
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDay(iso)}
                      className="flex h-16 flex-col items-start gap-1 rounded-md border p-1 text-left"
                      style={{
                        borderColor: isSelected ? "var(--color-primary)" : "var(--border-subtle)",
                        background: isToday ? "var(--red-50)" : "transparent",
                      }}
                    >
                      <span className="text-xs font-semibold text-text-strong">{date.getDate()}</span>
                      <div className="flex flex-wrap gap-0.5">
                        {dayEvents.slice(0, 3).map((e) => (
                          <span
                            key={e.id}
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: e.type === "visita" ? "var(--stage-lead)" : "var(--stage-visit)" }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-4 text-xs text-text-faint">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: "var(--stage-lead)" }} /> Visita agendada
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: "var(--stage-visit)" }} /> Retornar
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface-card p-4">
              <span className="text-sm font-bold text-text-strong">
                {formatBR(selectedDay)} {selectedDay === today && <DsBadge tone="danger">hoje</DsBadge>}
              </span>
              <div className="mt-3 flex flex-col gap-2">
                {selectedEvents.length === 0 && <p className="text-xs text-text-faint">Nada agendado nesse dia.</p>}
                {selectedEvents.map((e) => (
                  <EventRow key={e.id} event={e} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="agenda" className="mt-4">
          <div className="rounded-lg border border-border-subtle bg-surface-card p-4">
            <div className="flex flex-col divide-y divide-border-subtle">
              {upcoming.length === 0 && <p className="py-4 text-sm text-text-faint">Nenhum agendamento ainda.</p>}
              {upcoming.map((e) => (
                <div key={e.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-20 shrink-0 text-xs font-semibold text-text-muted">
                    {formatBR(e.date)}
                    {e.date < today && <span className="ml-1 text-primary">atrasado</span>}
                  </span>
                  <EventRow event={e} compact />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EventRow({ event, compact = false }: { event: AgendaEvent; compact?: boolean }) {
  return (
    <div className="flex flex-1 items-center gap-2">
      <DsBadge tone={event.type === "visita" ? "info" : "warning"} variant="soft">
        {event.type === "visita" ? "Visita" : "Retornar"}
      </DsBadge>
      <span className={compact ? "text-sm text-text-body" : "text-sm font-medium text-text-strong"}>{event.leadName}</span>
      {event.time && <span className="text-xs text-text-faint">{event.time}</span>}
      {event.phone && <span className="ml-auto text-xs text-text-faint">{event.phone}</span>}
    </div>
  );
}
