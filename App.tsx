import React, { useState } from 'react';
import { GamePhase, Player } from './types';
import { SetupPhase } from './components/SetupPhase';
import { WheelPhase } from './components/WheelPhase';
import { GamePhase as Game } from './components/GamePhase';
import { DistributionPhase } from './components/DistributionPhase';
import { GameOverPhase } from './components/GameOverPhase';

const App: React.FC = () => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.SETUP);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentDrink, setCurrentDrink] = useState<string>('');
  
  // Game Flow Handlers
  const handleSetupComplete = (setupPlayers: Player[]) => {
    // Initialize bottle levels to 0
    const initialized = setupPlayers.map(p => ({ ...p, bottleLevel: 0, payout: 0 }));
    setPlayers(initialized);
    setPhase(GamePhase.WHEEL);
  };

  const handleWheelComplete = (drink: string) => {
    setCurrentDrink(drink);
    setPhase(GamePhase.GAME);
  };

  const handleGameFinish = (updatedPlayers: Player[]) => {
    // Merge payout status into master player list
    // AND apply Crash Penalty: +1 Unit for anyone who crashed
    setPlayers(prev => prev.map(p => {
      const update = updatedPlayers.find(up => up.id === p.id);
      if (!update) return p;

      let newBottleLevel = p.bottleLevel;
      // CRASH PENALTY LOGIC
      if (update.status === 'crashed') {
        newBottleLevel = Math.min(10, p.bottleLevel + 1);
      }

      return { 
        ...p, 
        status: update.status, 
        payout: update.payout, 
        bottleLevel: newBottleLevel 
      };
    }));
    setPhase(GamePhase.DISTRIBUTION);
  };

  const handleBottleUpdate = (id: string, newLevel: number) => {
    setPlayers(prev => prev.map(p => 
      p.id === id ? { ...p, bottleLevel: newLevel } : p
    ));
  };

  const handleDistributionComplete = () => {
    // Check for Loser (>= 10 units)
    const loser = players.find(p => p.bottleLevel >= 10);
    
    if (loser) {
      setPhase(GamePhase.GAMEOVER);
    } else {
      // Prepare next round
      setPlayers(prev => prev.map(p => ({
        ...p,
        status: 'waiting',
        payout: 0
      })));
      // DIRECTLY TO GAME (Skip Wheel)
      setPhase(GamePhase.GAME);
    }
  };

  const handleRestart = () => {
    setPlayers([]); // Clear players to restart setup completely
    setPhase(GamePhase.SETUP);
  };

  const getLoser = () => players.find(p => p.bottleLevel >= 10)!;

  return (
    <div className="w-screen h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <main className="flex-1 w-full h-full relative">
        {/* Background Grid Effect */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{ 
               backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', 
               backgroundSize: '40px 40px' 
             }} 
        />

        <div className="relative z-10 w-full h-full flex flex-col">
          {phase === GamePhase.SETUP && (
            <SetupPhase onComplete={handleSetupComplete} />
          )}

          {phase === GamePhase.WHEEL && (
            <WheelPhase onComplete={handleWheelComplete} />
          )}

          {phase === GamePhase.GAME && (
            <Game 
              players={players} 
              drink={currentDrink} 
              onFinish={handleGameFinish} 
            />
          )}

          {phase === GamePhase.DISTRIBUTION && (
            <DistributionPhase 
              players={players} 
              drink={currentDrink}
              onUpdatePlayer={handleBottleUpdate}
              onComplete={handleDistributionComplete} 
            />
          )}

          {phase === GamePhase.GAMEOVER && (
            <GameOverPhase 
               loser={getLoser()} 
               drink={currentDrink} 
               onRestart={handleRestart} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;