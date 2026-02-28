import React, { useState } from 'react';
import { Entry, Stats } from '../types';
import { Save, Calendar, DollarSign, Briefcase, Clock, FileText, Trash2, Edit2, Sparkles } from 'lucide-react';
import { format, parseISO, isAfter, startOfDay } from 'date-fns';
import { motion } from 'motion/react';
import { getRandomMessage } from '../utils/messages';
import { generateDailyFeedback } from '../services/geminiService';

interface DailyEntryProps {
  onEntryAdded: (entry: Entry) => void;
  entries: Entry[];
  stats: Stats;
}

export default function DailyEntry({ onEntryAdded, entries, stats }: DailyEntryProps) {
  const [formData, setFormData] = useState<Entry>({
    date: format(new Date(), 'yyyy-MM-dd'),
    amount: 0,
    source: 'Tutoring',
    hours: 0,
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      // save locally
      onEntryAdded(formData);

      let aiFeedback = '';
      try {
        aiFeedback = await generateDailyFeedback(stats, formData);
      } catch (e) {
        console.error('AI feedback failed', e);
      }

      setMessage({ 
        type: 'success', 
        text: aiFeedback || (formData.amount > 0 
          ? getRandomMessage('congrats')
          : getRandomMessage('motivational'))
      });

      // Reset form but keep date
      setFormData(prev => ({ ...prev, amount: 0, hours: 0, notes: '' }));
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sources = ['Tutoring', 'Freelancing', 'Salary', 'Gift', 'Other'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
      {/* Entry Form */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-black/5 shadow-sm">
        <div className="flex items-center gap-3 mb-6 md:mb-8">
          <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center">
            <Save size={20} />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Log Daily Progress</h2>
            <p className="text-xs text-black/40 font-bold uppercase tracking-widest">Accountability Protocol</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                <Calendar size={12} /> Date
              </label>
              <input
                type="date"
                required
                max={format(new Date(), 'yyyy-MM-dd')}
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                <DollarSign size={12} /> Amount (BDT)
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                <Briefcase size={12} /> Source
              </label>
              <select
                value={formData.source}
                onChange={e => setFormData({ ...formData, source: e.target.value })}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all appearance-none"
              >
                {sources.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                <Clock size={12} /> Hours Invested
              </label>
              <input
                type="number"
                step="0.5"
                required
                min="0"
                value={formData.hours}
                onChange={e => setFormData({ ...formData, hours: Number(e.target.value) })}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
              <FileText size={12} /> Optional Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Context for today's performance..."
              className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-4 font-mono text-sm focus:ring-2 focus:ring-black transition-all h-24 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-black text-white rounded-xl py-4 font-bold uppercase tracking-widest text-sm hover:bg-black/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Processing...' : 'Commit Entry'}
          </button>

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl text-sm font-medium ${
                message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
              }`}
            >
              {message.text}
            </motion.div>
          )}
        </form>
      </div>

      {/* Recent Entries */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Recent Intelligence</h3>
          <span className="text-[10px] font-mono bg-black text-white px-2 py-1 rounded">LOG_VIEW_ALPHA</span>
        </div>

        <div className="space-y-3 overflow-y-auto max-h-[600px] pr-2">
          {entries.length === 0 ? (
            <div className="bg-white/50 border border-dashed border-black/10 rounded-2xl p-12 text-center">
              <p className="text-sm text-black/40 font-medium italic">No data recorded yet. Mission awaits.</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-white rounded-2xl p-4 border border-black/5 shadow-sm flex items-center justify-between group hover:border-black/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono ${entry.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    <span className="text-[10px] font-bold">{format(parseISO(entry.date), 'MMM')}</span>
                    <span className="text-lg font-bold leading-none">{format(parseISO(entry.date), 'dd')}</span>
                  </div>
                  <div>
                    <p className="font-bold text-lg">
                      {new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(entry.amount)}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-40">
                      <span>{entry.source}</span>
                      <span>•</span>
                      <span>{entry.hours}h</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setFormData(entry)}
                    className="p-2 hover:bg-black hover:text-white rounded-lg transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
