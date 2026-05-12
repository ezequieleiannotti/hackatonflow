'use client';

interface ContentCardProps {
  title: string;
  thumbnailUrl?: string;
  explanation?: string;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
  progressPercentage?: number;
  remainingMinutes?: number;
  isLive?: boolean;
  matchPercentage?: number;
  rating?: string;
  duration?: number;
  onClick?: () => void;
}

const contentTypeIcons = {
  movie: 'ti-movie',
  series: 'ti-device-tv',
  live: 'ti-ball-football',
  documentary: 'ti-video',
};

const contentTypeColors = {
  movie: '#2a1a2a',
  series: '#1a1a2e',
  live: '#1a2a1a',
  documentary: '#2a1a1a',
};

export default function ContentCard({
  title,
  thumbnailUrl,
  explanation,
  contentType,
  progressPercentage,
  remainingMinutes,
  isLive,
  matchPercentage,
  rating,
  duration,
  onClick,
}: ContentCardProps) {
  const hasProgress = progressPercentage !== undefined && progressPercentage > 0;
  const accentColor = hasProgress && progressPercentage > 50 ? '#00e5a0' : '#555';
  
  // Show match percentage badge if available and high
  const showMatchBadge = matchPercentage && matchPercentage >= 70;
  
  return (
    <div 
      className="min-w-[110px] rounded-lg overflow-hidden bg-flow-gray-100 flex-shrink-0 border border-flow-gray-100 cursor-pointer hover:border-flow-accent transition-colors"
      onClick={onClick}
    >
      <div 
        className="h-[65px] flex items-center justify-center text-[10px] text-flow-gray-400 relative"
        style={{ background: thumbnailUrl ? '#1a1a1a' : contentTypeColors[contentType] }}
      >
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <i className={`ti ${contentTypeIcons[contentType]} text-base`} aria-hidden="true"></i>
        )}
        
        {/* Progress bar overlay */}
        {hasProgress && (
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#1a1a1a]">
            <div 
              className="h-full" 
              style={{ 
                width: `${progressPercentage}%`,
                background: accentColor
              }}
            ></div>
          </div>
        )}
        
        {/* Live badge */}
        {isLive && (
          <div className="absolute top-1 right-1 bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded">
            EN VIVO
          </div>
        )}
        
        {/* Match percentage badge */}
        {showMatchBadge && !isLive && (
          <div className="absolute top-1 right-1 bg-flow-accent text-black text-[9px] font-bold px-1.5 py-0.5 rounded">
            {matchPercentage}%
          </div>
        )}
      </div>
      
      <div className="p-1.5 px-2">
        <div className="text-[11px] text-flow-gray-800 mb-0.5 truncate">{title}</div>
        
        {/* Metadata row: rating and duration */}
        {(rating || duration) && (
          <div className="flex items-center gap-1.5 text-[9px] text-flow-gray-500 mb-0.5">
            {rating && <span className="border border-flow-gray-300 px-1 rounded">{rating}</span>}
            {duration && <span>{duration} min</span>}
          </div>
        )}
        
        {explanation && (
          <div className="text-[10px] text-flow-accent truncate">{explanation}</div>
        )}
        {remainingMinutes !== undefined && (
          <div className="text-[9px] text-flow-gray-500 mt-0.5">
            {remainingMinutes} min restantes
          </div>
        )}
      </div>
    </div>
  );
}
