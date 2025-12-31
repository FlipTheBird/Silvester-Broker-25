import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Player } from '../types';
import { NewsTicker } from './NewsTicker';
import { NeonButton } from './ui/NeonButton';
import { Bottle } from './ui/Bottle';
import { COLORS } from '../constants';
import { Skull, Droplets, Martini } from 'lucide-react';

interface GamePhaseProps {
  players: Player[];
  drink: string;
  onFinish: (updatedPlayers: Player[], finalMultiplier: number) => void;
}

// TUNING CONSTANTS
const COUNTDOWN_SECONDS = 3;
const FLAT_PHASE_MS = 2000;
const GROWTH_K = 0.00015; 
const MAX_MULTIPLIER = 9.00; 
const MAX_CHART_HISTORY = 200;

export const GamePhase: React.FC<GamePhaseProps> = ({ players: initialPlayers, drink, onFinish }) => {
  // Game State
  const [status, setStatus] = useState<'COUNTDOWN' | 'RUNNING' | 'CRASHED'>('COUNTDOWN');
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  
  const [players, setPlayers] = useState<Player[]>(
    initialPlayers.map(p => ({ ...p, status: 'playing', payout: 0 }))
  );
  
  const [multiplier, setMultiplier] = useState(1.00);
  const [chartData, setChartData] = useState<{ time: number; value: number }[]>([{ time: 0, value: 1.00 }]);
  
  // HUD Messages
  const [latestCashOut, setLatestCashOut] = useState<{ name: string; value: number; } | null>(null);
  const [tickerMsg, setTickerMsg] = useState<string | null>(null);

  // Refs
  const playersRef = useRef(players);
  const crashPointRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const hasFinishedRef = useRef(false);
  const noiseRef = useRef<number>(0);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  // 1. Initialize Crash Point
  useEffect(() => {
    const r = Math.random();
    let crash = 1.0;
    
    if (r < 0.30) {
      crash = 1.1 + (Math.random() * 1.9); 
    } else if (r < 0.70) {
      crash = 3.0 + (Math.random() * 3.0); 
    } else {
      crash = 6.0 + (Math.random() * 3.0); 
    }
    
    if (crash > MAX_MULTIPLIER) crash = MAX_MULTIPLIER;
    if (crash < 1.0) crash = 1.0;
    if (Math.random() < 0.05) crash = 1.0;
    
    crashPointRef.current = crash;
    console.log("PLANNED CRASH:", crash.toFixed(2));
  }, []);

  // 2. Countdown Logic
  useEffect(() => {
    if (status === 'COUNTDOWN') {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setStatus('RUNNING');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [status]);

  // 3. Main Physics Loop
  useEffect(() => {
    if (status !== 'RUNNING') return;

    startTimeRef.current = Date.now();

    const updateGame = () => {
      if (hasFinishedRef.current) return;

      const now = Date.now();
      const totalElapsed = now - startTimeRef.current;
      let displayValue = 1.00;
      let baseTrend = 1.00;

      if (totalElapsed < FLAT_PHASE_MS) {
        displayValue = 1.00;
        noiseRef.current = 0;
      } else {
        const activeTime = totalElapsed - FLAT_PHASE_MS;
        baseTrend = Math.exp(GROWTH_K * activeTime);
        if (baseTrend > MAX_MULTIPLIER) baseTrend = MAX_MULTIPLIER;

        if (baseTrend > 3.0 && baseTrend < 3.05) setTickerMsg("Hohe Füllmenge erwartet!");
        if (baseTrend > 6.0 && baseTrend < 6.05) setTickerMsg("GEFÄHRLICHE ZONE!");
        if (baseTrend >= 8.5) setTickerMsg("MAXIMALE KAPAZITÄT GLEICH ERREICHT!");

        const noiseDelta = (Math.random() - 0.48) * 0.005; 
        noiseRef.current += noiseDelta;
        if (noiseRef.current > 0.05) noiseRef.current = 0.05;
        if (noiseRef.current < -0.05) noiseRef.current = -0.05;

        displayValue = baseTrend * (1 + noiseRef.current);
        if (displayValue < 1.00) displayValue = 1.00;
        if (displayValue > MAX_MULTIPLIER) displayValue = MAX_MULTIPLIER;

        if (baseTrend >= crashPointRef.current) {
          triggerCrash(crashPointRef.current);
          return;
        }
      }

      setMultiplier(displayValue);

      setChartData(prev => {
        const newData = [...prev, { time: totalElapsed, value: displayValue }];
        if (newData.length > MAX_CHART_HISTORY) {
            return newData.slice(newData.length - MAX_CHART_HISTORY);
        }
        return newData;
      });

      requestRef.current = requestAnimationFrame(updateGame);
    };

    requestRef.current = requestAnimationFrame(updateGame);
    return () => cancelAnimationFrame(requestRef.current);
  }, [status]);

  const triggerCrash = (finalValue: number) => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    if (requestRef.current) cancelAnimationFrame(requestRef.current);

    setStatus('CRASHED');
    setMultiplier(finalValue);
    setTickerMsg("CRASH! ALLE NOCH IM MARKT ERHALTEN +1 STRAFE!");

    const updatedPlayers = playersRef.current.map(p => {
      if (p.status === 'playing') {
        return { ...p, status: 'crashed' as const, payout: 0 };
      }
      return p;
    });
    setPlayers(updatedPlayers);

    setTimeout(() => {
      onFinish(updatedPlayers, finalValue);
    }, 4000); 
  };

  const cashOut = (playerId: string) => {
    if (status !== 'RUNNING' || hasFinishedRef.current) return;

    const player = players.find(p => p.id === playerId);
    if (player && player.status === 'playing') {
      const payout = multiplier; 

      setLatestCashOut({ name: player.name, value: payout });
      setTimeout(() => setLatestCashOut(null), 2000);

      setPlayers(prev => prev.map(p => {
        if (p.id === playerId) {
          return { ...p, status: 'cashed_out', payout };
        }
        return p;
      }));
    }
  };

  // Split players for layout (Left side / Right side)
  const leftPlayers = players.filter((_, i) => i % 2 === 0);
  const rightPlayers = players.filter((_, i) => i % 2 !== 0);

  return (
    <div className={`flex flex-col h-screen w-screen bg-slate-900 overflow-hidden relative font-mono ${status === 'CRASHED' ? 'animate-[shake_0.5s_cubic-bezier(.36,.07,.19,.97)_both]' : ''}`}>
      {/* 1. TOP BAR: Ticker + Drink Display */}
      <div className="flex-none z-50">
        <NewsTicker overrideMessage={tickerMsg} />
      </div>

      {/* 2. MAIN GAME AREA */}
      <div className="flex-1 flex flex-row relative min-h-0 w-full">
        
        {/* Left Bottles (Player 1 & 3) */}
        <div className="w-40 flex flex-col justify-center items-center gap-8 p-4 bg-gradient-to-r from-slate-900 via-slate-900/50 to-transparent z-10 border-r border-white/5">
           {leftPlayers.map(p => (
              <div key={p.id} className="scale-90 origin-center transition-transform hover:scale-100">
                 <Bottle name={p.name} color={p.color} level={p.bottleLevel} className="shadow-2xl" />
              </div>
           ))}
        </div>

        {/* Center Graph Area */}
        <div className="flex-1 relative flex flex-col">
            
           {/* Active Drink Overlay (Top Right of Center) */}
           <div className="absolute top-4 right-4 z-40">
              <div className="bg-slate-800/80 border border-yellow-500/30 px-4 py-2 rounded-lg backdrop-blur-md shadow-xl flex items-center gap-3">
                 <div className="bg-yellow-500/20 p-1.5 rounded-md">
                   <Martini className="text-yellow-500 w-4 h-4" />
                 </div>
                 <div>
                   <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-none mb-1">Einsatz</div>
                   <div className="text-base font-black text-white glow-text leading-none">{drink}</div>
                 </div>
              </div>
           </div>

           {/* The Graph */}
           <div className="absolute inset-0 z-0">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <defs>
                   <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor={status === 'CRASHED' ? '#ef4444' : '#22c55e'} stopOpacity={0.3}/>
                     <stop offset="95%" stopColor={status === 'CRASHED' ? '#ef4444' : '#22c55e'} stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                 <YAxis domain={[0, 10]} hide /> 
                 <XAxis dataKey="time" hide type="number" domain={['dataMin', 'dataMax']} />
                 <Area 
                   type="monotone" 
                   dataKey="value" 
                   stroke={status === 'CRASHED' ? '#ef4444' : '#22c55e'} 
                   strokeWidth={3}
                   fillOpacity={1} 
                   fill="url(#colorValue)" 
                   isAnimationActive={false}
                 />
               </AreaChart>
             </ResponsiveContainer>
           </div>

           {/* Center HUD */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center z-10 pointer-events-none w-full px-4">
             <div className="flex flex-col items-center">
               <div className={`text-8xl md:text-9xl font-black tabular-nums tracking-tighter leading-none drop-shadow-2xl ${status === 'CRASHED' ? 'text-red-500' : 'text-white'}`}>
                  {status === 'CRASHED' ? 'CRASH' : (
                    <span className="flex items-center gap-2">
                      {multiplier.toFixed(2)}
                    </span>
                  )}
               </div>
               {status !== 'CRASHED' && (
                 <div className="mt-2 bg-slate-800/80 px-4 py-1 rounded-full border border-blue-500 text-blue-300 font-bold text-sm uppercase tracking-widest">
                   Einheiten
                 </div>
               )}
             </div>

             {/* Cashout Notification */}
             {latestCashOut && status !== 'CRASHED' && (
                <div className="mt-8 animate-in zoom-in slide-in-from-bottom-5 duration-300 bg-green-600 px-6 py-3 rounded-xl shadow-[0_0_30px_rgba(34,197,94,0.5)] inline-flex items-center gap-3">
                   <Droplets className="text-white animate-bounce" />
                   <div>
                     <div className="font-black text-lg uppercase text-white">{latestCashOut.name}</div>
                     <div className="text-white font-bold text-sm">GESICHERT: {latestCashOut.value.toFixed(2)}</div>
                   </div>
                </div>
             )}
           </div>

        </div>

        {/* Right Bottles (Player 2 & 4) */}
        <div className="w-40 flex flex-col justify-center items-center gap-8 p-4 bg-gradient-to-l from-slate-900 via-slate-900/50 to-transparent z-10 border-l border-white/5">
           {rightPlayers.map(p => (
              <div key={p.id} className="scale-90 origin-center transition-transform hover:scale-100">
                 <Bottle name={p.name} color={p.color} level={p.bottleLevel} className="shadow-2xl" />
              </div>
           ))}
        </div>

      </div>

      {/* 3. BOTTOM BUTTONS (Pinned & Safe Area) */}
      <div className="flex-none bg-slate-900/80 backdrop-blur-md border-t border-slate-700 pb-[env(safe-area-inset-bottom)] pt-4 px-4 z-50">
         <div className="grid grid-cols-4 gap-4 h-24 md:h-32 w-full max-w-[95vw] mx-auto mb-2">
            {players.map((player) => {
              const isPlaying = player.status === 'playing';
              const isCashed = player.status === 'cashed_out';
              const isCrashedState = player.status === 'crashed';

              return (
                <NeonButton
                  key={player.id}
                  onClick={() => cashOut(player.id)}
                  color={player.color}
                  disabled={!isPlaying || status !== 'RUNNING'}
                  size="xl"
                  className={`
                    flex flex-col items-center justify-center p-2 transition-all duration-200 h-full w-full relative overflow-hidden
                    ${isCashed ? 'opacity-80 bg-slate-900 border-green-500' : ''}
                    ${isCrashedState ? 'bg-red-900/30 border-red-600 text-red-500' : ''}
                    ${isPlaying && status === 'RUNNING' ? 'hover:-translate-y-1 border-4 border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]' : ''}
                  `}
                >
                  {/* Status Overlay */}
                  {isCrashedState && <div className="absolute inset-0 bg-red-500/10 animate-pulse" />}
                  {isCashed && <div className="absolute inset-0 bg-green-500/10" />}

                  <span className="text-lg md:text-xl font-bold tracking-widest z-10 truncate w-full text-center leading-tight mb-1">{player.name}</span>
                  
                  {isPlaying && status === 'RUNNING' && (
                    <span className="text-2xl md:text-4xl font-black animate-pulse z-10 text-white">STOP</span>
                  )}
                  
                  {isCashed && (
                    <div className="flex flex-col items-center z-10 text-green-400">
                      <span className="text-2xl font-black leading-none">{player.payout.toFixed(2)}</span>
                    </div>
                  )}

                  {isCrashedState && (
                     <Skull className="w-8 h-8 z-10" />
                  )}
                </NeonButton>
              );
            })}
         </div>
      </div>
    </div>
  );
};