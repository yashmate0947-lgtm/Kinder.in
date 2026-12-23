import { useState, useMemo } from 'react';
import { MessageCircle } from 'lucide-react';
import { ChatMessage, MatchRecord, Profile } from '../types';
import { Portrait } from './Portrait';

interface MatchesViewProps {
  matches: MatchRecord[];
  profiles: Profile[];
  conversations: Record<string, ChatMessage[]>;
  userTags: string[];
  onOpenProfile: (profile: Profile) => void;
  onStartMessage: (profileId: string) => void;
  onGoToDiscover: () => void;
}

type MatchFilter = 'all' | 'new' | 'started';

export function MatchesView({
  matches,
  profiles,
  conversations,
  userTags,
  onOpenProfile,
  onStartMessage,
  onGoToDiscover,
}: MatchesViewProps) {
  const [filter, setFilter] = useState<MatchFilter>('all');

  const enriched = useMemo(() => {
    return matches
      .map((record) => {
        const profile = profiles.find((p) => p.id === record.profileId);
        if (!profile) return null;
        const thread = conversations[profile.id] ?? [];
        const sharedCount = profile.tags.filter((t) => userTags.includes(t)).length;
        return { record, profile, thread, sharedCount };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [matches, profiles, conversations, userTags]);

  const filtered = useMemo(() => {
    if (filter === 'new') {
      return enriched.filter((item) => item.thread.length === 0);
    }
    if (filter === 'started') {
      return enriched.filter((item) => item.thread.length > 0);
    }
    return enriched;
  }, [enriched, filter]);

  const newCount = enriched.filter((item) => item.thread.length === 0).length;
  const startedCount = enriched.filter((item) => item.thread.length > 0).length;

  return (
    <main className="flex-1 min-h-screen px-5 sm:px-8 lg:px-page-margin pt-8 pb-24 md:py-12">
      <div className="w-full max-w-5xl mx-auto flex flex-col gap-8 animate-surface-fade">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal text-balance">
              Matches
            </h1>
            <p className="font-body text-body-md text-warm-gray tabular-nums">
              {enriched.length} {enriched.length === 1 ? 'mutual introduction' : 'mutual introductions'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter matches"
            className="inline-flex items-center gap-1 p-1 bg-surface-muted rounded-full self-start sm:self-auto"
          >
            {(
              [
                { id: 'all', label: `All (${enriched.length})` },
                { id: 'new', label: `Awaiting note (${newCount})` },
                { id: 'started', label: `In conversation (${startedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-surface text-charcoal border border-hairline'
                      : 'text-warm-gray hover:text-charcoal'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(({ record, profile, thread, sharedCount }) => (
              <article
                key={profile.id}
                className="bg-surface border border-hairline rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenProfile(profile)}
                  className="aspect-[4/5] w-full bg-surface-muted overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-inset group"
                >
                  <Portrait
                    src={profile.photo}
                    alt={profile.alt}
                    name={profile.name}
                    className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </button>

                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(profile)}
                        className="font-headline text-headline-sm text-charcoal hover:text-terracotta-deep transition-colors text-left truncate"
                      >
                        {profile.name}, {profile.age}
                      </button>
                      <span className="font-body text-label-sm text-warm-gray shrink-0">
                        {record.matchedOnLabel}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-warm-gray">
                      {profile.city.split(',')[0]}
                      {sharedCount > 0 && ` · ${sharedCount} shared ${sharedCount === 1 ? 'interest' : 'interests'}`}
                    </p>

                    <p className="font-body text-body-md text-charcoal/90 line-clamp-2 pt-1">
                      {thread.length > 0
                        ? thread[thread.length - 1].text
                        : profile.promptA}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(profile)}
                      className="font-body text-label-md text-warm-gray hover:text-charcoal transition-colors"
                    >
                      View profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartMessage(profile.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-terracotta-tint text-on-terracotta-tint font-body text-label-md hover:bg-terracotta hover:text-on-terracotta-deep transition-colors whitespace-nowrap"
                    >
                      <MessageCircle size={14} strokeWidth={1.75} aria-hidden="true" />
                      {thread.length > 0 ? 'Reply' : 'Say hello'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-surface border border-hairline rounded-xl p-10 flex flex-col items-center text-center gap-4">
            <h2 className="font-headline text-headline-md text-charcoal">
              {filter === 'all' ? 'No matches yet' : 'Nothing in this view right now'}
            </h2>
            <p className="font-body text-body-md text-warm-gray max-w-md">
              {filter === 'all'
                ? 'When someone you like says yes too, they’ll appear here ready for a quiet conversation.'
                : 'Try switching filters or exploring more profiles in Discover.'}
            </p>
            <button
              type="button"
              onClick={filter === 'all' ? onGoToDiscover : () => setFilter('all')}
              className="mt-1 px-5 py-2.5 rounded-full bg-terracotta text-on-terracotta-deep font-body text-label-lg hover:bg-terracotta-deep transition-colors"
            >
              {filter === 'all' ? 'Explore Discover' : 'Show all matches'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
