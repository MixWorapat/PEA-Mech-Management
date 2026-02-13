import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  gradient: string;
  subText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, gradient, subText }) => {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 shadow-lg text-white ${gradient} group hover:shadow-xl transition-all duration-300`}>
      <div className="relative z-10">
        <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-4xl font-bold font-mono">{value}</h3>
        {subText && <p className="text-white/60 text-[10px] mt-1">{subText}</p>}
      </div>
      <div className="absolute right-4 top-4 w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white/80 text-2xl group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      {/* Decorative circles */}
      <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
      <div className="absolute top-1/2 -right-6 w-20 h-20 rounded-full bg-white/10 blur-xl"></div>
    </div>
  );
};
