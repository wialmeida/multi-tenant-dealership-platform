export interface TrafficWeeklyEntry {
  id: string;
  tenant_id: string;
  week_start: string;
  week_end: string;
  invested: number;
  created_at: string;
  updated_at: string;
}

export interface WeekRange {
  start: string; // YYYY-MM-DD
  end: string;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function toISO(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Splits a calendar month into 4 roughly-equal week-ish chunks for the weekly
 * breakdown table. Not strict Mon–Sun weeks (a month rarely divides evenly into
 * those) — just four contiguous date ranges covering the whole month. */
export function splitMonthIntoWeeks(year: number, month: number): WeekRange[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const base = Math.floor(daysInMonth / 4);
  const remainder = daysInMonth % 4;

  const ranges: WeekRange[] = [];
  let day = 1;
  for (let i = 0; i < 4; i++) {
    const size = base + (i < remainder ? 1 : 0);
    const start = day;
    const end = Math.min(daysInMonth, day + size - 1);
    ranges.push({ start: toISO(year, month, start), end: toISO(year, month, end) });
    day = end + 1;
  }
  return ranges;
}

export function formatWeekRangeBR(range: WeekRange): string {
  const [, sm, sd] = range.start.split("-");
  const [, em, ed] = range.end.split("-");
  return `${sd}/${sm} - ${ed}/${em}`;
}
