# Savings Tracker

A powerful, offline-first savings goal tracking app built with React + Vite + TypeScript. Track your progress toward any financial target with daily logging, analytics, and AI-powered insights.

## Features

✨ **Fully Offline** – All data stored locally on your device  
📊 **Real-time Analytics** – Charts, trends, and performance metrics  
🤖 **AI Advisor** – Get canned tactical advice based on your progress  
⏰ **Streak Tracking** – Stay accountable with streak management  
📱 **Mobile-Ready** – Installable as a native Android app via Capacitor  
🎯 **Customizable Goals** – Set your own target amount and deadline  
💾 **Zero Backend** – No server, no account, no internet required  

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation

1. **Clone and install:**
   ```bash
   git clone <repository-url>
   cd savings-tracker
   npm install
   ```

2. **Run locally for development:**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:5173` in your browser.

3. **Build for production:**
   ```bash
   npm run build
   ```
   The optimized app is ready in the `dist/` folder.

## First-Run Setup

When you launch the app for the first time, you'll be guided through a simple setup wizard:

1. **Enter your name** – Used in messages and the dashboard
2. **Optional: Partner's name** – Shown in feedback messages (leave blank if saving for yourself)
3. **Set your goal amount** – The total you want to save
4. **Choose your target date** – Your deadline for reaching the goal

All settings are saved locally in your browser. You can restart the app anytime and your configuration will persist.

## Usage

### Adding an Entry
- Go to **Daily Log**
- Enter the amount saved, income source, and hours worked
- Receive instant feedback and encouragement

### Viewing Analytics
- See your **daily savings trend** over 14 days
- Breakdown of **income by source** (pie chart)
- **Time utilization** vs **money saved** comparison
- Real-time **efficiency metrics** (savings per hour)

### Dashboard
- **Mission Progress** bar toward your goal
- **Countdown** to your deadline
- **Performance status** (ahead, on-track, behind)
- **Projection** of where you'll end up at current pace
- AI-generated **motivation briefing**

### AI Advisor
- Get **3 tactical recommendations** tailored to your data
- View **mission feasibility percentage** and risk level
- Receive insights on your most productive income streams

## Building for Android

### Requirements
- Android Studio installed
- Your computer on the same network as the Android device (or deployed backend)

### Steps

1. **Build the web assets:**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor:**
   ```bash
   npx cap copy android
   ```

3. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```

4. **Build the APK:**
   - In Android Studio: **Build** → **Generate Signed Bundle / APK**
   - Follow the signing prompts
   - Select **Release** and choose your keystore

5. **Install on device:**
   - Download the APK to your device or use Android Studio to deploy directly

Once installed, the app is **100% functional offline** with no backend required.

> **Note:** If you later want to use a backend server for syncing (optional), you can set the `VITE_API_BASE` environment variable before building.

## Project Structure

```
src/
  components/
    - Onboarding.tsx      : First-run setup wizard
    - Dashboard.tsx       : Main mission overview
    - DailyEntry.tsx      : Log savings entries
    - Analytics.tsx       : Charts and statistics
    - AIAdvisor.tsx       : AI recommendations
  services/
    - geminiService.ts    : AI prompt templates (stubbed for browser)
  utils/
    - config.ts          : User configuration management
    - data.ts            : Local storage & stats computation
    - messages.ts        : Motivational messages
  types.ts              : TypeScript interfaces
  App.tsx               : Main app component
```

## Data Storage

All user data is stored in the browser's `localStorage`:
- **Entries**: Detailed daily logging records (with timestamps, amounts, sources, hours)
- **Config**: User preferences (name, partner name, goal, deadline)

Data is never sent anywhere. Your information stays on your device.

## Customization

### Change Motivational Messages
Edit `src/utils/messages.ts` to customize or add new motivational quotes.

### Modify AI Prompts
Edit prompt templates in `src/services/geminiService.ts`. Note: The browser stub returns default advice; only the Node.js server side can call Gemini API (server key required).

### Currency
By default, the app uses basic numeric formatting. To support other currencies:
1. Update `src/utils/config.ts` to accept a `currency` field
2. Modify `Dashboard.tsx` formatter to use the selected currency

## Development

### Available Scripts
- `npm run dev` – Start dev server with hot reload
- `npm run build` – Create production bundle
- `npm run lint` – Run TypeScript type-check
- `npm rebuild better-sqlite3` – Rebuild native modules (if needed)

### Tech Stack
- **React 19** – UI framework
- **TypeScript** – Type-safe development
- **Tailwind CSS** – Styling
- **Vite** – Build tool
- **date-fns** – Date utilities
- **Recharts** – Charts and graphs
- **Framer Motion** – Animations
- **Lucide React** – Icons
- **Capacitor** – Mobile app wrapper

## Contributing

Feel free to fork, modify, and improve this project. Some ideas for enhancements:
- Multiple concurrent goals
- Budget breakdown by category
- Export/import data
- Dark mode
- Multi-language support

## License

MIT – Use this project for any purpose, personal or commercial.

## Disclaimer

This app is provided as-is for personal financial tracking. It does not provide financial advice. Always consult a financial advisor for major financial decisions.

---

Built with ❤️ for anyone working toward a meaningful financial goal.
