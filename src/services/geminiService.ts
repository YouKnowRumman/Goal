import { Stats, Entry, GOAL_CONFIG } from "../types";
import { loadConfig } from "../utils/config";

// wrapper functions that dynamically import the GenAI library only when running
// inside Node; this prevents the client bundle from pulling in a Node-only package

async function getAI() {
  // using dynamic import keeps the dependency out of browser builds
  const { GoogleGenAI } = await import("@google/genai");
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
}

export const generateMissionBriefing = async (stats: Stats): Promise<string> => {
  if (typeof window !== "undefined") {
    // browser stub
    return "";
  }

  try {
    const config = loadConfig();
    const goalConfig = GOAL_CONFIG();
    const ai = await getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are a high-level advisor for a savings goal mission.
        The person is ${config.userName}. The goal is to save ${stats.totalGoal} for ${config.partnerName ? `their future with ${config.partnerName}` : 'their goals'} by ${goalConfig.END_DATE}.
        
        Current Stats:
        - Total Saved: ${stats.totalSaved}
        - Goal: ${stats.totalGoal}
        - Days Remaining: ${stats.daysRemaining}
        - Performance Status: ${stats.performanceStatus}
        - Gap: ${stats.gap}
        - Current Daily Average: ${stats.currentDailyAverage}
        - Required Daily Average: ${stats.requiredDailyAverage}
        - Streak: ${stats.streak} days
        - Efficiency: ${stats.efficiency}/hr
        
        Task: Provide a short, punchy, and highly motivational mission briefing (max 3 sentences). 
        If behind, be firm but encouraging. If ahead, reinforce the discipline.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Mission data corrupted. Maintain discipline. Your deadline does not move.";
  }
};

export const generateDailyFeedback = async (stats: Stats, entry: Entry): Promise<string> => {
  if (typeof window !== "undefined") {
    return entry.amount > 0 ? "Entry recorded. Keep moving." : "Zero recorded. Tomorrow must be different.";
  }
  try {
    const config = loadConfig();
    const ai = await getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are an accountability partner for ${config.userName}. He/she just logged a daily entry for their savings goal.
        
        Entry Details:
        - Amount Saved: ${entry.amount}
        - Source: ${entry.source}
        - Hours Worked: ${entry.hours}
        
        Overall Mission Context:
        - Status: ${stats.performanceStatus}
        - Gap: ${stats.gap}
        
        Task: Provide a one-sentence reaction to this specific entry. 
        If amount is 0, be a bit tough. If amount is high, celebrate it.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return entry.amount > 0 ? "Entry recorded. Keep moving." : "Zero recorded. Tomorrow must be different.";
  }
};

export const getAIAdvisorAdvice = async (stats: Stats, entries: Entry[]): Promise<string[]> => {
  if (typeof window !== "undefined") {
    return ["Maintain current trajectory.", "Analyze high-value income sources.", "Minimize non-essential expenditures."];
  }
  try {
    const config = loadConfig();
    const ai = await getAI();
    const recentEntries = entries.slice(0, 5).map(e => `${e.date}: ${e.amount} from ${e.source}`).join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are a financial strategist AI. Analyze ${config.userName}'s progress toward their savings goal.
        
        Stats:
        - Total Saved: ${stats.totalSaved}
        - Required Daily: ${stats.requiredDailyAverage}
        - Efficiency: ${stats.efficiency}/hr
        
        Recent Activity:
        ${recentEntries}
        
        Task: Provide 3 specific, actionable "Tactical Recommendations" to optimize their savings or income strategy. 
        Format as a JSON array of strings.
      `,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Maintain current trajectory.", "Analyze high-value income sources.", "Minimize non-essential expenditures."];
  }
};
