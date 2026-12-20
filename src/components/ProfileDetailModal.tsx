import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Send, X } from 'lucide-react';
import { MatrimonyProfile } from '../types/matrimony';
import { FIELD_LIMITS, validateInterestMessage } from '../lib/validation';
import { ProfilePortrait } from './ProfilePortrait';

interface ProfileDetailModalProps {
  profile: MatrimonyProfile | null;
  isShortlisted: boolean;
  hasSentInterest: boolean;
  isOwnProfile: boolean;
  onClose: () => void;
  onToggleShortlist: (profile: MatrimonyProfile) => void;
  onSendInterest: (profile: MatrimonyProfile, message: string) => Promise<void>;
}

export const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({
  profile,
  isShortlisted,
  hasSentInterest,
  isOwnProfile,
  onClose,
  onToggleShortlist,
  onSendInterest,
}) => {
  const [composerOpen, setComposerOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setComposerOpen(false);
      setErrorMsg(null);
      setMessage(
        `Namaste ${profile.displayName.split(' ')[0]}, we appreciated your biodata on Niku Matrimony and would be glad to connect and introduce our families.`,
      );
    }
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [profile, onClose]);

  if (!profile) return null;

  const handleSubmitInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateInterestMessage(message);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSendInterest(profile, message.trim());
      setComposerOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send introduction.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFacts = [
    { label: 'Age', value: `${profile.age} years` },
    { label: 'Height', value: profile.height },
    { label: 'Marital Status', value: profile.maritalStatus },
    { label: 'Religion', value: profile.religion },
    { label: 'Mother Tongue', value: profile.motherTongue },
    { label: 'Dietary Preference', value: profile.diet },
    { label: 'City', value: profile.city },
    { label: 'Education', value: profile.education },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#18181B]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="biodata-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-[#E4E0D8] rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 bg-[#FAF8F5]/95 backdrop-blur-xs border-b border-[#E4E0D8] px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#52525B] truncate">
              {profile.gender} Biodata
              <span className="mx-1.5" aria-hidden="true">·</span>
              {profile.city}
            </p>
            <h2
              id="biodata-modal-title"
              className="font-display text-2xl font-semibold text-[#18181B] truncate"
            >
              {profile.displayName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
            aria-label="Close biodata"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Portrait + Action Controls */}
          <div className="md:col-span-5 space-y-5">
            <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E0D8] bg-[#F3EFE8]">
              <ProfilePortrait
                photoKey={profile.photoKey}
                displayName={profile.displayName}
                city={profile.city}
                className="w-full h-full"
              />
            </div>

            {!isOwnProfile && (
              <div className="space-y-3">
                {!hasSentInterest ? (
                  <button
                    type="button"
                    onClick={() => setComposerOpen((prev) => !prev)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{composerOpen ? 'Hide Introduction Form' : 'Express Interest'}</span>
                  </button>
                ) : (
                  <div className="px-4 py-3 text-sm font-medium text-[#881337] bg-[#881337]/10 border border-[#881337]/25 rounded-lg flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>Introduction Sent</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onToggleShortlist(profile)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    isShortlisted
                      ? 'bg-[#F3EFE8] text-[#18181B] border-[#18181B]/25'
                      : 'bg-white text-[#18181B] border-[#E4E0D8] hover:bg-[#F3EFE8]'
                  }`}
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-4 h-4 text-[#881337]" />
                      <span>Saved in Shortlist</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Save to Shortlist</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {composerOpen && !hasSentInterest && !isOwnProfile && (
              <form
                onSubmit={handleSubmitInterest}
                className="p-4 bg-white border border-[#E4E0D8] rounded-xl space-y-3"
              >
                <label
                  htmlFor="intro-message"
                  className="block text-xs font-semibold text-[#18181B]"
                >
                  Personal Introduction Note
                </label>
                <textarea
                  id="intro-message"
                  rows={4}
                  maxLength={FIELD_LIMITS.interestMessage.max}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#18181B] bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                  placeholder="Introduce yourself and your family briefly..."
                />
                <div className="flex items-center justify-between text-xs text-[#52525B]">
                  <span className="tabular-nums">
                    {message.trim().length} / {FIELD_LIMITS.interestMessage.max}
                  </span>
                  {profile.isCurated && (
                    <span>Saved in your shortlist introductions</span>
                  )}
                </div>
                {errorMsg && <p className="text-xs text-[#9F1239] font-medium">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Introduction'}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Structured Biodata Sections */}
          <div className="md:col-span-7 space-y-7">
            {/* Role & Organization */}
            <div className="pb-5 border-b border-[#E4E0D8]">
              <p className="text-base font-semibold text-[#18181B]">{profile.occupation}</p>
              {profile.companyOrPractice && (
                <p className="text-sm text-[#52525B] mt-0.5">{profile.companyOrPractice}</p>
              )}
            </div>

            {/* Key Facts Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pb-6 border-b border-[#E4E0D8]">
              {quickFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-[#52525B]">{fact.label}</dt>
                  <dd className="text-sm font-medium text-[#18181B] mt-0.5 tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </div>

            {/* Narrative Sections */}
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[#18181B] mb-1.5">Personal Introduction</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">{profile.about}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#18181B] mb-1.5">Family Background</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">{profile.familyBackground}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#18181B] mb-1.5">Partner Expectations</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {profile.partnerExpectations}
                </p>
              </div>
            </div>

            {/* Privacy Assurance */}
            <div className="pt-4 border-t border-[#E4E0D8] text-xs text-[#52525B]">
              Direct contact numbers and email addresses are kept private until an introduction request is mutually accepted.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
