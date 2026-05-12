'use client';

import { useEffect, useState } from 'react';
import { MoodOption } from '@/lib/types';

interface HeroSectionProps {
  userName: string;
  currentTime: Date;
  activeMoods?: MoodOption[];
  onSurpriseMeClick: () => void;
  onClearMoods?: () => void;
}

export default function HeroSection({
  userName,
  currentTime,
  activeMoods,
  onSurpriseMeClick,
  onClearMoods,
}: HeroSectionProps) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const hour = currentTime.getHours();
  const greeting = 
    hour < 12 ? 'Buenos días' :
    hour < 18 ? 'Buenas tardes' : 'Buenas noches';
  
  const timeString = mounted 
    ? currentTime.toLocaleTimeString('es-AR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    : '00:00';

  return (
    <div className="bg-[#0d1a14] px-6 py-5 border-b border-[#1a3a2a]">
      {/* Header con saludo y botón en la misma línea */}
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex-1 min-w-0">
          <div className="text-lg font-medium text-flow-accent mb-0.5">
            {greeting}, {userName}
          </div>
          <div className="text-[11px] text-flow-gray-500">
            Son las {timeString}. Esto es lo que está pasando ahora para vos.
          </div>
        </div>
        
        {/* Botón Sorpréndeme compacto */}
        <button 
          className="bg-flow-accent text-black border-none px-4 py-2 rounded-lg text-[12px] font-bold cursor-pointer hover:bg-opacity-90 transition-opacity flex items-center gap-1.5 flex-shrink-0"
          onClick={onSurpriseMeClick}
        >
          <span className="text-base">✨</span>
          <span>Sorpréndeme</span>
        </button>
      </div>
      
      {/* Moods activos (si hay) */}
      {activeMoods && activeMoods.length > 0 && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#1a3a2a]">
          <div className="flex-1 flex items-center gap-2 flex-wrap">
            {activeMoods.map((mood, index) => (
              <span 
                key={mood.id}
                className="inline-flex items-center gap-1 bg-flow-accent bg-opacity-10 text-flow-accent text-[11px] px-2 py-1 rounded-md"
              >
                <span>{mood.emoji}</span>
                <span>{mood.label}</span>
              </span>
            ))}
          </div>
          {onClearMoods && (
            <button
              onClick={onClearMoods}
              className="text-[11px] text-flow-gray-500 hover:text-flow-accent transition-colors flex items-center gap-1 flex-shrink-0"
            >
              <span>✕</span>
              <span>Limpiar</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
