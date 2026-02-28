import React from 'react';
import { Stats, Entry } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, PieChart, Pie, Legend 
} from 'recharts';
import { format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, subDays } from 'date-fns';

interface AnalyticsProps {
  stats: Stats;
  entries: Entry[];
}

export default function Analytics({ stats, entries }: AnalyticsProps) {
  // Daily Savings Trend
  const last14Days = Array.from({ length: 14 }).map((_, i) => {
    const dateObj = subDays(new Date(), i);
    const date = format(dateObj, 'yyyy-MM-dd');
    const entry = entries.find(e => e.date === date);
    return {
      date: format(dateObj, 'MMM dd'),
      amount: entry?.amount || 0
    };
  }).reverse();

  // Source Breakdown
  const sourceData = entries.reduce((acc: any[], entry) => {
    const existing = acc.find(a => a.name === entry.source);
    if (existing) existing.value += entry.amount;
    else acc.push({ name: entry.source, value: entry.amount });
    return acc;
  }, []);

  const COLORS = ['#141414', '#4B5563', '#9CA3AF', '#D1D5DB', '#E5E7EB'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Daily Trend Chart */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-black/5 shadow-sm">
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Performance Vector</h3>
            <p className="text-lg md:text-xl font-bold tracking-tight">Daily Savings Trend</p>
          </div>
          <div className="h-[200px] md:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last14Days}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#141414" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#141414" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#141414', opacity: 0.4 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#141414', opacity: 0.4 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 700 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#141414" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Source Breakdown Chart */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-black/5 shadow-sm">
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Revenue Intelligence</h3>
            <p className="text-lg md:text-xl font-bold tracking-tight">Income Distribution</p>
          </div>
          <div className="h-[200px] md:h-[300px] w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sourceData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 700 }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Efficiency Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <div className="bg-[#141414] text-white rounded-3xl p-6 md:p-8 border border-white/10 shadow-xl">
          <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2">Efficiency Score</h4>
          <p className="text-3xl md:text-4xl font-bold tracking-tighter mb-4">
            {new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(stats.efficiency)}/hr
          </p>
          <p className="text-xs opacity-60 leading-relaxed italic">
            "Are you working hard... or working smart?"
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-8 border border-black/5 shadow-sm md:col-span-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-50">Visual Deadline Weight</h4>
              <p className="text-base md:text-lg font-bold">Time Used vs Money Saved</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Mismatch Alert</p>
              <p className={stats.timeUsedPercent > stats.moneySavedPercent ? "text-red-600 font-bold text-sm" : "text-emerald-600 font-bold text-sm"}>
                {Math.abs(stats.timeUsedPercent - stats.moneySavedPercent).toFixed(1)}% Differential
              </p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Time Elapsed</span>
                <span>{stats.timeUsedPercent.toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-[#E4E3E0] rounded-full overflow-hidden">
                <div className="h-full bg-black" style={{ width: `${stats.timeUsedPercent}%` }} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Capital Secured</span>
                <span>{stats.moneySavedPercent.toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-[#E4E3E0] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${stats.moneySavedPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
