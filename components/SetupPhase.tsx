import React, { useState } from 'react';
import { Users, Plus, Play, Trash2 } from 'lucide-react';
import { Player, PlayerColor } from '../types';
import { COLORS } from '../constants';
import { NeonButton } from './ui/NeonButton';

interface SetupPhaseProps {
  onComplete: (players: Player[]) => void;
}

export const SetupPhase: React.FC<SetupPhaseProps> = ({ onComplete }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newName, setNewName] = useState('');
  const [selectedColor, setSelectedColor] = useState<PlayerColor>(PlayerColor.GREEN);

  // Available colors filter
  const availableColors = Object.values(PlayerColor).filter(
    c => !players.some(p => p.color === c)
  );

  const addPlayer = () => {
    if (!newName.trim()) return;
    
    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: newName.trim().toUpperCase(),
      color: selectedColor,
      status: 'waiting',
      payout: 0,
      bottleLevel: 0
    };

    setPlayers([...players, newPlayer]);
    setNewName('');
    
    // Auto-select next available color
    const remaining = availableColors.filter(c => c !== selectedColor);
    if (remaining.length > 0) {
      setSelectedColor(remaining[0]);
    }
  };

  const removePlayer = (id: string) => {
    const updated = players.filter(p => p.id !== id);
    setPlayers(updated);
    // Reset color availability logic is handled by render, 
    // but we might want to ensure selectedColor is valid if we just freed one up.
  };

  const handleStart = () => {
    if (players.length >= 2) {
      onComplete(players);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full w-full max-w-4xl mx-auto p-6 space-y-8">
      
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">
          SILVESTER BROKER
        </h1>
        <p className="text-slate-400 text-lg uppercase tracking-widest">Setup Phase</p>
      </div>

      {/* Input Section */}
      <div className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
          <div className="flex-1 w-full">
            <label className="block text-slate-400 text-xs uppercase mb-1 font-bold">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && players.length < 4 && addPlayer()}
              maxLength={10}
              placeholder="PLAYER NAME"
              className="w-full bg-slate-900 border border-slate-600 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-bold tracking-wider"
              disabled={players.length >= 4}
            />
          </div>

          <div className="w-full md:w-auto">
             <label className="block text-slate-400 text-xs uppercase mb-1 font-bold">Farbe</label>
             <div className="flex gap-2">
                {Object.values(PlayerColor).map((color) => {
                  const isTaken = players.some(p => p.color === color);
                  const isSelected = selectedColor === color;
                  const config = COLORS[color];
                  
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      disabled={isTaken}
                      className={`
                        w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center
                        ${isTaken ? 'opacity-20 cursor-not-allowed border-slate-600 bg-transparent' : ''}
                        ${isSelected ? `${config.border} ${config.bg} shadow-[0_0_15px_currentColor] scale-110` : 'border-slate-600 bg-slate-800 hover:border-slate-400'}
                      `}
                    >
                      {isSelected && <div className="w-3 h-3 bg-white rounded-full animate-pulse" />}
                    </button>
                  );
                })}
             </div>
          </div>

          <NeonButton 
            onClick={addPlayer} 
            disabled={!newName.trim() || players.length >= 4}
            className="w-full md:w-auto whitespace-nowrap"
          >
            <Plus className="w-5 h-5 mr-2" /> Hinzufügen
          </NeonButton>
        </div>
      </div>

      {/* Player List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {players.map((player) => (
          <div 
            key={player.id}
            className={`flex items-center justify-between p-4 rounded-xl border bg-slate-900/80 ${COLORS[player.color].border} shadow-[0_0_10px_rgba(0,0,0,0.5)]`}
          >
            <div className="flex items-center gap-3">
              <Users className={`${COLORS[player.color].text}`} />
              <span className={`text-xl font-bold ${COLORS[player.color].text}`}>{player.name}</span>
            </div>
            <button 
              onClick={() => removePlayer(player.id)}
              className="text-slate-500 hover:text-red-500 transition-colors p-2"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
        
        {players.length === 0 && (
          <div className="col-span-full py-8 text-center text-slate-600 italic border-2 border-dashed border-slate-700 rounded-xl">
            Füge mindestens 2 Spieler hinzu...
          </div>
        )}
      </div>

      <div className="mt-8">
        <NeonButton 
          onClick={handleStart} 
          disabled={players.length < 2}
          size="lg"
          className="w-full md:w-96"
        >
          <Play className="w-6 h-6 mr-2 fill-current" /> SPIEL STARTEN
        </NeonButton>
      </div>

    </div>
  );
};