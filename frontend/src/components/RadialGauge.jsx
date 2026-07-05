import React from 'react';

const RadialGauge = ({ value = 0, title = 'Score', subtitle = '', size = 120, strokeWidth = 8, colorClass = 'stroke-primary-light' }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-darkCard/40 border border-darkBorder rounded-2xl glass-panel">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          {/* Background circle */}
          <circle
            className="stroke-slate-800"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Progress circle */}
          <circle
            className={`${colorClass} transition-all duration-1000 ease-out`}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-white leading-none">{value}%</span>
          {subtitle && <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">{subtitle}</span>}
        </div>
      </div>
      <span className="text-sm font-semibold text-slate-300 mt-3 tracking-wide">{title}</span>
    </div>
  );
};

export default RadialGauge;
