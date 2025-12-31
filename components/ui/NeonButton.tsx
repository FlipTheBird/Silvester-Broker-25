import React from 'react';
import { PlayerColor } from '../../types';
import { COLORS } from '../../constants';

interface NeonButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  color?: PlayerColor; // If undefined, defaults to a neutral style
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const NeonButton: React.FC<NeonButtonProps> = ({ 
  onClick, 
  children, 
  color, 
  disabled = false, 
  className = '',
  size = 'md'
}) => {
  const colorConfig = color ? COLORS[color] : {
    bg: 'bg-slate-700',
    text: 'text-white',
    border: 'border-slate-500',
    glow: 'shadow-slate-500/50',
    hex: '#ffffff'
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-xl',
    xl: 'px-6 py-8 text-2xl h-full w-full' // Specific for game buttons
  };

  const baseStyle = `
    relative font-bold uppercase tracking-wider transition-all duration-200
    border-2 rounded-xl flex items-center justify-center
    disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
    hover:scale-[1.02] active:scale-[0.98]
  `;

  const activeStyle = disabled 
    ? `border-slate-700 bg-slate-800 text-slate-500`
    : `${colorConfig.border} ${colorConfig.text} hover:bg-slate-800 hover:shadow-lg ${colorConfig.glow} shadow-md bg-opacity-10 bg-black`;

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${activeStyle} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </button>
  );
};