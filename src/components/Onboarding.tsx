import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Target } from 'lucide-react';
import { saveConfig } from '../utils/config';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userName, setUserName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [totalGoal, setTotalGoal] = useState('300000');
  const [endDate, setEndDate] = useState('2026-09-26');

  const handleNext = () => {
    if (step === 1 && userName.trim()) {
      setStep(2);
    } else if (step === 2 && partnerName.trim()) {
      setStep(3);
    } else if (step === 3 && totalGoal && endDate) {
      saveConfig({
        userName: userName.trim(),
        partnerName: partnerName.trim(),
        totalGoal: parseInt(totalGoal, 10),
        endDate,
      });
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center font-sans p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 md:p-12 max-w-md w-full border border-black/5 shadow-lg"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center">
            <Target size={24} />
          </div>
          <h1 className="text-2xl font-bold">Mission Setup</h1>
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2 block">
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g., John"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
                autoFocus
              />
              <p className="text-xs text-black/40 mt-2">
                Your name will be used in messages and the dashboard.
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2 block">
                Partner's Name (optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Jane"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
                autoFocus
              />
              <p className="text-xs text-black/40 mt-2">
                Leave blank if saving for yourself alone.
              </p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2 block">
                  Total Savings Goal
                </label>
                <input
                  type="number"
                  value={totalGoal}
                  onChange={(e) => setTotalGoal(e.target.value)}
                  className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-2 block">
                  Target Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-[#E4E3E0] border-none rounded-xl px-4 py-3 font-mono text-sm focus:ring-2 focus:ring-black transition-all"
                />
              </div>
            </motion.div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button
                onClick={() => setStep((s) => (s === 1 ? 1 : (s - 1) as any))}
                className="flex-1 bg-[#E4E3E0] text-black rounded-xl py-3 font-bold uppercase tracking-widest text-sm hover:bg-black/10 transition-all"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={
                (step === 1 && !userName.trim()) ||
                (step === 2 && !partnerName.trim()) ||
                (step === 3 && (!totalGoal || !endDate))
              }
              className="flex-1 bg-black text-white rounded-xl py-3 font-bold uppercase tracking-widest text-sm hover:bg-black/90 transition-all disabled:opacity-50"
            >
              {step === 3 ? 'Start Mission' : 'Next'}
            </button>
          </div>
        </div>

        <div className="mt-6 flex gap-1 justify-center">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full ${
                s <= step ? 'bg-black' : 'bg-black/10'
              }`}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
