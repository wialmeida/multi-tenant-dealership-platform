import { describe, expect, it } from "vitest";
import { stageLabel, stageColor, formatDateBR, type Lead } from "@/lib/leads";
import { buildAgendaEvents } from "@/lib/agenda";

function makeLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: "lead-1",
    tenant_id: "tenant-1",
    name: "Maria Silva",
    phone: "51999990000",
    stage: "lead",
    vehicle_id: null,
    note: null,
    conversation_at: null,
    visit_at: null,
    visit_time: null,
    came_at: null,
    follow_up_at: null,
    assigned_to: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("stageLabel / stageColor", () => {
  it("resolves the Portuguese label and color token for a known stage, falling back for an unknown one", () => {
    expect(stageLabel("won")).toBe("Vendeu");
    expect(stageColor("won")).toBe("var(--stage-won)");
    // @ts-expect-error deliberately testing an out-of-enum value from an API payload
    expect(stageLabel("unknown-stage")).toBe("unknown-stage");
  });
});

describe("formatDateBR", () => {
  it("converts an ISO date into day/month order, and is null-safe", () => {
    expect(formatDateBR("2026-06-17")).toBe("17/06");
    expect(formatDateBR(null)).toBeNull();
  });
});

describe("buildAgendaEvents — derives the agenda straight from leads", () => {
  it("returns no events for a lead with neither a visit nor a follow-up", () => {
    expect(buildAgendaEvents([makeLead()])).toHaveLength(0);
  });

  it("creates one event per scheduled date on a lead (visit and/or follow-up)", () => {
    const visitOnly = buildAgendaEvents([makeLead({ visit_at: "2026-06-20", visit_time: "14:00" })]);
    expect(visitOnly).toEqual([
      expect.objectContaining({ type: "visita", date: "2026-06-20", time: "14:00" }),
    ]);

    const both = buildAgendaEvents([
      makeLead({ visit_at: "2026-06-20", follow_up_at: "2026-06-18" }),
    ]);
    expect(both).toHaveLength(2);
  });

  it("sorts events chronologically across multiple leads", () => {
    const events = buildAgendaEvents([
      makeLead({ id: "a", visit_at: "2026-06-25" }),
      makeLead({ id: "b", visit_at: "2026-06-19" }),
    ]);
    expect(events.map((e) => e.date)).toEqual(["2026-06-19", "2026-06-25"]);
  });
});
