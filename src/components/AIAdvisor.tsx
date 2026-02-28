import React, { useState, useEffect } from 'react';
import { Stats, Entry } from '../types';
import { Sparkles, Brain, Zap, Target, TrendingUp, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { getAIAdvisorAdvice } from '../services/geminiService';
import { loadConfig } from '../utils/config';
// when offline we still return the default suggestions from the service stub

interface AIAdvisorProps {
  stats: Stats;
  entries: Entry[];
}

export default function AIAdvisor({ stats, entries }: AIAdvisorProps) {
  const config = loadConfig();
  const [advice, setAdvice] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const compute = async () => {
      setLoading(true);
      try {
        const result = await getAIAdvisorAdvice(stats, entries);
        setAdvice(result);
      } catch (err) {
        console.error('AI advice error', err);
        setAdvice([]);
      } finally {
        setLoading(false);
      }
    };
    compute();
  }, [stats.totalSaved, entries]);

  return (
    <div className="space-y-8">
      <div className="bg-black text-white rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Brain size={240} />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center">
              <Sparkles className="text-black w-7 h-7" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">AI Strategic Advisor</h2>
              <p className="text-xs text-emerald-400 font-bold uppercase tracking-widest">Neural Intelligence Active</p>
            </div>
          </div>

          <p className="text-lg text-white/70 max-w-3xl leading-relaxed mb-8">
            Analyzing mission parameters... Cross-referencing historical performance with remaining timeline. 
            The following tactical recommendations are generated to ensure mission success.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 animate-pulse h-40" />
              ))
            ) : (
              advice.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors group"
                >
                  <div className="w-8 h-8 bg-emerald-500/20 text-emerald-400 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Zap size={18} />
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{item}</p>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Target className="text-black w-6 h-6" />
            <h3 className="text-xl font-bold">Mission Feasibility</h3>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Current Probability</p>
                <p className="text-3xl font-bold">{stats.performanceStatus === 'ahead' ? '98%' : (stats.performanceStatus === 'on-track' ? '85%' : '62%')}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Risk Level</p>
                <p className={cn("font-bold", stats.performanceStatus === 'behind' ? "text-red-600" : "text-emerald-600")}>
                  {stats.performanceStatus === 'behind' ? 'CRITICAL' : 'NOMINAL'}
                </p>
              </div>
            </div>
            <div className="h-4 bg-[#E4E3E0] rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: stats.performanceStatus === 'ahead' ? '98%' : (stats.performanceStatus === 'on-track' ? '85%' : '62%') }}
                className={cn("h-full", stats.performanceStatus === 'behind' ? "bg-red-500" : "bg-emerald-500")}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <ShieldAlert className="text-black w-6 h-6" />
            <h3 className="text-xl font-bold">Neural Insight</h3>
          </div>
          <p className="text-sm text-black/60 leading-relaxed italic">
            "The data suggests that your most productive hours are linked to your {entries[0]?.source || 'primary'} income stream. 
            Focusing on maximizing efficiency during these windows could reduce the required daily average by up to 15% over the next 30 days."
          </p>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
