'use client';

import { ContentCategory } from '@/lib/utils/dynamic-categories';
import ContentCard from './ContentCard';
import { LiveContent, RecommendedItem } from '@/lib/types';

interface CategoryRowProps {
  category: ContentCategory;
}

export default function CategoryRow({ category }: CategoryRowProps) {
  const isLiveContent = (item: LiveContent | RecommendedItem): item is LiveContent => {
    return 'isLive' in item;
  };

  return (
    <div className="py-4">
      {/* Category Header */}
      <div className="px-6 mb-3">
        <h2 className="text-base font-medium text-white mb-0.5">
          {category.title}
        </h2>
        {category.subtitle && (
          <p className="text-[11px] text-flow-gray-400">
            {category.subtitle}
          </p>
        )}
      </div>

      {/* Content Row */}
      <div className="px-6">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {category.items.map((item) => {
            if (isLiveContent(item)) {
              // Live content card
              return (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-[280px] bg-flow-gray-100 rounded-lg overflow-hidden hover:bg-flow-gray-200 transition-colors cursor-pointer"
                >
                  <div className="relative aspect-video">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 bg-white rounded-full"></span>
                      EN VIVO
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-1">
                      {item.channelLogo && (
                        <img
                          src={item.channelLogo}
                          alt={item.channelName}
                          className="h-4 object-contain"
                        />
                      )}
                      <span className="text-xs text-flow-gray-400">
                        {item.channelName}
                      </span>
                    </div>
                    <h3 className="text-sm font-medium text-white mb-1 line-clamp-1">
                      {item.currentProgram}
                    </h3>
                    <p className="text-[11px] text-flow-gray-400 mb-2">
                      {item.timeSlot}
                    </p>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-flow-gray-500">
                        {item.viewerCount.toLocaleString()} viendo
                      </span>
                      <span className="text-flow-accent">{item.explanation}</span>
                    </div>
                  </div>
                </div>
              );
            } else {
              // Regular content card
              return (
                <div key={item.id} className="flex-shrink-0">
                  <ContentCard
                    id={item.id}
                    title={item.title}
                    thumbnailUrl={item.thumbnailUrl}
                    explanation={item.explanation}
                    matchPercentage={item.matchPercentage}
                    contentType={item.contentType}
                  />
                </div>
              );
            }
          })}
        </div>
      </div>
    </div>
  );
}
