import React from 'react';

interface ProgressRingProps {
  percentage: number;
  isDarkMode: boolean;
}

const ProgressRing: React.FC<ProgressRingProps> = ({ percentage, isDarkMode }) => {
  const sqSize = 160;
  const strokeWidth = 14;
  const radius = (sqSize - strokeWidth) / 2;
  const viewBox = `0 0 ${sqSize} ${sqSize}`;
  const dashArray = radius * Math.PI * 2;
  const dashOffset = dashArray - (dashArray * percentage) / 100;

  return (
    <div className="relative flex items-center justify-center py-4">
      <svg width={sqSize} height={sqSize} viewBox={viewBox} className="transform -rotate-90">
        <circle
          className={`fill-none ${isDarkMode ? 'stroke-[#1e293b]' : 'stroke-slate-200'}`}
          cx={sqSize / 2} cy={sqSize / 2} r={radius} strokeWidth={strokeWidth}
        />
        <circle
          className="fill-none stroke-purple-500 transition-all duration-1000 ease-out"
          cx={sqSize / 2} cy={sqSize / 2} r={radius} strokeWidth={strokeWidth}
          strokeDasharray={dashArray} strokeDashoffset={dashOffset} strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className={`text-4xl font-bold tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          {Math.round(percentage)}%
        </span>
        <span className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1">Completed</span>
      </div>
    </div>
  );
};

export default ProgressRing;