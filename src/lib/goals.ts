export interface Goal {
  id: string;
  tenant_id: string;
  year: number;
  month: number;
  target: number;
  created_at: string;
  updated_at: string;
}

function isBusinessDay(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6;
}

function countBusinessDays(start: Date, end: Date): number {
  if (start > end) return 0;
  let count = 0;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cursor <= last) {
    if (isBusinessDay(cursor)) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

export interface GoalPace {
  target: number;
  done: number;
  remaining: number;
  pct: number;
  businessDaysLeft: number;
  businessDaysElapsed: number;
  neededPerDay: number;
  currentPacePerDay: number;
  projectedTotal: number;
  onTrack: boolean;
}

/** All the "ritmo pra bater a meta" math for the current month, given `now`. */
export function computeGoalPace(target: number, done: number, now: Date): GoalPace {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

  const businessDaysLeft = countBusinessDays(now, monthEnd);
  const businessDaysElapsed = countBusinessDays(monthStart, yesterday);
  const totalBusinessDays = countBusinessDays(monthStart, monthEnd);

  const remaining = Math.max(0, target - done);
  const pct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
  const neededPerDay = businessDaysLeft > 0 ? remaining / businessDaysLeft : remaining > 0 ? remaining : 0;
  const currentPacePerDay = businessDaysElapsed > 0 ? done / businessDaysElapsed : 0;
  const projectedTotal = Math.round(currentPacePerDay * totalBusinessDays);

  return {
    target,
    done,
    remaining,
    pct,
    businessDaysLeft,
    businessDaysElapsed,
    neededPerDay,
    currentPacePerDay,
    projectedTotal,
    onTrack: projectedTotal >= target,
  };
}

export const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
