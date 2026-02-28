/**
 * User configuration stored in localStorage.
 * On first run, users are prompted to enter their details.
 */

export interface UserConfig {
  userName: string;
  partnerName: string;
  totalGoal: number;
  endDate: string; // YYYY-MM-DD
  currency: string; // e.g. BDT, USD
  currencySymbol: string;
}

const CONFIG_KEY = "app-config";

const DEFAULT_CONFIG: UserConfig = {
  userName: "You",
  partnerName: "Your Partner",
  totalGoal: 300000,
  endDate: "2026-09-26",
  currency: "BDT",
  currencySymbol: "৳",
};

export function loadConfig(): UserConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const stored = localStorage.getItem(CONFIG_KEY);
    if (stored) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error("Failed to load config", e);
  }
  return DEFAULT_CONFIG;
}

export function saveConfig(config: Partial<UserConfig>) {
  if (typeof window === "undefined") return;
  try {
    const current = loadConfig();
    const updated = { ...current, ...config };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save config", e);
  }
}

export function isConfigured(): boolean {
  if (typeof window === "undefined") return false;
  const config = loadConfig();
  // consider configured if userName is not the default
  return config.userName !== DEFAULT_CONFIG.userName;
}
