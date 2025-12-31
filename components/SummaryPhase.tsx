import React from 'react';
import { Player, PlayerColor } from '../types';
import { COLORS } from '../constants';
import { NeonButton } from './ui/NeonButton';
import { RefreshCw, Beer, Skull, AlertOctagon, TrendingUp, TrendingDown } from 'lucide-react';

interface SummaryPhaseProps {
  players: Player[];
  crashPoint: number;
  drink: string;
  onNextRound: () => void;
}

export const SummaryPhase: React.FC<SummaryPhaseProps> = ({ players, crashPoint, drink, onNextRound }) => {
  const crashedPlayers = players.filter(p => p.status === 'crashed');
  const winners = players.filter(p => p.status === 'cashed_out').sort((a, b) => b.payout - a.payout);

  // New Weighted Distribution Logic
  const calculateSips = (payout: number) => {
    if (payout < 2.0) return 1; // Weak hands
    if (payout < 3.0) return Math.floor(payout); // Fair
    return Math.floor(payout * 1.5); // Power Multiplier
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full w-full max-w-6xl mx-auto p-4 animate-in fade-in duration-700 overflow-y-auto">
      
      {/* Header */}
      <div className="text-center mb-6 relative w-full">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-900 to-transparent -z-10" />
        <h2 className="text-red-500 text-6xl md:text-8xl font-black drop-shadow-[0_0_25px_rgba(239,68,68,0.8)] tracking-tighter transform -rotate-2 inline-block bg-slate-950 px-8 border-4 border-red-600 rounded-sm">
          CRASHED
        </h2>
        <div className="mt-2 text-2xl font-bold text-white">@ {crashPoint.toFixed(2)}x</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
        
        {/* WALL OF SHAME (Losers) */}
        <div className="relative overflow-hidden bg-slate-900 border-4 border-red-900 rounded-xl p-0 shadow-[0_0_40px_rgba(153,27,27,0.3)] group">
           {/* Background grime */}
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-felt.png')] opacity-20 pointer-events-none" />
           <div className="bg-red-950 p-4 border-b-4 border-red-900 flex items-center justify-center gap-3 relative overflow-hidden">
             <div className="absolute inset-0 bg-red-600/10 animate-pulse" />
             <Skull className="w-8 h-8 text-red-500" />
             <h3 className="text-3xl font-black text-red-500 uppercase tracking-widest">Wall of Shame</h3>
             <Skull className="w-8 h-8 text-red-500" />
           </div>

           <div className="p-6 space-y-4">
              <p className="text-center text-red-400 font-bold uppercase text-sm mb-4">
                Totalverlust. Wer zu gierig war, muss leiden.
              </p>

              {crashedPlayers.length === 0 ? (
                <div className="text-green-500 font-bold text-center py-8 border-2 border-dashed border-green-900 rounded bg-green-950/20">
                  NIEMAND! Ein Wunder!
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {crashedPlayers.map(p => (
                    <div key={p.id} className="flex items-center justify-between bg-red-950/50 border-2 border-red-800 p-4 rounded-lg transform transition hover:scale-105">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${COLORS[p.color].bg} shadow-[0_0_10px_currentColor]`} />
                        <span className={`text-xl font-black text-white line-through decoration-red-500 decoration-4`}>{p.name}</span>
                      </div>
                      <span className="text-white font-black bg-red-600 px-4 py-2 rounded shadow-lg transform rotate-2">
                        TRINKT 1x
                      </span>
                    </div>
                  ))}
                </div>
              )}
           </div>
        </div>

        {/* WINNERS CIRCLE */}
        <div className="bg-slate-900 border border-green-800 rounded-xl p-0 shadow-[0_0_40px_rgba(21,128,61,0.2)]">
           <div className="bg-green-950 p-4 border-b border-green-800 flex items-center justify-center gap-3">
             <Beer className="w-8 h-8 text-green-400" />
             <h3 className="text-3xl font-black text-green-400 uppercase tracking-widest">Die Broker</h3>
             <Beer className="w-8 h-8 text-green-400" />
           </div>

           <div className="p-6">
             <p className="text-center text-green-400/70 font-bold uppercase text-sm mb-4">
               Verteile deine Gewinne weise.
             </p>

             <div className="space-y-3 max-h-[400px] overflow-y-auto no-scrollbar">
                {winners.length === 0 ? (
                  <div className="text-slate-500 font-bold text-center py-8">
                    Niemand hat überlebt. Das Haus gewinnt.
                  </div>
                ) : (
                  winners.map((p, idx) => {
                    const sips = calculateSips(p.payout);
                    const isPowerPlayer = p.payout > 3.0;
                    const isWeak = p.payout < 2.0;

                    return (
                      <div key={p.id} className={`
                        flex items-center justify-between p-4 rounded-xl border-l-4
                        ${isPowerPlayer ? 'bg-gradient-to-r from-green-900/40 to-emerald-900/20 border-green-400' : 'bg-slate-800 border-slate-600'}
                      `}>
                        <div className="flex items-center gap-4">
                           <span className="text-slate-500 font-mono font-bold text-lg">#{idx + 1}</span>
                           <div>
                             <span className={`text-xl font-bold ${COLORS[p.color].text} block`}>{p.name}</span>
                             <span className={`text-xs uppercase font-bold ${isPowerPlayer ? 'text-green-400' : 'text-slate-500'}`}>
                                {isPowerPlayer ? 'POWER BROKER' : (isWeak ? 'PAPER HANDS' : 'TRADER')}
                             </span>
                           </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`font-mono font-bold ${isPowerPlayer ? 'text-green-300' : 'text-slate-400'}`}>
                             @{p.payout.toFixed(2)}x
                          </div>
                          <div className={`text-2xl font-black ${isPowerPlayer ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' : 'text-slate-200'}`}>
                            {sips} <span className="text-sm font-normal text-slate-400">Schlucke</span>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
             </div>
           </div>
        </div>

      </div>

      <NeonButton onClick={onNextRound} size="lg" className="w-full md:w-1/3 mx-auto mt-4" color={PlayerColor.BLUE}>
         <RefreshCw className="mr-2 w-6 h-6 animate-spin-slow" /> RUNDE STARTEN
      </NeonButton>

    </div>
  );
};