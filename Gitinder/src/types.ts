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
  status: 'Pending' | 'Intro Sent' | 'In Conversation';
  matchedTags: string[];
  lastContact: string; 
  notes?: string;
}
