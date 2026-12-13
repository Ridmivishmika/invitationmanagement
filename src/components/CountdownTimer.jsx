'use client';

import { useEffect, useState } from 'react';

function getTimeLeft(dateStr, timeStr = '08:30') {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T${timeStr || '08:30'}:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

export default function CountdownTimer({ date, time, variant = 'light' }) {
  const [left, setLeft] = useState(() => getTimeLeft(date, time));

  useEffect(() => {
    setLeft(getTimeLeft(date, time));
    const timer = setInterval(() => {
      setLeft(getTimeLeft(date, time));
    }, 1000);
    return () => clearInterval(timer);
  }, [date, time]);

  if (!left) return null;

  if (left.passed) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8E8EC] text-[#762D46] text-sm font-medium">
        Happily Celebrated
      </div>
    );
  }

  const units = [
    { label: 'Days', value: left.days },
    { label: 'Hours', value: left.hours },
    { label: 'Minutes', value: left.minutes },
    { label: 'Seconds', value: left.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.label}
          className={
            variant === 'minimal'
              ? 'px-1 py-1 text-center'
              : variant === 'glass'
              ? 'bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl px-2.5 py-2.5 text-center text-white'
              : 'bg-[#FFF9F5] border border-[#E8A0AE]/40 rounded-2xl px-2.5 py-2.5 text-center'
          }
        >
          <div
            className={`font-serif leading-none ${
              variant === 'minimal'
                ? 'text-4xl font-medium italic text-[#1E1A17]'
                : variant === 'glass'
                ? 'text-2xl sm:text-3xl font-bold text-white'
                : 'text-2xl sm:text-3xl font-bold text-[#762D46]'
            }`}
          >
            {String(u.value).padStart(2, '0')}
          </div>
          <div
            className={`mt-1.5 ${
              variant === 'minimal'
                ? 'text-[11px] font-serif text-[#5B463E]'
                : variant === 'glass'
                ? 'text-[10px] sm:text-xs uppercase tracking-wider text-white/85'
                : 'text-[10px] sm:text-xs uppercase tracking-wider text-[#762D46]/70'
            }`}
          >
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
