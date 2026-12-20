import React from 'react';
import { ActiveTab } from '../types/matrimony';

interface FooterProps {
  onSelectTab: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  return (
    <footer className="bg-[#FAF8F5] border-t border-[#E4E0D8] mt-16">
      <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-display text-lg font-semibold text-[#18181B]">Niku Matrimony</p>
          <p className="text-xs text-[#52525B]">
            Thoughtful introductions and verified biodata for lifelong companionship.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#52525B]">
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('stories')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Stories
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('matches')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            My Matches
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            My Profile
          </button>
        </nav>

        <p className="text-xs text-[#52525B]">
          &copy; {new Date().getFullYear()} Niku Matrimony
        </p>
      </div>
    </footer>
  );
};
