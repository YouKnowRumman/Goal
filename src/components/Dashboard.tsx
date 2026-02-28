import React from 'react';
import { Stats } from '../types';
import { loadConfig } from '../utils/config';
import { TrendingUp, TrendingDown, Target, Clock, Wallet, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  stats: Stats;
  aiBriefing?: string;
}

export default function Dashboard({ stats, aiBriefing }: DashboardProps) {
  const config = loadConfig();
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(val);

  const statusColors = {
    ahead: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    'on-track': 'text-blue-600 bg-blue-50 border-blue-200',
    behind: 'text-red-600 bg-red-50 border-red-200'
  };

  const statusLabels = {
    ahead: 'Ahead of Schedule',
    'on-track': 'On Track',
    behind: 'Critical Deficit'
  };

  return (
    <div className="space-y-8">
      {/* AI Mission Briefing */}
      {aiBriefing && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black text-white rounded-3xl p-6 border border-white/10 shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles size={80} />
          </div>
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
              <Sparkles className="text-emerald-400 w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">AI Mission Briefing</h4>
              <p className="text-sm md:text-base font-medium leading-relaxed italic">
                "{aiBriefing}"
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-black/5 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-500 hidden md:block">
            <Target size={200} />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <span className={statusColors[stats.performanceStatus] + " px-2 md:px-3 py-1 rounded-full text-[8px] md:text-[10px] font-bold uppercase tracking-widest border"}>
                {statusLabels[stats.performanceStatus]}
              </span>
              <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-40">Savings Mission</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-2">
              {formatCurrency(stats.totalSaved)}
            </h2>
            <p className="text-base md:text-lg text-black/60 font-medium mb-6 md:mb-8">
              Saved out of <span className="text-black font-bold">{formatCurrency(stats.totalGoal)}</span> target
            </p>

            <div className="space-y-4">
              <div className="flex justify-between text-[10px] md:text-xs font-bold uppercase tracking-widest mb-2">
                <span>Mission Progress</span>
                <span>{stats.moneySavedPercent.toFixed(1)}%</span>
              </div>
              <div className="h-3 md:h-4 bg-[#E4E3E0] rounded-full overflow-hidden p-1">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.moneySavedPercent}%` }}
                  className="h-full bg-black rounded-full"
                />
              </div>
              <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold opacity-50">
                  <Clock size={14} />
                  <span>{stats.daysRemaining} days left</span>
                </div>
                <div className="text-[10px] md:text-xs font-bold text-red-600">
                  {formatCurrency(stats.remainingAmount)} REMAINING
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#141414] text-white rounded-3xl p-6 md:p-8 flex flex-col justify-between border border-white/10 shadow-xl min-h-[200px]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-4 block">Reality Forecast</span>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight mb-4">
              At current pace, you'll reach {formatCurrency(stats.projectedFinalSavings)}
            </h3>
            <div className="flex items-center gap-2 mb-6 md:mb-8">
              {stats.gap >= 0 ? (
                <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs md:text-sm">
                  <TrendingUp size={16} />
                  <span>Exceeding by {formatCurrency(stats.gap)}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-red-400 font-bold text-xs md:text-sm">
                  <TrendingDown size={16} />
                  <span>Short by {formatCurrency(Math.abs(stats.gap))}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-white/10 rounded-2xl p-4 border border-white/5">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Daily Minimum Target</p>
            <p className="text-xl md:text-2xl font-mono font-bold">{formatCurrency(stats.requiredDailyAverage)}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Current Daily Avg" 
          value={formatCurrency(stats.currentDailyAverage)} 
          icon={TrendingUp}
          subValue="Historical performance"
        />
        <StatCard 
          label="Efficiency" 
          value={`${formatCurrency(stats.efficiency)}/hr`} 
          icon={Wallet}
          subValue="Value of your time"
        />
        <StatCard 
          label="Time Utilization" 
          value={`${stats.timeUsedPercent.toFixed(1)}%`} 
          icon={Clock}
          subValue={`${stats.daysPassed} days elapsed`}
        />
        <StatCard 
          label="Gap Pressure" 
          value={formatCurrency(stats.gap)} 
          icon={AlertCircle}
          subValue="Relative to ideal path"
          trend={stats.gap >= 0 ? 'up' : 'down'}
        />
      </div>

      {/* Feedback Section */}
      <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
        <div className="flex items-start gap-6">
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0",
            stats.gap > 0 ? "bg-emerald-100 text-emerald-600" : (stats.gap === 0 ? "bg-blue-100 text-blue-600" : "bg-red-100 text-red-600")
          )}>
            {stats.gap > 0 ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
          </div>
          <div>
            <h4 className="text-xl font-bold mb-2">
              {stats.gap > 0 
                ? `Excellent discipline, ${config.userName}.` 
                : (stats.gap === 0 ? `On the edge, ${config.userName}.` : `Pressure is building, ${config.userName}.`)}
            </h4>
            <p className="text-black/60 leading-relaxed max-w-2xl">
              {stats.gap > 0 
                ? `You are maintaining a solid lead of ${formatCurrency(stats.gap)} above the target. Your current pace will secure the future for you and ${config.partnerName}. Keep the momentum.`
                : (stats.gap === 0 
                    ? `You are exactly on the target line. This is risky. Work harder today to build a buffer for the future. Don't settle for the bare minimum.`
                    : `You are currently ${formatCurrency(Math.abs(stats.gap))} behind the ideal saving path. Every zero-saving day makes the future target heavier. Increase your daily effort to ${formatCurrency(stats.requiredDailyAverage)} to recover the mission.`)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, subValue, trend }: { label: string, value: string, icon: any, subValue: string, trend?: 'up' | 'down' }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-[#E4E3E0] rounded-lg group-hover:bg-black group-hover:text-white transition-colors">
          <Icon size={20} />
        </div>
        {trend && (
          <span className={cn(
            "text-[10px] font-bold px-2 py-1 rounded-full",
            trend === 'up' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
          )}>
            {trend === 'up' ? '+ GAIN' : '- LOSS'}
          </span>
        )}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">{label}</p>
      <p className="text-2xl font-bold tracking-tight mb-1">{value}</p>
      <p className="text-[10px] opacity-40 font-medium">{subValue}</p>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
