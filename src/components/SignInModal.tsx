import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface SignInModalProps {
  open: boolean;
  reason?: string;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  open,
  reason,
  onClose,
  onGoogleSignIn,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleClick = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await onGoogleSignIn();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or could not be completed.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#18181B]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-[#E4E0D8] rounded-xl max-w-md w-full p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#881337]">Niku Matrimony</p>
            <h2 id="signin-modal-title" className="font-display text-2xl font-semibold text-[#18181B] mt-1">
              Member Sign In
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#52525B] hover:text-[#18181B] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
            aria-label="Close sign in dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#52525B] leading-relaxed">
          {reason ||
            'Sign in with your Google account to create your biodata, save shortlists across devices, and exchange introductions privately.'}
        </p>

        {errorMsg && (
          <div className="p-3 bg-[#9F1239]/10 border border-[#9F1239]/25 rounded-lg text-xs text-[#9F1239]">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleClick}
          disabled={loading}
          className="w-full py-3 px-5 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] disabled:opacity-60 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#881337]"
        >
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        <p className="text-xs text-[#52525B]">
          Your email address and contact phone remain strictly private in your personal account vault.
        </p>
      </div>
    </div>
  );
};
