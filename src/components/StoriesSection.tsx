import React from 'react';
import { UNION_STORIES } from '../data/curatedProfiles';

export const StoriesSection: React.FC = () => {
  return (
    <section className="py-16 bg-white border-t border-[#E4E0D8]">
      <div className="max-w-[1200px] mx-auto px-6 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[#881337]">Member Stories</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18181B] text-balance">
            Families introduced with clarity and care.
          </h2>
          <p className="text-base text-[#52525B] leading-relaxed">
            Real experiences from members who chose thoughtful conversation over hurried browsing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {UNION_STORIES.map((story, idx) => (
            <article
              key={story.id}
              className="bg-[#FAF8F5] border border-[#E4E0D8] rounded-xl p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#881337] tabular-nums">
                  0{idx + 1}.
                </p>
                <blockquote className="text-sm text-[#18181B] leading-relaxed">
                  &ldquo;{story.quote}&rdquo;
                </blockquote>
              </div>

              <div className="pt-4 border-t border-[#E4E0D8] space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#18181B]">
                  {story.couple}
                </h3>
                <p className="text-xs text-[#52525B]">
                  {story.location}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {story.timeline}
                </p>
                <p className="text-xs text-[#52525B] pt-1 leading-relaxed">{story.outcome}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
