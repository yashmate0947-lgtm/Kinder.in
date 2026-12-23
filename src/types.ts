export type AppView = 'discover' | 'matches' | 'messages' | 'profile';

export interface Profile {
  id: string;
  name: string;
  age: number;
  city: string;
  neighborhood: string;
  occupation: string;
  bio: string;
  photo: string;
  alt: string;
  tags: string[];
  promptQ: string;
  promptA: string;
  secondaryPromptQ: string;
  secondaryPromptA: string;
  distanceMiles: number;
  likesYou: boolean;
}

export interface UserProfile {
  name: string;
  age: number;
  city: string;
  neighborhood: string;
  shortLocation: string;
  occupation: string;
  lookingFor: string;
  bio: string;
  photo: string;
  photos: string[];
  tags: string[];
  promptQ: string;
  promptA: string;
  secondaryPromptQ: string;
  secondaryPromptA: string;
  ageMin: number;
  ageMax: number;
  maxDistanceMiles: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
}

export interface MatchRecord {
  profileId: string;
  matchedAt: string;
  matchedOnLabel: string;
  isNew: boolean;
}

export interface AppState {
  passedIds: string[];
  likedIds: string[];
  matches: MatchRecord[];
  conversations: Record<string, ChatMessage[]>;
  userProfile: UserProfile;
}
