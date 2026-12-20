import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_COUPLE_IMAGE } from '../data/curatedProfiles';

interface HeroSectionProps {
  onBrowseClick: () => void;
  onCreateProfileClick: () => void;
  hasOwnProfile: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBrowseClick,
  onCreateProfileClick,
  hasOwnProfile,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const pillars = [
    {
      index: '01.',
      title: 'Private Contact Control',
      detail: 'Phone and email stay isolated until both families agree to connect.',
    },
    {
      index: '02.',
      title: 'Verified Member Identity',
      detail: 'Authenticated Google accounts prevent anonymous or duplicate spam.',
    },
    {
      index: '03.',
      title: 'Unhurried Biodata Depth',
      detail: 'Education, career, family roots, and life expectations presented clearly.',
    },
    {
      index: '04.',
      title: 'Respectful Introductions',
      detail: 'Send a personal introductory note rather than an impersonal swipe.',
    },
  ];

  return (
    <section className="border-b border-[#E4E0D8] bg-[#FAF8F5]">
      <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
            <div className="space-y-5">
              <p className="text-sm font-medium text-[#881337]">
                Curated South Asian &amp; Global Matchmaking
              </p>
              <h1
                className="font-display font-semibold tracking-tight text-[#18181B] leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                Thoughtful introductions for lifelong companionship.
              </h1>
              <p className="text-base text-[#52525B] leading-relaxed max-w-xl">
                Niku Matrimony brings families and individuals together through complete, unhurried biodata, verified member profiles, and private introductions grounded in shared values.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={onBrowseClick}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#881337]"
              >
                <span>Browse Matches</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCreateProfileClick}
                className="px-4 py-3 text-sm font-medium text-[#18181B] hover:text-[#881337] border border-[#E4E0D8] hover:border-[#881337]/40 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337]"
              >
                {hasOwnProfile ? 'Manage Your Biodata' : 'Create Your Biodata'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#E4E0D8] bg-[#F3EFE8]">
              {!heroImgFailed ? (
                <img
                  src={HERO_COUPLE_IMAGE}
                  alt="Couple portrait at a sunlit heritage sandstone courtyard for Niku Matrimony"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-[#F3EFE8]">
                  <span className="font-display text-3xl font-semibold text-[#881337]">
                    Niku Matrimony
                  </span>
                  <p className="mt-2 text-sm text-[#52525B] max-w-xs">
                    Respectful, family-aligned introductions across India and the global diaspora.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Trust Strip Below Hero Split */}
        <div className="mt-12 pt-8 border-t border-[#E4E0D8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {pillars.map((pillar) => (
            <div key={pillar.index} className="space-y-1.5">
              <p className="text-xs font-semibold text-[#881337] tabular-nums">{pillar.index}</p>
              <h2 className="text-sm font-semibold text-[#18181B]">{pillar.title}</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
