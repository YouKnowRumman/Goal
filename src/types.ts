export interface Entry {
  id?: number;
  date: string; // YYYY-MM-DD
  amount: number;
  source: string;
  hours: number;
  notes?: string;
}

export interface Stats {
  totalGoal: number;
  totalSaved: number;
  remainingAmount: number;
  daysTotal: number;
  daysPassed: number;
  daysRemaining: number;
  currentDailyAverage: number;
  requiredDailyAverage: number;
  performanceStatus: 'ahead' | 'on-track' | 'behind';
  projectedFinalSavings: number;
  gap: number;
  streak: number;
  bestStreak: number;
  timeUsedPercent: number;
  moneySavedPercent: number;
  monthlyScore: string;
  efficiency: number; // BDT per hour
}

export const GOAL_CONFIG = () => {
  // dynamically return config from localStorage
  if (typeof window === "undefined") {
    return {
      START_DATE: "2026-02-25",
      END_DATE: "2026-09-26",
      TOTAL_GOAL: 300000,
      USER_NAME: "You",
      PARTNER_NAME: "Your Partner",
    };
  }
  try {
    const { loadConfig } = require("../utils/config");
    const config = loadConfig();
    return {
      START_DATE: "2026-02-25",
      END_DATE: config.endDate,
      TOTAL_GOAL: config.totalGoal,
      USER_NAME: config.userName,
      PARTNER_NAME: config.partnerName,
    };
  } catch (e) {
    return {
      START_DATE: "2026-02-25",
      END_DATE: "2026-09-26",
      TOTAL_GOAL: 300000,
      USER_NAME: "You",
      PARTNER_NAME: "Your Partner",
    };
  }
};
