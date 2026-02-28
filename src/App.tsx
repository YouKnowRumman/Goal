import React, { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, BarChart3, Sparkles, Target, TrendingUp, Clock, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Stats, Entry, GOAL_CONFIG } from './types';
import Dashboard from './components/Dashboard';
import DailyEntry from './components/DailyEntry';
import Analytics from './components/Analytics';
import AIAdvisor from './components/AIAdvisor';
import Onboarding from './components/Onboarding';
import { clsx, type ClassValue } from 'clsx';

// offline storage helpers
import { loadEntries, addOrUpdateEntry, computeStats } from './utils/data';
import { isConfigured, loadConfig } from './utils/config';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'analytics' | 'ai'>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiBriefing, setAiBriefing] = useState<string>('');
  const [configured, setConfigured] = useState(isConfigured());
  const config = loadConfig();
  const goalConfig = GOAL_CONFIG();

  const handleEntryAdded = (entry: Entry) => {
    const updated = addOrUpdateEntry(entry);
    setEntries(updated);
    const s = computeStats(updated);
    setStats(s);
    setAiBriefing(`Current saved: ${s.totalSaved} BDT. ${s.gap >= 0 ? 'On track.' : 'Behind schedule.'}`);
  };

  useEffect(() => {
    const stored = loadEntries();
    setEntries(stored);
    const s = computeStats(stored);
    setStats(s);
    setAiBriefing(`Current saved: ${s.totalSaved} BDT. ${s.gap >= 0 ? 'On track.' : 'Behind schedule.'}`);
    setLoading(false);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Mission Control', icon: LayoutDashboard },
    { id: 'entry', label: 'Daily Log', icon: PlusCircle },
    { id: 'analytics', label: 'Intelligence', icon: BarChart3 },
    { id: 'ai', label: 'AI Advisor', icon: Sparkles },
  ];

  if (!configured) {
    return <Onboarding onComplete={() => setConfigured(true)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center font-mono">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin" />
          <p className="text-sm uppercase tracking-widest animate-pulse">Initializing your savings tracker...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-black selection:text-white">
      {/* Navigation - Sidebar on Desktop, Bottom Bar on Mobile */}
      <nav className="fixed bottom-0 left-0 w-full h-16 md:h-full md:w-64 md:left-0 md:top-0 bg-[#141414] text-[#E4E3E0] flex md:flex-col z-50 border-t md:border-t-0 border-white/10">
        <div className="hidden md:block p-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Target className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight uppercase tracking-tighter">Savings Tracker</h1>
              <p className="text-[10px] opacity-50 uppercase tracking-widest">{config.userName}'s Mission</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex md:flex-col items-center justify-around md:justify-start px-3 md:space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex md:w-full items-center gap-4 p-3 md:p-4 rounded-xl transition-all duration-200 group",
                activeTab === tab.id 
                  ? "bg-[#E4E3E0] text-[#141414]" 
                  : "hover:bg-white/5 text-[#E4E3E0]/60 hover:text-white"
              )}
            >
              <tab.icon className={cn("w-6 h-6", activeTab === tab.id ? "text-black" : "group-hover:scale-110 transition-transform")} />
              <span className="hidden md:block font-medium text-sm uppercase tracking-wide">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden md:block p-6 border-t border-white/10">
          <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl">
            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-black">R</span>
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate">{config.userName}</p>
              <p className="text-[10px] opacity-50 uppercase tracking-widest">Operative</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pb-20 md:pb-0 md:pl-64 min-h-screen">
        <header className="h-auto md:h-20 border-b border-black/10 flex flex-col md:flex-row items-center justify-between p-4 md:px-8 bg-white/50 backdrop-blur-md sticky top-0 z-40 gap-4">
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-start">
            <div className="flex flex-col">
              <span className="text-[8px] md:text-[10px] uppercase tracking-widest opacity-50 font-bold">Phase</span>
              <span className="font-mono text-xs md:text-sm font-bold">DEPLOYMENT</span>
            </div>
            <div className="h-8 w-px bg-black/10" />
            <div className="flex flex-col text-right md:text-left">
              <span className="text-[8px] md:text-[10px] uppercase tracking-widest opacity-50 font-bold">Countdown</span>
              <span className="font-mono text-xs md:text-sm font-bold text-red-600">{stats?.daysRemaining} DAYS LEFT</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto justify-center md:justify-end">
            <div className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest">
              <Flame className="w-3 h-3 md:w-4 md:h-4 text-orange-500 fill-orange-500" />
              <span>Streak: {stats?.streak} Days</span>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && stats && <Dashboard stats={stats} aiBriefing={aiBriefing} />}
              {activeTab === 'entry' && stats && <DailyEntry onEntryAdded={handleEntryAdded} entries={entries} stats={stats} />}
              {activeTab === 'analytics' && stats && <Analytics stats={stats} entries={entries} />}
              {activeTab === 'ai' && stats && <AIAdvisor stats={stats} entries={entries} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
