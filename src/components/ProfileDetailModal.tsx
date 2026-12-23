import { X, MessageCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Profile } from '../types';
import { Portrait } from './Portrait';

interface ProfileDetailModalProps {
  profile: Profile | null;
  sharedTags: string[];
  onClose: () => void;
  onMessage?: (profileId: string) => void;
  onUnmatch?: (profileId: string) => void;
}

export function ProfileDetailModal({
  profile,
  sharedTags,
  onClose,
  onMessage,
  onUnmatch,
}: ProfileDetailModalProps) {
  useEffect(() => {
    if (!profile) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [profile, onClose]);

  if (!profile) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-profile-name"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-[2px] p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface border border-hairline rounded-xl grid grid-cols-1 md:grid-cols-12 animate-surface-fade relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/90 text-charcoal border border-hairline hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
        >
          <X size={16} strokeWidth={1.75} />
        </button>

        <div className="md:col-span-5 bg-surface-muted min-h-[320px] md:min-h-[460px]">
          <Portrait
            src={profile.photo}
            alt={profile.alt}
            name={profile.name}
            className="w-full h-full"
          />
        </div>

        <div className="md:col-span-7 p-7 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1 pr-8">
              <h2
                id="modal-profile-name"
                className="font-headline text-headline-lg text-charcoal text-balance"
              >
                {profile.name}, {profile.age}
              </h2>
              <p className="font-body text-body-md text-warm-gray">
                {profile.occupation} · {profile.neighborhood}, {profile.city.split(',')[0]}
              </p>
            </div>

            <p className="font-body text-body-lg text-charcoal text-pretty">
              {profile.bio}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {profile.tags.map((tag) => {
                const isShared = sharedTags.includes(tag);
                return (
                  <span
                    key={tag}
                    className={`inline-flex items-center rounded-full px-4 py-1.5 font-body text-label-md border ${
                      isShared
                        ? 'bg-terracotta-tint border-terracotta/25 text-on-terracotta-tint'
                        : 'bg-background border-hairline text-charcoal'
                    }`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-col gap-3">
              <div className="bg-background border border-hairline rounded-md p-4 flex flex-col gap-1.5">
                <span className="font-body text-label-md text-warm-gray">
                  {profile.promptQ}
                </span>
                <p className="font-headline text-headline-sm text-charcoal text-pretty">
                  {profile.promptA}
                </p>
              </div>
              <div className="bg-background border border-hairline rounded-md p-4 flex flex-col gap-1.5">
                <span className="font-body text-label-md text-warm-gray">
                  {profile.secondaryPromptQ}
                </span>
                <p className="font-body text-body-md text-charcoal text-pretty">
                  {profile.secondaryPromptA}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
            {onUnmatch ? (
              <button
                type="button"
                onClick={() => {
                  onUnmatch(profile.id);
                  onClose();
                }}
                className="font-body text-label-md text-warm-gray hover:text-error transition-colors px-2 py-2"
              >
                Remove match
              </button>
            ) : (
              <span className="font-body text-label-md text-warm-gray">
                {profile.distanceMiles} miles away
              </span>
            )}

            {onMessage && (
              <button
                type="button"
                onClick={() => {
                  onMessage(profile.id);
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta text-on-terracotta-deep font-body text-label-lg hover:bg-terracotta-deep transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <MessageCircle size={16} strokeWidth={1.75} />
                Send a note
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
