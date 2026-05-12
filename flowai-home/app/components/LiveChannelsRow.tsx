'use client';

import { LiveContent } from '@/lib/types';

interface LiveChannelsRowProps {
  channels: LiveContent[];
}

export default function LiveChannelsRow({ channels }: LiveChannelsRowProps) {
  return (
    <div className="flex gap-2.5 overflow-x-auto scrollbar-hide px-6">
      {channels.map((channel) => (
        <div 
          key={channel.id}
          className="min-w-[130px] rounded-lg bg-flow-gray-100 flex-shrink-0 overflow-hidden border border-flow-gray-100 cursor-pointer hover:border-flow-accent transition-colors"
        >
          <div className="h-[70px] bg-flow-gray-100 flex items-center justify-center relative overflow-hidden">
            {channel.thumbnailUrl ? (
              <img 
                src={channel.thumbnailUrl} 
                alt={channel.currentProgram} 
                className="w-full h-full object-cover" 
              />
            ) : channel.channelLogo ? (
              <img 
                src={channel.channelLogo} 
                alt={channel.channelName} 
                className="w-full h-full object-contain p-2" 
              />
            ) : (
              <div className="flex flex-col items-center justify-center">
                <i className="ti ti-ball-football text-2xl text-flow-accent mb-1" aria-hidden="true"></i>
                <span className="text-[9px] font-bold text-flow-gray-700 text-center px-1">
                  {channel.channelName}
                </span>
              </div>
            )}
            <div className="absolute top-1 right-1 bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded">
              EN VIVO
            </div>
          </div>
          
          <div className="p-1.5 px-2">
            <div className="text-[11px] text-flow-gray-800 mb-0.5 truncate">
              {channel.currentProgram}
            </div>
            <div className="text-[10px] text-flow-gray-500 truncate">
              {channel.timeSlot}
            </div>
            <div className="text-[9px] text-flow-accent mt-0.5 truncate">
              {channel.explanation}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
