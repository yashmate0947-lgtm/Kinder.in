import { useState, useEffect, useCallback } from 'react';
import { X, Heart, RotateCcw, ArrowRight } from 'lucide-react';
import { Profile } from '../types';
import { Portrait } from './Portrait';

interface DiscoverViewProps {
  profile: Profile | null;
  userTags: string[];
  canUndo: boolean;
  remainingCount: number;
  mutualMatchBanner: Profile | null;
  onPass: (profileId: string) => void;
  onLike: (profileId: string) => void;
  onUndo: () => void;
  onResetDeck: () => void;
  onDismissMatchBanner: () => void;
  onMessageMatch: (profileId: string) => void;
}

export function DiscoverView({
  profile,
  userTags,
  canUndo,
  remainingCount,
  mutualMatchBanner,
  onPass,
  onLike,
  onUndo,
  onResetDeck,
  onDismissMatchBanner,
  onMessageMatch,
}: DiscoverViewProps) {
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTag(null);
  }, [profile?.id]);

  const handleAction = useCallback(
    (action: 'pass' | 'like') => {
      if (!profile || exitDirection) return;
      setExitDirection(action === 'pass' ? 'left' : 'right');
      const currentId = profile.id;
      window.setTimeout(() => {
        if (action === 'pass') {
          onPass(currentId);
        } else {
          onLike(currentId);
        }
        setExitDirection(null);
      }, 170);
    },
    [profile, exitDirection, onPass, onLike]
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleAction('pass');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleAction('like');
      } else if (event.key.toLowerCase() === 'z' && canUndo) {
        event.preventDefault();
        onUndo();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAction, canUndo, onUndo]);

  return (
    <main className="flex-1 min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 lg:px-page-margin pt-8 pb-24 md:py-10">
      <div className="w-full max-w-4xl flex flex-col items-center gap-8">
        {/* Mutual Match Inline Notice */}
        {mutualMatchBanner && (
          <div
            role="status"
            aria-live="polite"
            className="w-full bg-terracotta-tint border border-terracotta/25 rounded-md px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 animate-surface-fade"
          >
            <div className="flex items-center gap-3.5">
              <Portrait
                src={mutualMatchBanner.photo}
                alt={mutualMatchBanner.alt}
                name={mutualMatchBanner.name}
                className="w-10 h-10 rounded-full shrink-0"
              />
              <div>
                <p className="font-headline text-headline-sm text-on-terracotta-tint leading-snug">
                  You and {mutualMatchBanner.name.split(' ')[0]} both said yes
                </p>
                <p className="font-body text-body-sm text-on-terracotta-tint/80">
                  Added to your Matches. Take your time saying hello.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onDismissMatchBanner}
                className="px-3.5 py-2 rounded-full font-body text-label-md text-on-terracotta-tint hover:bg-terracotta/10 transition-colors whitespace-nowrap"
              >
                Later
              </button>
              <button
                type="button"
                onClick={() => onMessageMatch(mutualMatchBanner.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-terracotta-deep text-on-terracotta-deep font-body text-label-md hover:bg-charcoal transition-colors whitespace-nowrap"
              >
                Send a note
                <ArrowRight size={14} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}

        {profile ? (
          <>
            {/* Single Distraction-Free Profile Card */}
            <article
              key={profile.id}
              id="profile-card"
              className={`w-full bg-surface border border-hairline rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 ${
                exitDirection === 'left'
                  ? 'animate-card-exit-left'
                  : exitDirection === 'right'
                  ? 'animate-card-exit-right'
                  : 'animate-card-enter'
              }`}
            >
              {/* Left: High-Resolution Portrait */}
              <div className="md:col-span-5 bg-surface-muted min-h-[380px] sm:min-h-[440px] md:min-h-[460px]">
                <Portrait
                  src={profile.photo}
                  alt={profile.alt}
                  name={profile.name}
                  className="w-full h-full"
                />
              </div>

              {/* Right: Clean Profile Details */}
              <div className="md:col-span-7 p-7 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
                <div className="flex flex-col gap-6">
                  {/* Name, Age, City */}
                  <div className="flex flex-col gap-1.5">
                    <h1
                      id="profile-name"
                      className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal text-balance"
                    >
                      {profile.name}, {profile.age}
                    </h1>
                    <p id="profile-city" className="font-body text-body-md text-warm-gray">
                      {profile.city}
                    </p>
                  </div>

                  {/* Short Bio */}
                  <p
                    id="profile-bio"
                    className="font-body text-body-lg text-charcoal text-pretty max-w-prose"
                  >
                    {profile.bio}
                  </p>

                  {/* 3 Minimal Pill-Shaped Interest Tags */}
                  <div className="flex flex-col gap-2">
                    <div id="profile-tags" className="flex flex-wrap items-center gap-2.5">
                      {profile.tags.map((tag) => {
                        const isShared = userTags.includes(tag);
                        const isSelected = selectedTag === tag;
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setSelectedTag(isSelected ? null : tag)}
                            aria-pressed={isSelected}
                            className={`inline-flex items-center rounded-full border px-4 py-1.5 font-body text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-terracotta-tint border-terracotta/30 text-on-terracotta-tint'
                                : isShared
                                ? 'bg-background border-terracotta/40 text-charcoal hover:bg-terracotta-tint/60'
                                : 'bg-background border-hairline text-charcoal hover:bg-surface-muted'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                    {selectedTag && (
                      <p className="font-body text-body-sm text-warm-gray animate-surface-fade">
                        {userTags.includes(selectedTag)
                          ? `You both enjoy ${selectedTag.toLowerCase()}.`
                          : `${selectedTag} is one of ${profile.name.split(' ')[0]}’s favorite pursuits.`}
                      </p>
                    )}
                  </div>
                </div>

                {/* One Conversation Prompt */}
                <div className="bg-background border border-hairline rounded-md p-5 flex flex-col gap-2">
                  <span
                    id="profile-prompt-question"
                    className="font-body text-label-md text-warm-gray"
                  >
                    {profile.promptQ}
                  </span>
                  <p
                    id="profile-prompt-answer"
                    className="font-headline text-headline-sm text-charcoal text-pretty"
                  >
                    {profile.promptA}
                  </p>
                </div>
              </div>
            </article>

            {/* Two Subtle Circular Action Buttons (+ optional quiet Undo when available) */}
            <div className="relative w-full flex items-center justify-center gap-6">
              {canUndo && (
                <button
                  type="button"
                  onClick={onUndo}
                  aria-label="Go back to previous profile"
                  title="Undo last decision (Z)"
                  className="md:absolute md:left-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-warm-gray hover:text-charcoal hover:bg-surface-muted font-body text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Undo</span>
                </button>
              )}

              <button
                id="btn-pass"
                type="button"
                aria-label="Pass"
                onClick={() => handleAction('pass')}
                className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-surface text-charcoal border border-hairline transition-colors duration-state-change ease-state-change hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                id="btn-like"
                type="button"
                aria-label="Like"
                onClick={() => handleAction('like')}
                className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-terracotta text-on-terracotta-deep transition-colors duration-state-change ease-state-change hover:bg-terracotta-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <Heart size={20} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />
              </button>

              {remainingCount > 1 && (
                <span className="hidden md:block md:absolute md:right-0 font-body text-label-sm text-warm-gray tabular-nums">
                  {remainingCount} waiting
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="w-full max-w-lg bg-surface border border-hairline rounded-xl p-10 flex flex-col items-center text-center gap-5 animate-card-enter">
            <h1 className="font-headline text-headline-lg text-charcoal text-balance">
              You’ve seen everyone nearby for now
            </h1>
            <p className="font-body text-body-lg text-warm-gray text-pretty max-w-md">
              findadate introduces a small, quiet set of people each day. You can revisit profiles you passed on or check in on your matches.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {canUndo && (
                <button
                  type="button"
                  onClick={onUndo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface border border-hairline text-charcoal font-body text-label-lg hover:bg-surface-muted transition-colors"
                >
                  <RotateCcw size={16} strokeWidth={1.75} />
                  Undo last
                </button>
              )}
              <button
                type="button"
                onClick={onResetDeck}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta text-on-terracotta-deep font-body text-label-lg hover:bg-terracotta-deep transition-colors"
              >
                Revisit profiles
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
