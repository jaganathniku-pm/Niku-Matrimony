import React from 'react';
import { Bookmark, Check, Send } from 'lucide-react';
import { MatrimonyProfile } from '../types/matrimony';
import { ProfilePortrait } from './ProfilePortrait';

interface ProfileCardProps {
  profile: MatrimonyProfile;
  isShortlisted: boolean;
  hasSentInterest: boolean;
  isOwnProfile: boolean;
  onViewDetails: (profile: MatrimonyProfile) => void;
  onToggleShortlist: (profile: MatrimonyProfile) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  isShortlisted,
  hasSentInterest,
  isOwnProfile,
  onViewDetails,
  onToggleShortlist,
}) => {
  return (
    <article className="group bg-white border border-[#E4E0D8] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      {/* 3:4 Portrait */}
      <button
        type="button"
        onClick={() => onViewDetails(profile)}
        className="relative aspect-[3/4] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#881337]"
        aria-label={`View full biodata for ${profile.displayName}`}
      >
        <ProfilePortrait
          photoKey={profile.photoKey}
          displayName={profile.displayName}
          city={profile.city}
          className="w-full h-full"
          imgClassName="transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      {/* Clean Unboxed Biodata Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          {/* Quiet 1-line text kicker (no pill badges) */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
            <span className="truncate">
              {profile.gender}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{profile.age} yrs</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{profile.height.split(' ')[0]}</span>
            </span>
            {isOwnProfile && (
              <span className="text-[#881337] font-medium shrink-0">Your Profile</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onViewDetails(profile)}
            className="text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-xl font-semibold text-[#18181B] group-hover:text-[#881337] transition-colors truncate">
              {profile.displayName}
            </h3>
          </button>

          <p className="text-sm font-medium text-[#18181B] truncate">{profile.occupation}</p>

          <p className="text-xs text-[#52525B] truncate">
            {profile.city}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {profile.religion}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {profile.motherTongue}
          </p>

          <p className="text-sm text-[#52525B] leading-relaxed line-clamp-2 pt-1">
            {profile.about}
          </p>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-[#E4E0D8] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onViewDetails(profile)}
            className="flex-1 px-4 py-2 text-xs font-medium text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337]"
          >
            View Biodata
          </button>

          {!isOwnProfile && (
            <button
              type="button"
              onClick={() => onToggleShortlist(profile)}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337] ${
                isShortlisted
                  ? 'bg-[#881337]/10 text-[#881337] border-[#881337]/30'
                  : 'bg-white text-[#52525B] hover:text-[#18181B] border-[#E4E0D8] hover:border-[#18181B]/30'
              }`}
              aria-pressed={isShortlisted}
            >
              {hasSentInterest ? (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Intro Sent</span>
                </>
              ) : isShortlisted ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Shortlisted</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Shortlist</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
