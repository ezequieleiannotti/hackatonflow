'use client';

import { WatchHistoryItem } from '@/lib/types';
import ContentCard from './ContentCard';

interface ContinueWatchingProps {
  items: WatchHistoryItem[];
}

export default function ContinueWatching({ items }: ContinueWatchingProps) {
  if (items.length === 0) {
    return null; // Hide section if no incomplete content
  }

  return (
    <div className="px-6 py-4">
      <div className="text-sm font-medium mb-1 text-white">Seguí viendo</div>
      <div className="text-[11px] text-flow-gray-400 mb-2.5">Donde lo dejaste</div>
      
      <div className="flex gap-2.5 overflow-x-auto scrollbar-hide">
        {items.map((item) => (
          <div key={item.id} className="flex-shrink-0">
            <ContentCard
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              contentType={item.contentType}
              progressPercentage={item.progressPercentage}
              remainingMinutes={item.remainingMinutes}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
