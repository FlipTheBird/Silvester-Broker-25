import React from 'react';
import { motion } from 'framer-motion';
import { PlayerColor } from '../../types';
import { COLORS } from '../../constants';
import { Skull } from 'lucide-react';

interface BottleProps {
  level: number; // 0 to 10
  color: PlayerColor;
  name: string;
  onClick?: () => void;
  isTargetable?: boolean;
  className?: string;
}

export const Bottle: React.FC<BottleProps> = ({ 
  level, 
  color, 
  name, 
  onClick, 
  isTargetable = false,
  className = ''
}) => {
  // Cap visual level at 100% (10 units)
  const fillPercentage = Math.min(100, Math.max(0, (level / 10) * 100));
  const isFull = level >= 10;
  
  const colorHex = COLORS[color].hex;

  return (
    <div 
      onClick={isTargetable ? onClick : undefined}
      className={`relative flex flex-col items-center gap-2 group ${className} ${isTargetable ? 'cursor-pointer' : ''}`}
    >
      {/* Name Tag */}
      <div className={`
        font-bold uppercase tracking-wider text-sm px-3 py-1 rounded-full border-2 bg-slate-900/80 backdrop-blur z-20 transition-all
        ${isTargetable ? 'group-hover:scale-110 group-hover:bg-red-900 group-hover:border-red-500' : 'border-slate-700'}
        ${COLORS[color].text}
      `}>
        {name}
      </div>

      {/* Target Indicator */}
      {isTargetable && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-30 animate-bounce text-red-500 font-black drop-shadow-lg pointer-events-none">
          ANGREIFEN
        </div>
      )}

      {/* Bottle Container */}
      <div className={`
        relative w-24 h-64 border-4 border-slate-400/30 rounded-t-xl rounded-b-3xl overflow-hidden bg-slate-800/20 backdrop-blur-sm
        transition-all duration-300
        ${isTargetable ? 'group-hover:shadow-[0_0_30px_rgba(239,68,68,0.6)] group-hover:border-red-500' : ''}
        ${isFull ? 'shadow-[0_0_50px_currentColor] border-white animate-pulse' : ''}
      `}
      style={{ color: isFull ? colorHex : 'transparent' }}
      >
        
        {/* Glass Reflection */}
        <div className="absolute top-0 right-2 w-2 h-full bg-white/10 z-20 rounded-full" />
        <div className="absolute top-4 left-2 w-1 h-12 bg-white/20 z-20 rounded-full" />

        {/* Measurement Lines */}
        <div className="absolute inset-0 z-10 opacity-30 flex flex-col justify-end pb-4 pointer-events-none">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="w-full border-t border-slate-400/50 h-[10%] mx-auto" style={{ width: i % 2 === 0 ? '50%' : '30%' }} />
          ))}
        </div>

        {/* Liquid */}
        <div className="absolute bottom-0 left-0 right-0 z-0 transition-all duration-1000 ease-in-out bg-slate-900" 
             style={{ height: `${fillPercentage}%` }}>
          
          {/* Bubbles / Wave Effect */}
          <div className={`absolute inset-0 opacity-80 ${COLORS[color].bg}`}>
            <motion.div 
              animate={{ y: [0, -10, 0] }} 
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="w-full h-full opacity-50 bg-white/20"
            />
          </div>
          
          {/* Surface Line */}
          <div className={`absolute top-0 w-full h-1 bg-white/50 shadow-[0_0_10px_white]`} />
        </div>

        {/* Skull if Dead */}
        {isFull && (
           <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/40">
             <Skull className="w-12 h-12 text-white animate-[spin_3s_linear_infinite]" />
           </div>
        )}

      </div>

      {/* Level Text */}
      <div className={`font-mono font-bold text-xl ${isFull ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
        {level.toFixed(1)} / 10
      </div>
    </div>
  );
};