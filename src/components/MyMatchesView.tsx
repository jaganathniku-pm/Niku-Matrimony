import React, { useState } from 'react';
import { Check, Clock, Send, Trash2, X } from 'lucide-react';
import { InterestRequest, MatrimonyProfile, ShortlistItem } from '../types/matrimony';
import { FIELD_LIMITS } from '../lib/validation';
import { ProfilePortrait } from './ProfilePortrait';

interface MyMatchesViewProps {
  isSignedIn: boolean;
  shortlists: ShortlistItem[];
  receivedInterests: InterestRequest[];
  sentInterests: InterestRequest[];
  allProfiles: MatrimonyProfile[];
  onPromptSignIn: () => void;
  onOpenProfileById: (profileId: string) => void;
  onRemoveShortlist: (profileId: string) => Promise<void>;
  onSaveShortlistNote: (profileId: string, note: string) => Promise<void>;
  onRespondInterest: (interestId: string, decision: 'accepted' | 'declined') => Promise<void>;
  onWithdrawInterest: (interestId: string) => Promise<void>;
}

type MatchSubTab = 'shortlisted' | 'received' | 'sent';

export const MyMatchesView: React.FC<MyMatchesViewProps> = ({
  isSignedIn,
  shortlists,
  receivedInterests,
  sentInterests,
  onPromptSignIn,
  onOpenProfileById,
  onRemoveShortlist,
  onSaveShortlistNote,
  onRespondInterest,
  onWithdrawInterest,
}) => {
  const [subTab, setSubTab] = useState<MatchSubTab>('shortlisted');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  if (!isSignedIn) {
    return (
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-xl mx-auto bg-white border border-[#E4E0D8] rounded-xl p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-medium text-[#881337]">Private Workspace</p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B]">
            Your Shortlists &amp; Introductions
          </h1>
          <p className="text-sm text-[#52525B] leading-relaxed">
            Sign in with Google to view shortlisted biodata profiles, write private family notes, and respond to connection requests.
          </p>
          <button
            type="button"
            onClick={onPromptSignIn}
            className="px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </section>
    );
  }

  const curatedSentIntros = shortlists.filter((s) => s.introStatus === 'sent');
  const totalSentCount = sentInterests.length + curatedSentIntros.length;
  const pendingReceivedCount = receivedInterests.filter((r) => r.status === 'pending').length;

  const handleSaveNote = async (item: ShortlistItem) => {
    const noteText = (noteDrafts[item.profileId] ?? item.note ?? '').trim();
    setSavingNoteId(item.profileId);
    try {
      await onSaveShortlistNote(item.profileId, noteText);
      setSavedNoteId(item.profileId);
      setTimeout(() => setSavedNoteId((curr) => (curr === item.profileId ? null : curr)), 2000);
    } finally {
      setSavingNoteId(null);
    }
  };

  const renderStatusLabel = (status: InterestRequest['status']) => {
    if (status === 'accepted') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
          <Check className="w-3.5 h-3.5" />
          <span>Accepted</span>
        </span>
      );
    }
    if (status === 'declined') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F1239]">
          <X className="w-3.5 h-3.5" />
          <span>Declined</span>
        </span>
      );
    }
    if (status === 'withdrawn') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B]">
          <X className="w-3.5 h-3.5" />
          <span>Withdrawn</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A16207]">
        <Clock className="w-3.5 h-3.5" />
        <span>Pending Review</span>
      </span>
    );
  };

  return (
    <section className="max-w-[1200px] mx-auto px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E0D8] pb-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-[#881337]">Match Activity</p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B]">
            Shortlists &amp; Introductions
          </h1>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('shortlisted')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'shortlisted'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Shortlisted (<span className="tabular-nums">{shortlists.length}</span>)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('received')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'received'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Received (<span className="tabular-nums">{pendingReceivedCount}</span>)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sent')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'sent'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Sent (<span className="tabular-nums">{totalSentCount}</span>)
          </button>
        </div>
      </div>

      {/* Tab 1: Shortlisted */}
      {subTab === 'shortlisted' && (
        <div>
          {shortlists.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] rounded-xl p-10 text-center space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#18181B]">
                No profiles shortlisted yet
              </h2>
              <p className="text-sm text-[#52525B]">
                Use the Shortlist button on any profile in Discover to keep track of prospective matches and private notes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {shortlists.map((item) => {
                const draftValue = noteDrafts[item.profileId] ?? item.note ?? '';
                const isSaving = savingNoteId === item.profileId;
                const isSaved = savedNoteId === item.profileId;

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#E4E0D8] rounded-xl p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProfileById(item.profileId)}
                      className="w-full sm:w-28 aspect-[3/4] rounded-lg overflow-hidden border border-[#E4E0D8] shrink-0 cursor-pointer"
                    >
                      <ProfilePortrait
                        photoKey={item.profilePhotoKey}
                        displayName={item.profileName}
                        city={item.profileCity}
                        className="w-full h-full"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenProfileById(item.profileId)}
                            className="text-left cursor-pointer hover:underline"
                          >
                            <h3 className="font-display text-lg font-semibold text-[#18181B] truncate">
                              {item.profileName}
                            </h3>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveShortlist(item.profileId)}
                            className="p-1.5 text-[#52525B] hover:text-[#9F1239] rounded-md transition-colors cursor-pointer"
                            aria-label={`Remove ${item.profileName} from shortlist`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[#52525B] mt-0.5">
                          {item.profileGender}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.profileAge} yrs</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {item.profileCity}
                        </p>
                        <p className="text-sm text-[#18181B] mt-1 truncate">
                          {item.profileOccupation}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor={`note-${item.profileId}`}
                          className="block text-xs font-medium text-[#52525B]"
                        >
                          Private Family Note
                        </label>
                        <div className="flex gap-2">
                          <input
                            id={`note-${item.profileId}`}
                            type="text"
                            maxLength={FIELD_LIMITS.shortlistNote.max}
                            value={draftValue}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [item.profileId]: e.target.value,
                              }))
                            }
                            placeholder="Add a personal reminder..."
                            className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                          />
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleSaveNote(item)}
                            className="px-3 py-1.5 text-xs font-medium text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {isSaving ? 'Saving...' : isSaved ? 'Saved' : 'Save Note'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Received Requests */}
      {subTab === 'received' && (
        <div className="space-y-4">
          {receivedInterests.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] rounded-xl p-10 text-center space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#18181B]">
                No received introductions yet
              </h2>
              <p className="text-sm text-[#52525B]">
                Publish your biodata in My Profile so other verified members can send you an introduction.
              </p>
            </div>
          ) : (
            receivedInterests.map((req) => (
              <article
                key={req.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-xl font-semibold text-[#18181B]">
                      {req.fromName}
                    </h3>
                    <span className="text-xs text-[#52525B]">{req.fromSummary}</span>
                    {renderStatusLabel(req.status)}
                  </div>
                  <p className="text-sm text-[#52525B] leading-relaxed">{req.message}</p>
                </div>

                {req.status === 'pending' && (
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      disabled={actionBusyId === req.id}
                      onClick={async () => {
                        setActionBusyId(req.id);
                        try {
                          await onRespondInterest(req.id, 'accepted');
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="px-4 py-2 text-xs font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Accept Introduction
                    </button>
                    <button
                      type="button"
                      disabled={actionBusyId === req.id}
                      onClick={async () => {
                        setActionBusyId(req.id);
                        try {
                          await onRespondInterest(req.id, 'declined');
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Sent Introductions */}
      {subTab === 'sent' && (
        <div className="space-y-4">
          {totalSentCount === 0 ? (
            <div className="bg-white border border-[#E4E0D8] rounded-xl p-10 text-center space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#18181B]">
                No introductions sent yet
              </h2>
              <p className="text-sm text-[#52525B]">
                Open any member biodata and use Express Interest to send a thoughtful introductory message.
              </p>
            </div>
          ) : (
            <>
              {sentInterests.map((req) => (
                <article
                  key={req.id}
                  className="bg-white border border-[#E4E0D8] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProfileById(req.toProfileId)}
                        className="font-display text-xl font-semibold text-[#18181B] hover:text-[#881337] cursor-pointer"
                      >
                        {req.toName}
                      </button>
                      <span className="text-xs text-[#52525B]">{req.toSummary}</span>
                      {renderStatusLabel(req.status)}
                    </div>
                    <p className="text-sm text-[#52525B] leading-relaxed">{req.message}</p>
                  </div>

                  {req.status === 'pending' && (
                    <button
                      type="button"
                      disabled={actionBusyId === req.id}
                      onClick={async () => {
                        setActionBusyId(req.id);
                        try {
                          await onWithdrawInterest(req.id);
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#9F1239] bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Withdraw Request
                    </button>
                  )}
                </article>
              ))}

              {curatedSentIntros.map((item) => (
                <article
                  key={`curated-${item.id}`}
                  className="bg-white border border-[#E4E0D8] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProfileById(item.profileId)}
                        className="font-display text-xl font-semibold text-[#18181B] hover:text-[#881337] cursor-pointer"
                      >
                        {item.profileName}
                      </button>
                      <span className="text-xs text-[#52525B]">
                        {item.profileGender} · {item.profileAge} yrs · {item.profileCity}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#881337]">
                        <Send className="w-3.5 h-3.5" />
                        <span>Curated Introduction Saved</span>
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-sm text-[#52525B] leading-relaxed">{item.note}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProfileById(item.profileId)}
                    className="px-4 py-2 text-xs font-medium text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Biodata
                  </button>
                </article>
              ))}
            </>
          )}
        </div>
      )}
    </section>
  );
};
