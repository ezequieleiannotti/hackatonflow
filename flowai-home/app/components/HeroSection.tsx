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
    <div className="bg-[#0d1a14] px-6 py-7 flex flex-col gap-2 border-b border-[#1a3a2a]">
      <div className="text-xl font-medium text-flow-accent">
        {greeting}, {userName}
      </div>
      <div className="text-[13px] text-flow-gray-500 mb-2">
        Son las {timeString}. Esto es lo que está pasando ahora para vos.
      </div>
      
      {activeMoods && activeMoods.length > 0 && (
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="text-[11px] text-flow-accent">
            Sorprendiendo con: {activeMoods.map(m => `${m.emoji} ${m.label}`).join(', ')}
          </div>
          {onClearMoods && (
            <button
              onClick={onClearMoods}
              className="text-[10px] text-flow-gray-500 hover:text-flow-accent underline"
            >
              Limpiar
            </button>
          )}
        </div>
      )}
      
      <button 
        className="bg-flow-accent text-black border-none px-6 py-2.5 rounded-lg text-[13px] font-bold cursor-pointer mt-2 w-full hover:bg-opacity-90 transition-opacity"
        onClick={onSurpriseMeClick}
      >
        <i className="ti ti-sparkles text-sm align-[-2px] mr-1.5" aria-hidden="true"></i>
        Sorpréndeme
      </button>
    </div>
  );
}
