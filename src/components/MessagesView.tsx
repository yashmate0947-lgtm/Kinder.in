import { useState, useRef, useEffect, FormEvent } from 'react';
import { Send, ArrowLeft } from 'lucide-react';
import { ChatMessage, MatchRecord, Profile } from '../types';
import { Portrait } from './Portrait';

interface MessagesViewProps {
  matches: MatchRecord[];
  profiles: Profile[];
  conversations: Record<string, ChatMessage[]>;
  selectedProfileId: string | null;
  onSelectProfileId: (profileId: string | null) => void;
  onSendMessage: (profileId: string, text: string) => void;
  onOpenProfile: (profile: Profile) => void;
  onGoToDiscover: () => void;
}

export function MessagesView({
  matches,
  profiles,
  conversations,
  selectedProfileId,
  onSelectProfileId,
  onSendMessage,
  onOpenProfile,
  onGoToDiscover,
}: MessagesViewProps) {
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(selectedProfileId));
  const endRef = useRef<HTMLDivElement | null>(null);

  const matchedProfiles = matches
    .map((record) => profiles.find((p) => p.id === record.profileId))
    .filter((p): p is Profile => Boolean(p));

  const activeProfile =
    matchedProfiles.find((p) => p.id === selectedProfileId) ?? matchedProfiles[0] ?? null;

  const activeThread = activeProfile ? conversations[activeProfile.id] ?? [] : [];

  useEffect(() => {
    if (!selectedProfileId && matchedProfiles.length > 0) {
      onSelectProfileId(matchedProfiles[0].id);
    }
  }, [selectedProfileId, matchedProfiles, onSelectProfileId]);

  useEffect(() => {
    if (selectedProfileId) {
      setMobileShowThread(true);
    }
  }, [selectedProfileId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread.length, activeProfile?.id]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!activeProfile) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(activeProfile.id, trimmed);
    setDraft('');
  }

  if (matchedProfiles.length === 0) {
    return (
      <main className="flex-1 min-h-screen flex items-center justify-center px-6 pb-24 md:py-12">
        <div className="w-full max-w-md bg-surface border border-hairline rounded-xl p-10 flex flex-col items-center text-center gap-4">
          <h1 className="font-headline text-headline-lg text-charcoal">Messages</h1>
          <p className="font-body text-body-md text-warm-gray">
            Your conversations will live here once you match with someone in Discover.
          </p>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="mt-1 px-5 py-2.5 rounded-full bg-terracotta text-on-terracotta-deep font-body text-label-lg hover:bg-terracotta-deep transition-colors"
          >
            Go to Discover
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-screen flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Left Conversation List */}
      <section
        aria-label="Conversations"
        className={`${
          mobileShowThread ? 'hidden md:flex' : 'flex'
        } w-full md:w-80 lg:w-96 shrink-0 flex-col bg-surface border-r border-hairline min-h-screen md:h-screen md:sticky md:top-0`}
      >
        <div className="px-6 pt-8 pb-5 border-b border-hairline">
          <h1 className="font-headline text-headline-lg text-charcoal">Messages</h1>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-hairline">
          {matchedProfiles.map((person) => {
            const thread = conversations[person.id] ?? [];
            const lastMsg = thread[thread.length - 1];
            const isActive = activeProfile?.id === person.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  onSelectProfileId(person.id);
                  setMobileShowThread(true);
                }}
                className={`w-full px-5 py-4 flex items-center gap-3.5 text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-inset ${
                  isActive ? 'bg-terracotta-tint/55' : 'hover:bg-background'
                }`}
              >
                <Portrait
                  src={person.photo}
                  alt={person.alt}
                  name={person.name}
                  className="w-12 h-12 rounded-full shrink-0 bg-surface-muted"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-title-md text-charcoal truncate">
                      {person.name}
                    </span>
                    {lastMsg && (
                      <span className="font-body text-[11px] text-warm-gray shrink-0">
                        {lastMsg.timestamp.includes(',')
                          ? lastMsg.timestamp.split(',')[1]?.trim()
                          : lastMsg.timestamp}
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-warm-gray truncate">
                    {lastMsg
                      ? `${lastMsg.sender === 'me' ? 'You: ' : ''}${lastMsg.text}`
                      : 'New match — start a conversation'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right Active Thread */}
      {activeProfile && (
        <section
          aria-label={`Conversation with ${activeProfile.name}`}
          className={`${
            mobileShowThread ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col bg-background min-h-[calc(100vh-4rem)] md:h-screen md:sticky md:top-0`}
        >
          {/* Thread Header */}
          <header className="px-5 sm:px-8 py-5 bg-surface border-b border-hairline flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowThread(false)}
                aria-label="Back to conversations"
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-charcoal hover:bg-surface-muted transition-colors shrink-0"
              >
                <ArrowLeft size={18} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => onOpenProfile(activeProfile)}
                className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta rounded-md"
              >
                <Portrait
                  src={activeProfile.photo}
                  alt={activeProfile.alt}
                  name={activeProfile.name}
                  className="w-10 h-10 rounded-full shrink-0 bg-surface-muted"
                />
                <div className="min-w-0">
                  <p className="font-headline text-headline-sm text-charcoal leading-tight truncate">
                    {activeProfile.name}, {activeProfile.age}
                  </p>
                  <p className="font-body text-body-sm text-warm-gray truncate">
                    {activeProfile.city}
                  </p>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenProfile(activeProfile)}
              className="px-4 py-1.5 rounded-full bg-background border border-hairline font-body text-label-md text-charcoal hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0"
            >
              View profile
            </button>
          </header>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-8">
            <div className="w-full max-w-2xl mx-auto flex flex-col gap-5">
              {/* Quiet Prompt Context Card */}
              <div className="bg-surface border border-hairline rounded-md p-5 flex flex-col gap-1.5">
                <span className="font-body text-label-sm text-warm-gray">
                  {activeProfile.name.split(' ')[0]} answered: {activeProfile.promptQ}
                </span>
                <p className="font-headline text-headline-sm text-charcoal text-pretty">
                  “{activeProfile.promptA}”
                </p>
              </div>

              {activeThread.length === 0 ? (
                <div className="flex flex-col items-start gap-3 pt-2">
                  <p className="font-body text-body-md text-warm-gray">
                    Start with something specific — or use a quick draft below:
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft(
                        `I loved your answer about "${activeProfile.promptQ.toLowerCase()}." What’s your favorite spot for that around ${activeProfile.city.split(',')[0]}?`
                      )
                    }
                    className="text-left px-4 py-2.5 rounded-md bg-terracotta-tint text-on-terracotta-tint font-body text-body-sm hover:bg-terracotta/20 transition-colors"
                  >
                    Draft a note about {activeProfile.name.split(' ')[0]}’s prompt
                  </button>
                </div>
              ) : (
                activeThread.map((msg) => {
                  const isMe = msg.sender === 'me';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] sm:max-w-[75%] rounded-lg px-4 py-3 font-body text-body-md leading-relaxed ${
                          isMe
                            ? 'bg-terracotta text-on-terracotta-deep'
                            : 'bg-surface border border-hairline text-charcoal'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="font-body text-[11px] text-warm-gray px-1">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="px-5 sm:px-8 py-4 bg-surface border-t border-hairline"
          >
            <div className="w-full max-w-2xl mx-auto flex items-center gap-3">
              <label htmlFor="message-input" className="sr-only">
                Write a note to {activeProfile.name}
              </label>
              <input
                id="message-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a note to ${activeProfile.name.split(' ')[0]}...`}
                className="flex-1 px-4 py-2.5 rounded-full bg-background border border-hairline font-body text-body-md text-charcoal placeholder:text-warm-gray focus:outline-none focus:ring-2 focus:ring-terracotta focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-terracotta text-on-terracotta-deep hover:bg-terracotta-deep disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <Send size={17} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
