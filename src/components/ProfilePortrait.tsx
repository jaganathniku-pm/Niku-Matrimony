import React, { useState } from 'react';
import { PORTRAIT_ASSET_MAP } from '../data/curatedProfiles';

interface ProfilePortraitProps {
  photoKey?: string;
  displayName: string;
  city: string;
  className?: string;
  imgClassName?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ProfilePortrait: React.FC<ProfilePortraitProps> = ({
  photoKey,
  displayName,
  city,
  className = '',
  imgClassName = '',
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const src = photoKey ? PORTRAIT_ASSET_MAP[photoKey] : undefined;

  if (src && !imageFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F3EFE8] ${className}`}>
        <img
          src={src}
          alt={`${displayName} from ${city}`}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`w-full h-full object-cover object-top ${imgClassName}`}
        />
      </div>
    );
  }

  // Architectural Monogram Portrait Crest fallback (for member-created profiles or failed loads)
  const initials = getInitials(displayName);

  return (
    <div
      className={`relative overflow-hidden bg-[#F3EFE8] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      aria-label={`Portrait monogram for ${displayName}`}
    >
      <svg
        viewBox="0 0 220 280"
        className="w-full h-full max-w-[200px] max-h-[260px] text-[#881337]/20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M25 265V115C25 58 63 20 110 20C157 20 195 58 195 115V265"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M40 265V120C40 72 71 38 110 38C149 38 180 72 180 120V265"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <circle cx="110" cy="128" r="44" stroke="#881337" strokeOpacity="0.22" strokeWidth="1.2" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4">
        <span className="font-display text-4xl font-semibold tracking-tight text-[#881337]">
          {initials}
        </span>
        <span className="mt-2 text-xs font-medium text-[#52525B] truncate max-w-[160px]">
          {city}
        </span>
      </div>
    </div>
  );
};
