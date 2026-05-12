'use client';

import { useState, useEffect } from 'react';
import { MoodOption, MOOD_OPTIONS } from '@/lib/types';
import { getMoodStatistics } from '@/lib/utils/surprise-me-engine';

interface SurpriseMeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedMoods: MoodOption[]) => void;
}

export default function SurpriseMeModal({
  isOpen,
  onClose,
  onConfirm,
}: SurpriseMeModalProps) {
  const [selectedMoods, setSelectedMoods] = useState<MoodOption[]>([]);
  const [stats, setStats] = useState<{
    totalMatches: number;
    avgPopularity: number;
  } | null>(null);

  // Update statistics when moods change
  useEffect(() => {
    if (selectedMoods.length > 0) {
      const moodStats = getMoodStatistics(selectedMoods);
      setStats({
        totalMatches: moodStats.totalMatches,
        avgPopularity: Math.round(moodStats.avgPopularity),
      });
    } else {
      setStats(null);
    }
  }, [selectedMoods]);

  if (!isOpen) return null;

  const handleMoodToggle = (mood: MoodOption) => {
    if (selectedMoods.find(m => m.id === mood.id)) {
      // Deselect
      setSelectedMoods(selectedMoods.filter(m => m.id !== mood.id));
    } else {
      // Select (if under limit)
      if (selectedMoods.length < 3) {
        setSelectedMoods([...selectedMoods, mood]);
      }
    }
  };

  const handleConfirm = () => {
    if (selectedMoods.length > 0) {
      onConfirm(selectedMoods);
      setSelectedMoods([]);
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedMoods([]);
    onClose();
  };

  const isSelected = (moodId: string) => selectedMoods.some(m => m.id === moodId);
  const isDisabled = (moodId: string) => selectedMoods.length >= 3 && !isSelected(moodId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#111] rounded-2xl max-w-md w-full p-6 relative">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-flow-gray-500 hover:text-white text-2xl leading-none"
        >
          ×
        </button>

        <h2 className="text-xl font-bold text-flow-accent mb-2">
          ¿Para qué estás hoy?
        </h2>
        <p className="text-sm text-flow-gray-500 mb-4">
          Elegí hasta 3 opciones para personalizar tu experiencia
        </p>

        {/* Statistics Display */}
        {stats && stats.totalMatches > 0 && (
          <div className="mb-4 p-3 bg-flow-accent bg-opacity-10 rounded-lg border border-flow-accent border-opacity-30">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-flow-accent font-semibold">
                  {stats.totalMatches} títulos disponibles
                </span>
                {stats.avgPopularity >= 70 && (
                  <span className="text-flow-gray-400">
                    · 🔥 Contenido popular
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {selectedMoods.length >= 3 && (
          <div className="text-xs text-flow-accent mb-3 bg-flow-accent bg-opacity-10 px-3 py-2 rounded">
            Máximo 3 opciones
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 mb-6 max-h-[400px] overflow-y-auto">
          {MOOD_OPTIONS.map((mood) => (
            <button
              key={mood.id}
              onClick={() => handleMoodToggle(mood)}
              disabled={isDisabled(mood.id)}
              className={`
                text-left px-4 py-3 rounded-lg border transition-all
                ${isSelected(mood.id)
                  ? 'bg-flow-accent bg-opacity-20 border-flow-accent text-white'
                  : isDisabled(mood.id)
                  ? 'bg-flow-gray-100 border-flow-gray-100 text-flow-gray-400 cursor-not-allowed opacity-50'
                  : 'bg-flow-gray-100 border-flow-gray-100 text-white hover:border-flow-accent'
                }
              `}
            >
              <span className="text-lg mr-2">{mood.emoji}</span>
              <span className="text-sm">{mood.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleConfirm}
          disabled={selectedMoods.length === 0}
          className={`
            w-full py-3 rounded-lg font-bold text-sm transition-all
            ${selectedMoods.length > 0
              ? 'bg-flow-accent text-black hover:bg-opacity-90 cursor-pointer'
              : 'bg-flow-gray-200 text-flow-gray-500 cursor-not-allowed'
            }
          `}
        >
          <i className="ti ti-sparkles mr-2" aria-hidden="true"></i>
          Dejate sorprender
        </button>
      </div>
    </div>
  );
}
