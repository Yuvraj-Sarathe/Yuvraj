export type Role = 'contributor' | 'admin';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  location?: string;
  timezone?: string;
  skills: string[];
  availability: string[];
  role: Role;
}

export interface Project {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  description: string;
  stars: number;
  forks: number;
  lastCommit: string;
  tags: string[];
  lookingFor: string[];
  compatibility: number; // percentage integer
}

export interface Match {
  id: string;
  projectId: string;
  userId: string;
  matchedAt: string;
  status: 'Pending' | 'Intro Sent' | 'In Conversation' | 'Archived';
  matchedTags: string[];
  lastContact: string; 
  notes?: string;
}

export interface MatchRowData {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  matchedAt: string;
  status: 'Pending' | 'Intro Sent' | 'In Conversation' | 'Archived';
  tags: string[];
  lastContact: string;
  notes: string;
}

export interface Contributor {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  location?: string;
  bio: string;
  tags: string[];
  availability: string[];
  similarActivity: number;
  matchPercent: number;
}

export type SwipeCardData = Project | Contributor;

export interface MatchEvent {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  [key: string]: unknown;
}

export interface Repo {
  id: string;
  name: string;
  description: string | null;
  fork: boolean;
  stars?: number;
  language?: string;
}
