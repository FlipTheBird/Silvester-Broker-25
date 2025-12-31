import React from 'react';
import { NEWS_TICKER } from '../constants';
import { AlertTriangle } from 'lucide-react';

interface NewsTickerProps {
  overrideMessage?: string | null;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({ overrideMessage }) => {
  // Duplicate the array to ensure smooth infinite scroll
  const items = [...NEWS_TICKER, ...NEWS_TICKER];

  return (
    <div className="w-full bg-slate-900 border-b border-slate-700 h-10 flex items-center overflow-hidden relative z-30">
      <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-slate-900 to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-slate-900 to-transparent z-10" />
      
      {overrideMessage ? (
        <div className="w-full h-full flex items-center justify-center bg-red-900/80 animate-in fade-in slide-in-from-top duration-300 absolute inset-0 z-20">
          <AlertTriangle className="text-yellow-400 w-5 h-5 mr-3 animate-pulse" />
          <span className="text-white font-black uppercase tracking-widest text-sm md:text-base animate-pulse">
            BREAKING: {overrideMessage}
          </span>
          <AlertTriangle className="text-yellow-400 w-5 h-5 ml-3 animate-pulse" />
        </div>
      ) : (
        <div className="flex whitespace-nowrap animate-[ticker_30s_linear_infinite]">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center mx-8">
              <span className="text-green-500 mr-2">▲</span>
              <span className="text-slate-300 font-mono uppercase text-sm tracking-wider">
                {item}
              </span>
            </div>
          ))}
        </div>
      )}
      
      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};