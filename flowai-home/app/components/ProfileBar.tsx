'use client';

interface ProfileBarProps {
  userName: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  isNewUser: boolean;
}

export default function ProfileBar({
  userName,
  favoriteGenres,
  accuracyScore,
  isNewUser,
}: ProfileBarProps) {
  // Get user initials
  const initials = userName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Display up to 5 genres
  const displayGenres = favoriteGenres.slice(0, 5);

  return (
    <div className="bg-flow-gray-100 border border-flow-gray-100 rounded-lg px-4 py-3 mx-6 mb-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-[#0d2a1a] flex items-center justify-center text-flow-accent font-medium text-[13px] border border-flow-accent flex-shrink-0">
        {initials}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-white">
          {isNewUser ? 'Nuevo usuario' : 'Tu perfil FlowAI'}
        </div>
        <div className="text-[10px] text-flow-gray-500 mt-0.5 truncate">
          {isNewUser 
            ? 'Empezá a mirar para personalizar tu experiencia'
            : displayGenres.join(' · ')
          }
        </div>
      </div>
      
      {!isNewUser && (
        <div className="text-right flex-shrink-0">
          {accuracyScore !== undefined ? (
            <>
              <div className="text-base font-medium text-flow-accent">
                {Math.round(accuracyScore)}%
              </div>
              <div className="text-[9px] text-flow-gray-400">precisión</div>
            </>
          ) : (
            <div className="text-[10px] text-flow-gray-500 max-w-[80px]">
              Aprendiendo tus gustos
            </div>
          )}
        </div>
      )}
    </div>
  );
}
