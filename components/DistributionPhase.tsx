import React, { useState, useEffect } from 'react';
import { Player } from '../types';
import { Bottle } from './ui/Bottle';
import { COLORS } from '../constants';
import { ArrowRight, Droplets, AlertTriangle } from 'lucide-react';

interface DistributionPhaseProps {
  players: Player[];
  drink: string;
  onUpdatePlayer: (id: string, newLevel: number) => void;
  onComplete: () => void;
}

export const DistributionPhase: React.FC<DistributionPhaseProps> = ({ 
  players, 
  drink, 
  onUpdatePlayer, 
  onComplete 
}) => {
  // Queue of players who have liquid to distribute (cashed out)
  const [distributors, setDistributors] = useState<Player[]>(
    players.filter(p => p.status === 'cashed_out' && p.payout > 0)
  );
  
  const [currentDistributorIdx, setCurrentDistributorIdx] = useState(0);
  const currentDistributor = distributors[currentDistributorIdx];
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Track who was penalized in the previous round to flash their bottle
  const [penalizedPlayerIds, setPenalizedPlayerIds] = useState<string[]>([]);

  // Effect to detect penalized players and trigger visuals on mount
  useEffect(() => {
    // Players with status 'crashed' just received +1 penalty in App.tsx before this phase mounted
    const crashedIds = players.filter(p => p.status === 'crashed').map(p => p.id);
    if (crashedIds.length > 0) {
      setPenalizedPlayerIds(crashedIds);
      // Remove the flash effect after 2 seconds
      setTimeout(() => setPenalizedPlayerIds([]), 2000);
    }
  }, []); // Run only on mount

  // If no one made it out, auto-skip after a delay
  useEffect(() => {
    if (distributors.length === 0) {
      const timer = setTimeout(onComplete, 3500); // Slightly longer to see penalties
      return () => clearTimeout(timer);
    }
  }, [distributors, onComplete]);

  const handleAttack = (targetId: string) => {
    if (isAnimating || !currentDistributor) return;
    
    // Cannot attack self
    if (targetId === currentDistributor.id) return;

    setIsAnimating(true);
    const amount = currentDistributor.payout;
    const targetPlayer = players.find(p => p.id === targetId);
    
    if (targetPlayer) {
      // Calculate new level
      const newLevel = Math.min(10, targetPlayer.bottleLevel + amount);
      onUpdatePlayer(targetId, newLevel);

      // Animation delay before moving to next player
      setTimeout(() => {
        if (currentDistributorIdx < distributors.length - 1) {
          setCurrentDistributorIdx(prev => prev + 1);
        } else {
          onComplete();
        }
        setIsAnimating(false);
      }, 1500);
    }
  };

  const hasCrashedPlayers = players.some(p => p.status === 'crashed');

  if (distributors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4">
        <h2 className="text-4xl font-black text-red-500 uppercase">Totales Desaster</h2>
        <p className="text-slate-400">Niemand hat Flüssigkeit gesichert.</p>
        
        {hasCrashedPlayers && (
          <div className="bg-red-900/50 p-4 rounded-xl border border-red-500 animate-pulse">
            <span className="text-white font-bold flex items-center gap-2">
              <AlertTriangle className="text-yellow-400" />
              ALLE VERLIERER ERHIELTEN +1 STRAFE
              <AlertTriangle className="text-yellow-400" />
            </span>
          </div>
        )}

        <div className="flex flex-row gap-4 mt-8">
           {players.map(p => (
             <div key={p.id} className={p.status === 'crashed' ? 'animate-bounce' : ''}>
               <Bottle 
                 level={p.bottleLevel} 
                 color={p.color} 
                 name={p.name} 
                 className={p.status === 'crashed' ? 'ring-4 ring-red-500 rounded-3xl' : ''}
               />
             </div>
           ))}
        </div>

        <p className="text-sm text-slate-500 animate-pulse mt-8">Nächste Runde startet...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 p-4">
      
      {/* Header Instruction */}
      <div className="text-center mb-4 md:mb-8 py-4 bg-slate-800/50 rounded-2xl border border-slate-700 shadow-lg">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">VERTEILUNGS-PHASE</h2>
        <div className="flex items-center justify-center gap-4">
           <span className={`text-xl font-black ${COLORS[currentDistributor.color].text} border-b-2 ${COLORS[currentDistributor.color].border}`}>
             {currentDistributor.name}
           </span>
           <ArrowRight className="text-slate-500" />
           <div className="flex items-center gap-2 text-blue-300 font-bold bg-blue-900/30 px-3 py-1 rounded">
             <Droplets size={18} />
             {currentDistributor.payout.toFixed(2)} Einheiten
           </div>
        </div>
        <p className="text-slate-400 mt-2 text-sm uppercase tracking-widest animate-pulse">
          Wähle eine Flasche zum Auffüllen!
        </p>
      </div>

      {/* Bottles Layout */}
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="flex flex-row gap-4 md:gap-8 justify-center items-end w-full max-w-6xl overflow-x-auto pb-8">
           {players.map(p => {
             const isPenalized = penalizedPlayerIds.includes(p.id);
             return (
               <div key={p.id} className="relative">
                 {isPenalized && (
                   <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-red-500 font-black text-xl animate-bounce z-50 whitespace-nowrap">
                     +1 STRAFE
                   </div>
                 )}
                 <Bottle 
                   name={p.name}
                   color={p.color}
                   level={p.bottleLevel}
                   // Can act if: Not animating, and is NOT the current distributor (can't attack self)
                   isTargetable={!isAnimating && p.id !== currentDistributor.id}
                   onClick={() => handleAttack(p.id)}
                   className={`
                      transform transition-all duration-300 
                      ${p.id === currentDistributor.id ? 'opacity-50 scale-90 grayscale' : 'hover:scale-105'}
                      ${isPenalized ? 'animate-[pulse_0.5s_ease-in-out_infinite] ring-4 ring-red-600 rounded-3xl shadow-[0_0_50px_rgba(220,38,38,0.8)]' : ''}
                   `}
                 />
               </div>
             )
           })}
        </div>
      </div>

    </div>
  );
};