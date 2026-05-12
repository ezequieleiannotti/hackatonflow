'use client';

import { useState, useEffect } from 'react';
import HeroSection from './components/HeroSection';
import SurpriseMeModal from './components/SurpriseMeModal';
import LiveNowHighlight from './components/LiveNowHighlight';
import LiveChannelsRow from './components/LiveChannelsRow';
import TrendingBar from './components/TrendingBar';
import ContinueWatching from './components/ContinueWatching';
import CategoryRow from './components/CategoryRow';
import ProfileBar from './components/ProfileBar';
import { 
  MoodOption, 
  LiveContent, 
  WatchHistoryItem, 
  TrendingItem,
  ProfileResponse 
} from '@/lib/types';
import { ContentCategory } from '@/lib/utils/dynamic-categories';
import { mockProfile, mockTrending } from '@/lib/utils/mock-data';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMoods, setActiveMoods] = useState<MoodOption[]>([]);
  const [currentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  
  // State initialized with empty data
  const [profile] = useState<ProfileResponse>(mockProfile);
  const [liveHighlight, setLiveHighlight] = useState<LiveContent | null>(null);
  const [liveChannels, setLiveChannels] = useState<LiveContent[]>([]);
  const [continueWatching, setContinueWatching] = useState<WatchHistoryItem[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [trending] = useState<TrendingItem>(mockTrending);

  // Load initial content with images
  useEffect(() => {
    async function loadContent() {
      try {
        const response = await fetch('/api/content');
        if (response.ok) {
          const data = await response.json();
          setLiveHighlight(data.liveHighlight);
          setLiveChannels(data.liveChannels);
          setContinueWatching(data.continueWatching);
          setCategories(data.categories || []);
        }
      } catch (error) {
        console.error('Error loading content:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadContent();
  }, []);

  const handleSurpriseMeClick = () => {
    setIsModalOpen(true);
  };

  const handleMoodConfirm = async (selectedMoods: MoodOption[]) => {
    setActiveMoods(selectedMoods);
    
    if (selectedMoods.length > 0) {
      try {
        const response = await fetch('/api/content/mood', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            moodIds: selectedMoods.map(m => m.id) 
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setLiveChannels(data.liveChannels);
          setContinueWatching(data.continueWatching);
          setCategories(data.categories || []);
          if (data.liveHighlight) {
            setLiveHighlight(data.liveHighlight);
          }
        }
      } catch (error) {
        console.error('Error loading mood content:', error);
      }
    }
  };

  const handleClearMoods = async () => {
    setActiveMoods([]);
    // Reload default content
    try {
      const response = await fetch('/api/content');
      if (response.ok) {
        const data = await response.json();
        setLiveHighlight(data.liveHighlight);
        setLiveChannels(data.liveChannels);
        setContinueWatching(data.continueWatching);
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error reloading content:', error);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-flow-dark text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">
            <span className="text-flow-accent">● flow</span>
            <span className="bg-flow-accent text-black text-[10px] font-bold px-1.5 py-0.5 rounded-[10px] ml-1.5">
              Mood
            </span>
          </div>
          <div className="text-sm text-flow-gray-400">Cargando contenido...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-flow-dark text-white">
      {/* Navigation */}
      <nav className="bg-[#111] px-6 py-3 flex items-center gap-6 border-b border-flow-gray-100">
        <div className="text-lg font-medium">
          <span className="text-flow-accent">● flow</span>
          <span className="bg-flow-accent text-black text-[10px] font-bold px-1.5 py-0.5 rounded-[10px] ml-1.5">
            Mood
          </span>
        </div>
        <div className="flex gap-5 text-[13px] text-flow-gray-500">
          <span className="text-white border-b-2 border-flow-accent pb-0.5">Para vos</span>
          <div>TV en vivo</div>
          <div>Explorar</div>
          <div>Kids</div>
        </div>
      </nav>

      {/* Hero Section */}
      <HeroSection
        userName={profile.name}
        currentTime={currentTime}
        activeMoods={activeMoods}
        onSurpriseMeClick={handleSurpriseMeClick}
        onClearMoods={handleClearMoods}
      />

      {/* Live TV Section */}
      <div className="px-6 py-4 pb-2">
        <div className="text-sm font-medium mb-1 text-white flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 bg-red-600 rounded-full"></span>
          TV en vivo — ahora para vos
        </div>
        <div className="text-[11px] text-flow-gray-400 mb-2.5">
          FlowAI seleccionó los canales que más mirás a esta hora
        </div>
      </div>

      {liveHighlight && <LiveNowHighlight content={liveHighlight} />}

      <div className="py-3">
        <LiveChannelsRow channels={liveChannels} />
      </div>

      {/* Trending Bar */}
      <TrendingBar content={trending} />

      {/* Continue Watching */}
      <ContinueWatching items={continueWatching} />

      {/* Dynamic Categories */}
      {categories.map((category) => (
        <CategoryRow key={category.id} category={category} />
      ))}

      {/* Profile Bar */}
      <ProfileBar
        userName={profile.name}
        favoriteGenres={profile.favoriteGenres}
        accuracyScore={profile.accuracyScore}
        isNewUser={profile.isNewUser}
      />

      {/* Surprise Me Modal */}
      <SurpriseMeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleMoodConfirm}
      />
    </main>
  );
}
