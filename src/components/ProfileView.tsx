import { useState, FormEvent } from 'react';
import { Check } from 'lucide-react';
import { UserProfile } from '../types';
import { AVAILABLE_PROMPTS, SUGGESTED_INTERESTS } from '../data/seed';
import { Portrait } from './Portrait';

interface ProfileViewProps {
  userProfile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
}

export function ProfileView({ userProfile, onSaveProfile }: ProfileViewProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [draft, setDraft] = useState<UserProfile>(userProfile);
  const [savedNotice, setSavedNotice] = useState(false);

  function toggleTag(tag: string) {
    setDraft((prev) => {
      if (prev.tags.includes(tag)) {
        return { ...prev, tags: prev.tags.filter((t) => t !== tag) };
      }
      if (prev.tags.length >= 3) {
        return { ...prev, tags: [...prev.tags.slice(1), tag] };
      }
      return { ...prev, tags: [...prev.tags, tag] };
    });
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    const shortCity = draft.city.split(',')[0]?.trim() || draft.city.trim();
    const nextProfile: UserProfile = {
      ...draft,
      name: draft.name.trim() || userProfile.name,
      city: draft.city.trim() || userProfile.city,
      shortLocation: shortCity || userProfile.shortLocation,
      bio: draft.bio.trim(),
      promptA: draft.promptA.trim(),
    };
    onSaveProfile(nextProfile);
    setDraft(nextProfile);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  }

  return (
    <main className="flex-1 min-h-screen px-5 sm:px-8 lg:px-page-margin pt-8 pb-24 md:py-12">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 animate-surface-fade">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal">
              Your Profile
            </h1>
            <p className="font-body text-body-md text-warm-gray">
              Keep it quiet and honest — one portrait, a short note, three interests.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Profile mode"
            className="inline-flex items-center gap-1 p-1 bg-surface-muted rounded-full self-start sm:self-auto"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'edit'}
              onClick={() => setMode('edit')}
              className={`px-4 py-1.5 rounded-full font-body text-label-md transition-colors whitespace-nowrap ${
                mode === 'edit'
                  ? 'bg-surface text-charcoal border border-hairline'
                  : 'text-warm-gray hover:text-charcoal'
              }`}
            >
              Edit
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'preview'}
              onClick={() => setMode('preview')}
              className={`px-4 py-1.5 rounded-full font-body text-label-md transition-colors whitespace-nowrap ${
                mode === 'preview'
                  ? 'bg-surface text-charcoal border border-hairline'
                  : 'text-warm-gray hover:text-charcoal'
              }`}
            >
              Preview Card
            </button>
          </div>
        </header>

        {mode === 'preview' ? (
          <div className="flex flex-col items-center gap-5">
            <article className="w-full bg-surface border border-hairline rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-card-enter">
              <div className="md:col-span-5 bg-surface-muted min-h-[380px] md:min-h-[460px]">
                <Portrait
                  src={draft.photo}
                  alt={`Portrait of ${draft.name}`}
                  name={draft.name}
                  className="w-full h-full"
                />
              </div>

              <div className="md:col-span-7 p-7 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal text-balance">
                      {draft.name}, {draft.age}
                    </h2>
                    <p className="font-body text-body-md text-warm-gray">{draft.city}</p>
                  </div>

                  <p className="font-body text-body-lg text-charcoal text-pretty max-w-prose">
                    {draft.bio}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {draft.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full bg-background border border-hairline px-4 py-1.5 font-body text-label-md text-charcoal"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-background border border-hairline rounded-md p-5 flex flex-col gap-2">
                  <span className="font-body text-label-md text-warm-gray">
                    {draft.promptQ}
                  </span>
                  <p className="font-headline text-headline-sm text-charcoal text-pretty">
                    {draft.promptA}
                  </p>
                </div>
              </div>
            </article>
            <p className="font-body text-body-sm text-warm-gray">
              This is how your introduction appears to others in Discover.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-surface border border-hairline rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col gap-8"
          >
            {/* Portrait & Basics */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4 flex flex-col gap-3">
                <div className="aspect-[3/4] w-full rounded-md overflow-hidden bg-surface-muted border border-hairline">
                  <Portrait
                    src={draft.photo}
                    alt={`Portrait of ${draft.name}`}
                    name={draft.name}
                    className="w-full h-full"
                  />
                </div>
                <p className="font-body text-body-sm text-warm-gray">
                  Primary portrait
                </p>
              </div>

              <div className="md:col-span-8 flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3 flex flex-col gap-1.5">
                    <label htmlFor="profile-edit-name" className="font-body text-label-md text-warm-gray">
                      Full name
                    </label>
                    <input
                      id="profile-edit-name"
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-edit-age" className="font-body text-label-md text-warm-gray">
                      Age
                    </label>
                    <input
                      id="profile-edit-age"
                      type="number"
                      min={18}
                      max={99}
                      value={draft.age}
                      onChange={(e) =>
                        setDraft({ ...draft, age: Number(e.target.value) || draft.age })
                      }
                      className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-edit-city" className="font-body text-label-md text-warm-gray">
                      City
                    </label>
                    <input
                      id="profile-edit-city"
                      type="text"
                      value={draft.city}
                      onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                      className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-edit-occupation" className="font-body text-label-md text-warm-gray">
                      Occupation
                    </label>
                    <input
                      id="profile-edit-occupation"
                      type="text"
                      value={draft.occupation}
                      onChange={(e) => setDraft({ ...draft, occupation: e.target.value })}
                      className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-edit-bio" className="font-body text-label-md text-warm-gray">
                    Short bio
                  </label>
                  <textarea
                    id="profile-edit-bio"
                    rows={3}
                    maxLength={240}
                    value={draft.bio}
                    onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                    className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta resize-none"
                  />
                  <span className="font-body text-label-sm text-warm-gray text-right tabular-nums">
                    {draft.bio.length}/240
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-hairline pt-7 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-body text-title-md text-charcoal">Three interests</span>
                <span className="font-body text-label-sm text-warm-gray tabular-nums">
                  {draft.tags.length} of 3 selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_INTERESTS.map((tag) => {
                  const selected = draft.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      aria-pressed={selected}
                      className={`inline-flex items-center rounded-full border px-4 py-1.5 font-body text-label-md transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-terracotta-tint border-terracotta/30 text-on-terracotta-tint'
                          : 'bg-background border-hairline text-charcoal hover:bg-surface-muted'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-hairline pt-7 flex flex-col gap-4">
              <span className="font-body text-title-md text-charcoal">Conversation prompt</span>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-edit-prompt-q" className="font-body text-label-md text-warm-gray">
                  Prompt question
                </label>
                <select
                  id="profile-edit-prompt-q"
                  value={draft.promptQ}
                  onChange={(e) => setDraft({ ...draft, promptQ: e.target.value })}
                  className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta"
                >
                  {AVAILABLE_PROMPTS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-edit-prompt-a" className="font-body text-label-md text-warm-gray">
                  Your answer
                </label>
                <textarea
                  id="profile-edit-prompt-a"
                  rows={2}
                  maxLength={180}
                  value={draft.promptA}
                  onChange={(e) => setDraft({ ...draft, promptA: e.target.value })}
                  className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-headline text-headline-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta resize-none"
                />
              </div>
            </div>

            <div className="border-t border-hairline pt-7 flex flex-col gap-4">
              <span className="font-body text-title-md text-charcoal">Discovery preferences</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="pref-distance" className="font-body text-label-md text-warm-gray">
                      Maximum distance
                    </label>
                    <span className="font-body text-label-md text-charcoal tabular-nums">
                      {draft.maxDistanceMiles} miles
                    </span>
                  </div>
                  <input
                    id="pref-distance"
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={draft.maxDistanceMiles}
                    onChange={(e) =>
                      setDraft({ ...draft, maxDistanceMiles: Number(e.target.value) })
                    }
                    className="accent-terracotta"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-label-md text-warm-gray">Age range</span>
                    <span className="font-body text-label-md text-charcoal tabular-nums">
                      {draft.ageMin}–{draft.ageMax}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      aria-label="Minimum age"
                      type="number"
                      min={18}
                      max={draft.ageMax - 1}
                      value={draft.ageMin}
                      onChange={(e) =>
                        setDraft({ ...draft, ageMin: Math.min(Number(e.target.value) || 18, draft.ageMax - 1) })
                      }
                      className="w-20 px-3 py-1.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal tabular-nums"
                    />
                    <span className="text-warm-gray">to</span>
                    <input
                      aria-label="Maximum age"
                      type="number"
                      min={draft.ageMin + 1}
                      max={99}
                      value={draft.ageMax}
                      onChange={(e) =>
                        setDraft({ ...draft, ageMax: Math.max(Number(e.target.value) || 40, draft.ageMin + 1) })
                      }
                      className="w-20 px-3 py-1.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-hairline">
              <div className="h-5 flex items-center">
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 font-body text-label-md text-success animate-surface-fade">
                    <Check size={15} strokeWidth={2} />
                    Changes saved
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-terracotta text-on-terracotta-deep font-body text-label-lg hover:bg-terracotta-deep transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                Save profile
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
