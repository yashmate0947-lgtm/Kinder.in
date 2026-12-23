import { useState, useRef, FormEvent, DragEvent, ChangeEvent } from 'react';
import {
  Check,
  Upload,
  Plus,
  Trash2,
  Star,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { UserProfile } from '../types';
import {
  AVAILABLE_PROMPTS,
  LOOKING_FOR_OPTIONS,
  SUGGESTED_INTERESTS,
} from '../data/seed';
import { processUploadedImage } from '../utils/imageUpload';
import { Portrait } from './Portrait';

interface ProfileViewProps {
  userProfile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  storageWarning?: string | null;
}

const MAX_PHOTOS = 6;

export function ProfileView({
  userProfile,
  onSaveProfile,
  storageWarning,
}: ProfileViewProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [draft, setDraft] = useState<UserProfile>(userProfile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

  const addFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceFileInputRef = useRef<HTMLInputElement | null>(null);

  const photos = draft.photos.length > 0 ? draft.photos : draft.photo ? [draft.photo] : [];

  function flashSaved() {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  }

  function applyPhotosUpdate(nextPhotos: string[]) {
    const nextPrimary = nextPhotos[0] ?? '';
    const updated: UserProfile = {
      ...draft,
      photos: nextPhotos,
      photo: nextPrimary,
    };
    setDraft(updated);
    onSaveProfile(updated);
    if (previewPhotoIndex >= nextPhotos.length) {
      setPreviewPhotoIndex(Math.max(0, nextPhotos.length - 1));
    }
    flashSaved();
  }

  async function handleFiles(fileList: FileList | File[], replaceAt: number | null = null) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setPhotoError(null);
    setIsUploading(true);

    try {
      if (replaceAt !== null) {
        const processed = await processUploadedImage(files[0]);
        const nextPhotos = [...photos];
        nextPhotos[replaceAt] = processed.dataUrl;
        applyPhotosUpdate(nextPhotos);
      } else {
        const remainingSlots = MAX_PHOTOS - photos.length;
        if (remainingSlots <= 0) {
          setPhotoError(`You can add up to ${MAX_PHOTOS} photos. Remove one to upload another.`);
          return;
        }

        const slice = files.slice(0, remainingSlots);
        const uploadedUrls: string[] = [];

        for (const file of slice) {
          const processed = await processUploadedImage(file);
          uploadedUrls.push(processed.dataUrl);
        }

        if (files.length > remainingSlots) {
          setPhotoError(`Added ${uploadedUrls.length} photo${uploadedUrls.length === 1 ? '' : 's'}. Maximum is ${MAX_PHOTOS}.`);
        }

        applyPhotosUpdate([...photos, ...uploadedUrls]);
      }
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Something went wrong while adding that image.'
      );
    } finally {
      setIsUploading(false);
      setReplacingIndex(null);
      if (addFileInputRef.current) addFileInputRef.current.value = '';
      if (replaceFileInputRef.current) replaceFileInputRef.current.value = '';
    }
  }

  function handleAddInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      void handleFiles(event.target.files, null);
    }
  }

  function handleReplaceInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && replacingIndex !== null) {
      void handleFiles(event.target.files, replacingIndex);
    }
  }

  function triggerReplace(index: number) {
    setReplacingIndex(index);
    replaceFileInputRef.current?.click();
  }

  function handleSetPrimary(index: number) {
    if (index === 0 || !photos[index]) return;
    const selected = photos[index];
    const nextPhotos = [selected, ...photos.filter((_, i) => i !== index)];
    setPhotoError(null);
    setPreviewPhotoIndex(0);
    applyPhotosUpdate(nextPhotos);
  }

  function handleRemovePhoto(index: number) {
    if (photos.length <= 1) {
      setPhotoError('Keep at least one photo, or use Replace to swap it out.');
      return;
    }
    const nextPhotos = photos.filter((_, i) => i !== index);
    setPhotoError(null);
    applyPhotosUpdate(nextPhotos);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      void handleFiles(event.dataTransfer.files, null);
    }
  }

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
      neighborhood: draft.neighborhood.trim(),
      shortLocation: shortCity || userProfile.shortLocation,
      occupation: draft.occupation.trim(),
      bio: draft.bio.trim(),
      promptA: draft.promptA.trim(),
      secondaryPromptA: draft.secondaryPromptA.trim(),
      photos,
      photo: photos[0] ?? '',
    };
    onSaveProfile(nextProfile);
    setDraft(nextProfile);
    flashSaved();
  }

  const activePreviewPhoto = photos[previewPhotoIndex] ?? photos[0] ?? '';

  return (
    <main className="flex-1 min-h-screen px-5 sm:px-8 lg:px-page-margin pt-8 pb-24 md:py-12">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 animate-surface-fade">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal">
              Your Profile
            </h1>
            <p className="font-body text-body-md text-warm-gray">
              Upload up to six photos, share a couple of quiet notes, and preview your card.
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
              onClick={() => {
                setPreviewPhotoIndex(0);
                setMode('preview');
              }}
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

        {/* Hidden file inputs */}
        <input
          ref={addFileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleAddInputChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
        <input
          ref={replaceFileInputRef}
          type="file"
          accept="image/*"
          onChange={handleReplaceInputChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        {mode === 'preview' ? (
          <div className="flex flex-col items-center gap-5">
            <article className="w-full bg-surface border border-hairline rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-card-enter">
              <div className="md:col-span-5 bg-surface-muted min-h-[380px] md:min-h-[480px] relative group">
                <Portrait
                  src={activePreviewPhoto}
                  alt={`Portrait ${previewPhotoIndex + 1} of ${draft.name}`}
                  name={draft.name}
                  className="w-full h-full"
                />

                {photos.length > 1 && (
                  <>
                    {/* Subtle progress indicator bars */}
                    <div className="absolute top-3 inset-x-3 flex items-center gap-1.5">
                      {photos.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`View photo ${idx + 1}`}
                          onClick={() => setPreviewPhotoIndex(idx)}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            idx === previewPhotoIndex
                              ? 'bg-surface'
                              : 'bg-surface/45 hover:bg-surface/75'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setPreviewPhotoIndex((idx) => (idx - 1 + photos.length) % photos.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/85 text-charcoal border border-hairline opacity-90 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                    >
                      <ChevronLeft size={16} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() =>
                        setPreviewPhotoIndex((idx) => (idx + 1) % photos.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/85 text-charcoal border border-hairline opacity-90 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                    >
                      <ChevronRight size={16} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>

              <div className="md:col-span-7 p-7 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-charcoal text-balance">
                      {draft.name}, {draft.age}
                    </h2>
                    <p className="font-body text-body-md text-warm-gray">
                      {draft.neighborhood ? `${draft.neighborhood}, ` : ''}
                      {draft.city}
                      {draft.lookingFor ? ` · ${draft.lookingFor}` : ''}
                    </p>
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

                <div className="flex flex-col gap-3">
                  <div className="bg-background border border-hairline rounded-md p-5 flex flex-col gap-2">
                    <span className="font-body text-label-md text-warm-gray">
                      {draft.promptQ}
                    </span>
                    <p className="font-headline text-headline-sm text-charcoal text-pretty">
                      {draft.promptA}
                    </p>
                  </div>

                  {draft.secondaryPromptA && (
                    <div className="bg-background border border-hairline rounded-md p-4 flex flex-col gap-1">
                      <span className="font-body text-label-md text-warm-gray">
                        {draft.secondaryPromptQ}
                      </span>
                      <p className="font-body text-body-md text-charcoal text-pretty">
                        {draft.secondaryPromptA}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
            <p className="font-body text-body-sm text-warm-gray tabular-nums">
              {photos.length > 1
                ? `Showing photo ${previewPhotoIndex + 1} of ${photos.length} · Use arrows to switch.`
                : 'This is how your introduction appears to others in Discover.'}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-surface border border-hairline rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col gap-8"
          >
            {/* Photo Gallery & Uploader */}
            <section aria-label="Photos" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-body text-title-md text-charcoal">Your photos</h2>
                  <p className="font-body text-body-sm text-warm-gray tabular-nums">
                    {photos.length} of {MAX_PHOTOS} added · Your first photo is shown on Discover.
                  </p>
                </div>

                {photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => addFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background border border-hairline text-charcoal font-body text-label-md hover:bg-surface-muted transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta whitespace-nowrap"
                  >
                    <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
                    {isUploading ? 'Processing…' : 'Upload photo'}
                  </button>
                )}
              </div>

              {/* Error or Storage Warnings */}
              {(photoError || storageWarning) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 px-4 py-3 rounded-md bg-terracotta-tint border border-terracotta/25 text-on-terracotta-tint font-body text-body-sm"
                >
                  <AlertCircle size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" />
                  <span>{photoError ?? storageWarning}</span>
                </div>
              )}

              {/* Photo Grid with Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`grid grid-cols-2 sm:grid-cols-3 gap-4 rounded-lg transition-colors ${
                  isDragging
                    ? 'p-2 bg-terracotta-tint/45 ring-2 ring-dashed ring-terracotta'
                    : ''
                }`}
              >
                {photos.map((src, index) => {
                  const isPrimary = index === 0;
                  return (
                    <div
                      key={`${index}-${src.slice(-24)}`}
                      className="group relative aspect-[3/4] rounded-md overflow-hidden bg-surface-muted border border-hairline flex flex-col"
                    >
                      <Portrait
                        src={src}
                        alt={`Profile photo ${index + 1} of ${draft.name}`}
                        name={draft.name}
                        className="w-full h-full"
                      />

                      {/* Subtle top label for Primary photo */}
                      {isPrimary && (
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-surface/92 text-charcoal font-body text-[11px] font-medium border border-hairline">
                          Main
                        </span>
                      )}

                      {/* Action scrim on hover/focus */}
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-charcoal/80 via-charcoal/45 to-transparent flex items-center justify-between gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
                        <div className="flex items-center gap-1.5">
                          {!isPrimary ? (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(index)}
                              aria-label={`Set photo ${index + 1} as main portrait`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface/95 text-charcoal font-body text-[11px] font-medium hover:bg-terracotta hover:text-on-terracotta-deep transition-colors whitespace-nowrap"
                            >
                              <Star size={11} strokeWidth={2} aria-hidden="true" />
                              Set main
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => triggerReplace(index)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface/95 text-charcoal font-body text-[11px] font-medium hover:bg-surface transition-colors whitespace-nowrap"
                            >
                              Replace
                            </button>
                          )}
                        </div>

                        {photos.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(index)}
                            aria-label={`Remove photo ${index + 1}`}
                            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface/95 text-charcoal hover:bg-error hover:text-on-error transition-colors shrink-0"
                          >
                            <Trash2 size={13} strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Add / Drop tile when under limit */}
                {photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => addFileInputRef.current?.click()}
                    className="aspect-[3/4] rounded-md border border-dashed border-hairline bg-background hover:bg-surface-muted hover:border-terracotta/50 transition-colors flex flex-col items-center justify-center gap-2 px-4 text-center disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                  >
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-hairline text-warm-gray">
                      <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-body text-label-md text-charcoal">
                      {isDragging ? 'Drop photo here' : 'Add photo'}
                    </span>
                    <span className="font-body text-[11px] text-warm-gray">
                      Click or drag &amp; drop
                    </span>
                  </button>
                )}
              </div>
            </section>

            {/* Basics */}
            <div className="border-t border-hairline pt-7 flex flex-col gap-5">
              <h2 className="font-body text-title-md text-charcoal">Basic details</h2>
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  <label htmlFor="profile-edit-neighborhood" className="font-body text-label-md text-warm-gray">
                    Neighborhood
                  </label>
                  <input
                    id="profile-edit-neighborhood"
                    type="text"
                    value={draft.neighborhood}
                    onChange={(e) => setDraft({ ...draft, neighborhood: e.target.value })}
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

              <div className="flex flex-col gap-2">
                <span className="font-body text-label-md text-warm-gray">Looking for</span>
                <div className="flex flex-wrap gap-2">
                  {LOOKING_FOR_OPTIONS.map((option) => {
                    const selected = draft.lookingFor === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setDraft({ ...draft, lookingFor: option })}
                        className={`inline-flex items-center rounded-full border px-4 py-1.5 font-body text-label-md transition-colors whitespace-nowrap ${
                          selected
                            ? 'bg-terracotta-tint border-terracotta/30 text-on-terracotta-tint'
                            : 'bg-background border-hairline text-charcoal hover:bg-surface-muted'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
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

            {/* Interests */}
            <div className="border-t border-hairline pt-7 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-body text-title-md text-charcoal">Three interests</h2>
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

            {/* Conversation Prompts */}
            <div className="border-t border-hairline pt-7 flex flex-col gap-6">
              <h2 className="font-body text-title-md text-charcoal">Conversation prompts</h2>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-edit-prompt-q" className="font-body text-label-md text-warm-gray">
                    Primary prompt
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
                <textarea
                  aria-label="Primary prompt answer"
                  rows={2}
                  maxLength={180}
                  value={draft.promptA}
                  onChange={(e) => setDraft({ ...draft, promptA: e.target.value })}
                  className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-headline text-headline-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta resize-none"
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-edit-prompt-q2" className="font-body text-label-md text-warm-gray">
                    Second prompt (shown in full profile)
                  </label>
                  <select
                    id="profile-edit-prompt-q2"
                    value={draft.secondaryPromptQ}
                    onChange={(e) => setDraft({ ...draft, secondaryPromptQ: e.target.value })}
                    className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta"
                  >
                    {AVAILABLE_PROMPTS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  aria-label="Second prompt answer"
                  rows={2}
                  maxLength={180}
                  value={draft.secondaryPromptA}
                  onChange={(e) => setDraft({ ...draft, secondaryPromptA: e.target.value })}
                  placeholder="Share another small detail that makes starting a conversation easy..."
                  className="px-3.5 py-2.5 rounded-sm bg-background border border-hairline font-body text-body-md text-charcoal placeholder:text-warm-gray/70 focus:outline-none focus:ring-2 focus:ring-terracotta resize-none"
                />
              </div>
            </div>

            {/* Discovery Preferences */}
            <div className="border-t border-hairline pt-7 flex flex-col gap-4">
              <h2 className="font-body text-title-md text-charcoal">Discovery preferences</h2>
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
                        setDraft({
                          ...draft,
                          ageMin: Math.min(Number(e.target.value) || 18, draft.ageMax - 1),
                        })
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
                        setDraft({
                          ...draft,
                          ageMax: Math.max(Number(e.target.value) || 40, draft.ageMin + 1),
                        })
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
