'use client';

import { RecommendedItem } from '@/lib/types';
import ContentCard from './ContentCard';

interface RecommendedContentProps {
  items: RecommendedItem[];
  sectionTitle: string;
  sectionSubtitle: string;
}

export default function RecommendedContent({
  items,
  sectionTitle,
  sectionSubtitle,
}: RecommendedContentProps) {
  return (
    <div className="px-6 py-4">
      <div className="text-sm font-medium mb-1 text-white">{sectionTitle}</div>
      <div className="text-[11px] text-flow-gray-400 mb-2.5">{sectionSubtitle}</div>
      
      <div className="flex gap-2.5 overflow-x-auto scrollbar-hide">
        {items.map((item) => (
          <div key={item.id} className="flex-shrink-0">
            <ContentCard
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              contentType={item.contentType}
              explanation={item.explanation}
              matchPercentage={item.matchPercentage}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
