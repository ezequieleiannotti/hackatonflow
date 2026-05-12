'use client';

import { LiveContent } from '@/lib/types';

interface LiveNowHighlightProps {
  content: LiveContent;
}

export default function LiveNowHighlight({ content }: LiveNowHighlightProps) {
  return (
    <div className="bg-[#0d0d14] border border-[#1a2a3a] rounded-lg p-4 mx-6 mb-1 flex gap-4 items-center cursor-pointer hover:border-flow-accent transition-colors">
      <div className="w-[110px] h-[70px] bg-[#0d1a2a] rounded-lg flex flex-col items-center justify-center flex-shrink-0 relative">
        <div className="absolute top-1.5 right-1.5 bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded">
          EN VIVO
        </div>
        {content.thumbnailUrl ? (
          <img src={content.thumbnailUrl} alt={content.title} className="w-full h-full object-cover rounded-lg" />
        ) : (
          <i className="ti ti-ball-football text-2xl text-[#4a8aff]" aria-hidden="true"></i>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="text-base font-medium mb-1 text-white">{content.title}</div>
        <div className="text-[11px] text-flow-accent mb-1">{content.explanation}</div>
        <div className="text-[11px] text-flow-gray-500">
          {content.channelName} · {content.timeSlot}
        </div>
        {content.viewerCount && content.viewerCount > 5000 && (
          <div className="text-[11px] text-flow-gray-600 mt-1">
            <span className="text-flow-accent font-bold">
              {content.viewerCount.toLocaleString('es-AR')}
            </span> usuarios mirando ahora
          </div>
        )}
      </div>
    </div>
  );
}
