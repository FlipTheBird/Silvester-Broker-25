import React from 'react';
import { Player } from '../types';
import { Bottle } from './ui/Bottle';
import { NeonButton } from './ui/NeonButton';
import { Skull, RefreshCw } from 'lucide-react';

interface GameOverPhaseProps {
  loser: Player;
  drink: string;
  onRestart: () => void;
}

export const GameOverPhase: React.FC<GameOverPhaseProps> = ({ loser, drink, onRestart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-full w-full bg-red-950/30 p-8 space-y-8 animate-in zoom-in duration-500">
      
      <div className="text-center space-y-4">
        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-900 drop-shadow-[0_0_30px_rgba(220,38,38,0.8)]">
          GAME OVER
        </h1>
        <div className="inline-flex items-center gap-2 bg-red-900 px-6 py-2 rounded-full text-red-200 font-bold animate-pulse">
           <Skull />
           <span>FLASCHE ÜBERGELAUFEN</span>
           <Skull />
        </div>
      </div>

      <div className="scale-150 py-10">
        <Bottle 
          level={10} 
          color={loser.color} 
          name={loser.name} 
        />
      </div>

      <div className="text-center bg-slate-900/90 p-8 rounded-3xl border-2 border-red-500 shadow-2xl max-w-lg w-full">
         <h2 className="text-2xl text-slate-400 font-bold mb-2">VERLIERER</h2>
         <div className="text-4xl font-black text-white mb-6 underline decoration-red-500">{loser.name}</div>
         
         <p className="text-xl text-slate-300 mb-2">Muss die Flasche leeren:</p>
         <div className="text-3xl font-black text-yellow-400 glow-text uppercase border-4 border-yellow-600 p-4 rounded-xl">
           {drink}
         </div>
      </div>

      <NeonButton onClick={onRestart} size="lg" className="mt-8">
        <RefreshCw className="mr-2" /> NEUES SPIEL
      </NeonButton>

    </div>
  );
};