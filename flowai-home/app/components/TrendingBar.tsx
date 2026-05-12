'use client';

import { TrendingItem } from '@/lib/types';

interface TrendingBarProps {
  content?: TrendingItem;
}

export default function TrendingBar({ content }: TrendingBarProps) {
  if (!content || content.viewerCount < 5000) {
    return null;
  }

  return (
    <div className="bg-[#0d1014] border border-[#2a1a1a] rounded-lg px-3.5 py-2.5 flex items-center gap-2.5 mx-6 my-3">
      <i className="ti ti-trending-up text-red-600 text-base" aria-hidden="true"></i>
      <div className="text-xs text-flow-gray-700">
        Tendencia: <span className="text-flow-accent font-bold">{content.title}</span> — {content.viewerCount.toLocaleString('es-AR')} usuarios mirando el estreno ahora
      </div>
    </div>
  );
}
