import React, { useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { ArrowDown, Edit2, Play, Save, Trash2, Plus } from 'lucide-react';
import { DEFAULT_DRINKS } from '../constants';
import { DrinkType, PlayerColor } from '../types';
import { NeonButton } from './ui/NeonButton';

interface WheelPhaseProps {
  onComplete: (selectedDrink: string) => void;
}

export const WheelPhase: React.FC<WheelPhaseProps> = ({ onComplete }) => {
  const [drinks, setDrinks] = useState<DrinkType[]>(DEFAULT_DRINKS);
  const [isEditing, setIsEditing] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newDrinkValue, setNewDrinkValue] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [selectedResult, setSelectedResult] = useState<string | null>(null);
  
  const controls = useAnimation();

  // Colors for wheel segments
  const segmentColors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#d946ef', '#f43f5e'];

  const handleEdit = (index: number) => {
    setEditIndex(index);
    setEditValue(drinks[index]);
    setIsEditing(true);
  };

  const saveEdit = () => {
    if (editIndex !== null && editValue.trim()) {
      const newDrinks = [...drinks];
      newDrinks[editIndex] = editValue.trim();
      setDrinks(newDrinks);
      setIsEditing(false);
      setEditIndex(null);
    }
  };

  const removeDrink = (index: number) => {
    if (drinks.length <= 2) return; // Minimum 2 items
    const newDrinks = drinks.filter((_, i) => i !== index);
    setDrinks(newDrinks);
  };

  const addNewDrink = () => {
    if (newDrinkValue.trim()) {
      setDrinks([...drinks, newDrinkValue.trim()]);
      setNewDrinkValue('');
    }
  };

  const spinWheel = async () => {
    if (spinning) return;
    setSpinning(true);
    setSelectedResult(null);

    // Random rotation between 5 and 10 full spins
    const randomOffset = Math.random() * 360;
    const totalRotation = 1800 + 1800 * Math.random() + randomOffset;
    
    await controls.start({
      rotate: totalRotation,
      transition: { duration: 4, type: "spring", damping: 50, stiffness: 50 } 
    });

    const normalizedRotation = totalRotation % 360;
    const sliceSize = 360 / drinks.length;
    
    // Calculate winning index based on rotation correction
    const effectiveAngle = (360 - normalizedRotation) % 360;
    const winningIndex = Math.floor(effectiveAngle / sliceSize);
    
    const result = drinks[winningIndex];
    setSelectedResult(result);
    setSpinning(false);
  };

  const continueToGame = () => {
    if (selectedResult) {
      onComplete(selectedResult);
    }
  };

  // Generate SVG Path for slices
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full w-full max-w-5xl mx-auto p-4 relative">
      <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-500 mb-6 uppercase tracking-widest drop-shadow-sm">
        Was wird getrunken?
      </h2>

      <div className="flex flex-col md:flex-row items-center gap-12 w-full justify-center">
        
        {/* The Wheel */}
        <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px]">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
            <ArrowDown size={48} fill="white" />
          </div>

          <motion.div 
            className="w-full h-full rounded-full border-4 border-slate-700 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative bg-slate-800"
            animate={controls}
            style={{ originX: 0.5, originY: 0.5 }}
          >
             <svg viewBox="-1 -1 2 2" className="w-full h-full transform -rotate-90">
                {drinks.map((drink, i) => {
                  const startAngle = i / drinks.length;
                  const endAngle = (i + 1) / drinks.length;
                  const [startX, startY] = getCoordinatesForPercent(startAngle);
                  const [endX, endY] = getCoordinatesForPercent(endAngle);
                  const largeArcFlag = 1 / drinks.length > 0.5 ? 1 : 0;
                  const pathData = [
                    `M 0 0`,
                    `L ${startX} ${startY}`,
                    `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                    `Z`
                  ].join(' ');

                  return (
                    <path 
                      key={i} 
                      d={pathData} 
                      fill={segmentColors[i % segmentColors.length]} 
                      stroke="#0f172a" 
                      strokeWidth="0.01" 
                    />
                  );
                })}
             </svg>
             
             {/* Text Labels Overlay */}
             {drinks.map((drink, i) => {
                const angle = (i * (360 / drinks.length)) + (360 / drinks.length / 2);
                return (
                  <div
                    key={i}
                    className="absolute top-1/2 left-1/2 w-1/2 h-4 origin-left flex items-center"
                    style={{ transform: `rotate(${angle - 90}deg)` }}
                  >
                    <span className="text-white font-bold text-sm md:text-base drop-shadow-md ml-8 truncate max-w-[120px]">
                      {drink}
                    </span>
                  </div>
                )
             })}
          </motion.div>
          
          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-slate-900 rounded-full border-4 border-slate-600 z-10 flex items-center justify-center shadow-xl">
             <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4 w-full md:w-auto min-w-[300px]">
          <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm shadow-xl">
            <h3 className="text-slate-400 uppercase text-xs font-bold mb-4 flex justify-between">
              Drink Liste 
              <span className="text-slate-600">({drinks.length} Items)</span>
            </h3>
            
            {/* List */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto no-scrollbar mb-4">
              {drinks.map((d, i) => (
                 <div key={i} className="flex items-center justify-between group bg-slate-900/50 p-2 rounded border border-slate-700/50 hover:border-slate-500 transition-colors">
                    {isEditing && editIndex === i ? (
                      <div className="flex gap-2 w-full">
                         <input 
                           autoFocus
                           className="bg-slate-900 border border-blue-500 rounded px-2 py-1 text-sm w-full outline-none text-white"
                           value={editValue}
                           onChange={(e) => setEditValue(e.target.value)}
                           onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                         />
                         <button onClick={saveEdit}><Save size={16} className="text-green-500" /></button>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono text-slate-200 text-sm truncate max-w-[150px]">{d}</span>
                        {!spinning && !selectedResult && (
                          <div className="flex items-center gap-2">
                             <button onClick={() => handleEdit(i)} className="text-slate-500 hover:text-blue-400 transition-colors">
                               <Edit2 size={14} />
                             </button>
                             <button 
                               onClick={() => removeDrink(i)} 
                               disabled={drinks.length <= 2}
                               className={`text-slate-500 transition-colors ${drinks.length <= 2 ? 'opacity-30 cursor-not-allowed' : 'hover:text-red-500'}`}
                             >
                               <Trash2 size={14} />
                             </button>
                          </div>
                        )}
                      </>
                    )}
                 </div>
              ))}
            </div>

            {/* Add New Input */}
            {!spinning && !selectedResult && (
               <div className="flex gap-2 mt-2 border-t border-slate-700 pt-4">
                  <input 
                    placeholder="Neuer Drink..."
                    value={newDrinkValue}
                    onChange={(e) => setNewDrinkValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addNewDrink()}
                    className="bg-slate-900 border border-slate-600 rounded px-3 py-2 text-sm w-full outline-none focus:border-blue-500"
                  />
                  <button 
                    onClick={addNewDrink}
                    disabled={!newDrinkValue.trim()}
                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded p-2 transition-colors"
                  >
                    <Plus size={18} />
                  </button>
               </div>
            )}
          </div>

          {!selectedResult ? (
            <NeonButton onClick={spinWheel} disabled={spinning || isEditing} size="lg" className="w-full">
              {spinning ? 'DREHT...' : 'DREHEN!'}
            </NeonButton>
          ) : (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 border border-green-500/50 p-4 rounded-xl text-center shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                   <p className="text-sm text-green-300 uppercase mb-1">Getränk der Session</p>
                   <p className="text-3xl font-black text-white glow-text">{selectedResult}</p>
                </div>
                <NeonButton onClick={continueToGame} size="lg" className="w-full" color={PlayerColor.GREEN}>
                   <Play className="inline mr-2" /> SPIEL STARTEN
                </NeonButton>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};