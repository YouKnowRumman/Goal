import { Entry, Stats, GOAL_CONFIG } from "../types";
import { differenceInDays, parseISO, startOfDay } from "date-fns";

const STORAGE_KEY = "mission-entries";

export function loadEntries(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Entry[];
  } catch {
    return [];
  }
}

export function saveEntries(entries: Entry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function addOrUpdateEntry(entry: Entry): Entry[] {
  const entries = loadEntries();
  // assign id if missing
  if (entry.id == null) {
    entry.id = Date.now();
  }
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  // keep most recent first by date (descending)
  entries.sort((a, b) => b.date.localeCompare(a.date));
  saveEntries(entries);
  return entries;
}

export function computeStats(entries: Entry[]): Stats {
  const totalSaved = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);

  const config = GOAL_CONFIG();
  const startDate = parseISO(config.START_DATE);
  const endDate = parseISO(config.END_DATE);
  const today = startOfDay(new Date());

  const daysTotal = differenceInDays(endDate, startDate);
  const daysPassed = Math.max(0, differenceInDays(today, startDate));
  const daysRemaining = Math.max(0, differenceInDays(endDate, today));

  const remainingAmount = Math.max(0, config.TOTAL_GOAL - totalSaved);

  const currentDailyAverage = daysPassed > 0 ? totalSaved / daysPassed : 0;
  const requiredDailyAverage = daysRemaining > 0 ? remainingAmount / daysRemaining : 0;

  const idealDaily = config.TOTAL_GOAL / daysTotal;
  const expectedByToday = idealDaily * daysPassed;
  const gap = totalSaved - expectedByToday;

  let performanceStatus: "ahead" | "on-track" | "behind" = "on-track";
  if (gap > 0) performanceStatus = "ahead";
  else if (gap < 0) performanceStatus = "behind";

  const projectedFinalSavings = currentDailyAverage * daysTotal;

  let streak = 0;
  let bestStreak = 0;
  const sortedDesc = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  for (let i = 0; i < sortedDesc.length; i++) {
    if (sortedDesc[i].amount > 0) streak++;
    else break;
  }
  const sortedAsc = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  let cur = 0;
  for (const e of sortedAsc) {
    if (e.amount > 0) {
      cur++;
      bestStreak = Math.max(bestStreak, cur);
    } else {
      cur = 0;
    }
  }

  const timeUsedPercent = (daysPassed / daysTotal) * 100;
  const moneySavedPercent = (totalSaved / config.TOTAL_GOAL) * 100;

  const efficiency = totalHours > 0 ? totalSaved / totalHours : 0;

  const monthlyScore = `${moneySavedPercent.toFixed(1)}%`;

  return {
    totalGoal: config.TOTAL_GOAL,
    totalSaved,
    remainingAmount,
    daysTotal,
    daysPassed,
    daysRemaining,
    currentDailyAverage,
    requiredDailyAverage,
    performanceStatus,
    projectedFinalSavings,
    gap,
    streak,
    bestStreak,
    timeUsedPercent,
    moneySavedPercent,
    efficiency,
    monthlyScore,
  } as Stats;
}
