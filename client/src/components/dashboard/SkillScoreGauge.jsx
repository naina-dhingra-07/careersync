import React from 'react';

const SkillScoreGauge = ({ score }) => {
  // Calculate dash offset for circular gauge (circumference = 2 * pi * r)
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorClass = 'text-red-500';
  let level = 'Beginner';
  let strokeColor = '#ef4444'; // red-500
  
  if (score >= 70) {
    colorClass = 'text-green-500';
    strokeColor = '#22c55e'; // green-500
    level = 'Advanced';
  } else if (score >= 40) {
    colorClass = 'text-yellow-500';
    strokeColor = '#eab308'; // yellow-500
    level = 'Intermediate';
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Background Circle */}
        <svg viewBox="0 0 128 128" className="absolute top-0 left-0 w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-200"
          />
          {/* Progress Circle */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke={strokeColor}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
            strokeLinecap="round"
          />
        </svg>
        
        {/* Score Text */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold ${colorClass}`}>{Math.round(score)}</span>
          <span className="text-xs text-gray-500 font-medium">/ 100</span>
        </div>
      </div>
      
      {/* Level Label */}
      <div className={`mt-4 font-semibold ${colorClass}`}>
        {level}
      </div>
    </div>
  );
};

export default SkillScoreGauge;
