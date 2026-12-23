/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { AppState, AppView, Profile, UserProfile } from './types';
import { ALL_PROFILES, INITIAL_STATE } from './data/seed';
import { Sidebar } from './components/Sidebar';
import { DiscoverView } from './components/DiscoverView';
import { MatchesView } from './components/MatchesView';
import { MessagesView } from './components/MessagesView';
import { ProfileView } from './components/ProfileView';
import { ProfileDetailModal } from './components/ProfileDetailModal';

const STORAGE_KEY = 'kindred_app_state_v1';

interface HistoryEntry {
  profileId: string;
  action: 'pass' | 'like';
  createdMatch: boolean;
}

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return INITIAL_STATE;
    const migratedPhoto =
      !parsed.userProfile?.photo ||
      parsed.userProfile.photo === '/src/assets/images/portrait_user_1798002642097.jpg'
        ? INITIAL_STATE.userProfile.photo
        : parsed.userProfile.photo;
    const savedPhotos = Array.isArray(parsed.userProfile?.photos)
      ? parsed.userProfile.photos
          .filter((item): item is string => typeof item === 'string' && item.length > 0)
          .map((item) =>
            item === '/src/assets/images/portrait_user_1798002642097.jpg'
              ? INITIAL_STATE.userProfile.photo
              : item
          )
      : [];
    const migratedPhotos = savedPhotos.length > 0 ? savedPhotos : [migratedPhoto];

    return {
      passedIds: Array.isArray(parsed.passedIds) ? parsed.passedIds : INITIAL_STATE.passedIds,
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : INITIAL_STATE.likedIds,
      matches: Array.isArray(parsed.matches) ? parsed.matches : INITIAL_STATE.matches,
      conversations:
        parsed.conversations && typeof parsed.conversations === 'object'
          ? parsed.conversations
          : INITIAL_STATE.conversations,
      userProfile: {
        ...INITIAL_STATE.userProfile,
        ...(parsed.userProfile ?? {}),
        photo: migratedPhotos[0],
        photos: migratedPhotos,
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function formatCurrentTime(): string {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `Today, ${timeStr}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>('discover');
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [inspectedProfile, setInspectedProfile] = useState<Profile | null>(null);
  const [mutualMatchBanner, setMutualMatchBanner] = useState<Profile | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Browser storage is nearly full. Consider removing a photo or using a smaller image.'
      );
    }
  }, [state]);

  useEffect(() => {
    const titles: Record<AppView, string> = {
      discover: 'Discover — findadate',
      matches: 'Matches — findadate',
      messages: 'Messages — findadate',
      profile: 'Profile — findadate',
    };
    document.title = titles[activeView];
  }, [activeView]);

  const discoverQueue = useMemo(() => {
    const seen = new Set([...state.passedIds, ...state.likedIds]);
    return ALL_PROFILES.filter((profile) => {
      if (seen.has(profile.id)) return false;
      if (
        profile.age < state.userProfile.ageMin ||
        profile.age > state.userProfile.ageMax
      ) {
        return false;
      }
      if (profile.distanceMiles > state.userProfile.maxDistanceMiles) {
        return false;
      }
      return true;
    });
  }, [state.passedIds, state.likedIds, state.userProfile]);

  const currentDiscoverProfile = discoverQueue[0] ?? null;

  const newMatchesCount = useMemo(
    () =>
      state.matches.filter(
        (m) => (state.conversations[m.profileId]?.length ?? 0) === 0
      ).length,
    [state.matches, state.conversations]
  );

  const activeThreadsCount = useMemo(
    () =>
      state.matches.filter(
        (m) => (state.conversations[m.profileId]?.length ?? 0) > 0
      ).length,
    [state.matches, state.conversations]
  );

  const handlePass = useCallback((profileId: string) => {
    setMutualMatchBanner(null);
    setState((prev) => ({
      ...prev,
      passedIds: prev.passedIds.includes(profileId)
        ? prev.passedIds
        : [...prev.passedIds, profileId],
    }));
    setHistory((prev) => [...prev, { profileId, action: 'pass', createdMatch: false }]);
  }, []);

  const handleLike = useCallback((profileId: string) => {
    const profile = ALL_PROFILES.find((p) => p.id === profileId);
    let createdMatch = false;

    setState((prev) => {
      const alreadyMatched = prev.matches.some((m) => m.profileId === profileId);
      const shouldMatch = Boolean(profile?.likesYou && !alreadyMatched);
      createdMatch = shouldMatch;

      return {
        ...prev,
        likedIds: prev.likedIds.includes(profileId)
          ? prev.likedIds
          : [...prev.likedIds, profileId],
        matches: shouldMatch
          ? [
              {
                profileId,
                matchedAt: new Date().toISOString(),
                matchedOnLabel: 'Just now',
                isNew: true,
              },
              ...prev.matches,
            ]
          : prev.matches,
      };
    });

    if (profile?.likesYou) {
      setMutualMatchBanner(profile);
    } else {
      setMutualMatchBanner(null);
    }

    setHistory((prev) => [...prev, { profileId, action: 'like', createdMatch }]);
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setMutualMatchBanner((banner) =>
        banner?.id === last.profileId ? null : banner
      );
      setState((current) => ({
        ...current,
        passedIds:
          last.action === 'pass'
            ? current.passedIds.filter((id) => id !== last.profileId)
            : current.passedIds,
        likedIds:
          last.action === 'like'
            ? current.likedIds.filter((id) => id !== last.profileId)
            : current.likedIds,
        matches: last.createdMatch
          ? current.matches.filter((m) => m.profileId !== last.profileId)
          : current.matches,
      }));
      return prev.slice(0, -1);
    });
  }, []);

  const handleResetDeck = useCallback(() => {
    setMutualMatchBanner(null);
    setHistory([]);
    setState((prev) => {
      const matchedIds = new Set(prev.matches.map((m) => m.profileId));
      return {
        ...prev,
        passedIds: [],
        likedIds: prev.likedIds.filter((id) => matchedIds.has(id)),
      };
    });
  }, []);

  const handleOpenMessageForMatch = useCallback((profileId: string) => {
    setMutualMatchBanner(null);
    setSelectedConversationId(profileId);
    setActiveView('messages');
  }, []);

  const handleSendMessage = useCallback((profileId: string, text: string) => {
    setState((prev) => {
      const existing = prev.conversations[profileId] ?? [];
      return {
        ...prev,
        matches: prev.matches.map((m) =>
          m.profileId === profileId ? { ...m, isNew: false } : m
        ),
        conversations: {
          ...prev.conversations,
          [profileId]: [
            ...existing,
            {
              id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              sender: 'me',
              text,
              timestamp: formatCurrentTime(),
            },
          ],
        },
      };
    });
  }, []);

  const handleUnmatch = useCallback((profileId: string) => {
    setState((prev) => {
      const nextConversations = { ...prev.conversations };
      delete nextConversations[profileId];
      return {
        ...prev,
        matches: prev.matches.filter((m) => m.profileId !== profileId),
        conversations: nextConversations,
      };
    });
    setSelectedConversationId((current) => (current === profileId ? null : current));
  }, []);

  const handleSaveProfile = useCallback((updated: UserProfile) => {
    setState((prev) => ({
      ...prev,
      userProfile: updated,
    }));
  }, []);

  const isInspectedProfileMatched = Boolean(
    inspectedProfile &&
      state.matches.some((m) => m.profileId === inspectedProfile.id)
  );

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        locationLabel={state.userProfile.shortLocation}
        newMatchesCount={newMatchesCount}
        messagesCount={activeThreadsCount}
      />

      {activeView === 'discover' && (
        <DiscoverView
          profile={currentDiscoverProfile}
          userTags={state.userProfile.tags}
          canUndo={history.length > 0}
          remainingCount={discoverQueue.length}
          mutualMatchBanner={mutualMatchBanner}
          onPass={handlePass}
          onLike={handleLike}
          onUndo={handleUndo}
          onResetDeck={handleResetDeck}
          onDismissMatchBanner={() => setMutualMatchBanner(null)}
          onMessageMatch={handleOpenMessageForMatch}
        />
      )}

      {activeView === 'matches' && (
        <MatchesView
          matches={state.matches}
          profiles={ALL_PROFILES}
          conversations={state.conversations}
          userTags={state.userProfile.tags}
          onOpenProfile={setInspectedProfile}
          onStartMessage={handleOpenMessageForMatch}
          onGoToDiscover={() => setActiveView('discover')}
        />
      )}

      {activeView === 'messages' && (
        <MessagesView
          matches={state.matches}
          profiles={ALL_PROFILES}
          conversations={state.conversations}
          selectedProfileId={selectedConversationId}
          onSelectProfileId={setSelectedConversationId}
          onSendMessage={handleSendMessage}
          onOpenProfile={setInspectedProfile}
          onGoToDiscover={() => setActiveView('discover')}
        />
      )}

      {activeView === 'profile' && (
        <ProfileView
          userProfile={state.userProfile}
          onSaveProfile={handleSaveProfile}
          storageWarning={storageWarning}
        />
      )}

      <ProfileDetailModal
        profile={inspectedProfile}
        sharedTags={
          inspectedProfile
            ? inspectedProfile.tags.filter((tag) =>
                state.userProfile.tags.includes(tag)
              )
            : []
        }
        onClose={() => setInspectedProfile(null)}
        onMessage={isInspectedProfileMatched ? handleOpenMessageForMatch : undefined}
        onUnmatch={isInspectedProfileMatched ? handleUnmatch : undefined}
      />
    </div>
  );
}
