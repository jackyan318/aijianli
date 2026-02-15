import { create } from 'zustand';
import type { User, Resume, AISuggestion, Subscription } from '@aijianli/shared';

interface AppState {
  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Resumes
  resumes: Resume[];
  currentResume: Resume | null;
  setResumes: (resumes: Resume[]) => void;
  setCurrentResume: (resume: Resume | null) => void;

  // Suggestions
  suggestions: AISuggestion[];
  setSuggestions: (suggestions: AISuggestion[]) => void;

  // Subscription
  subscription: Subscription | null;
  setSubscription: (subscription: Subscription | null) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // User
  user: null,
  setUser: (user) => set({ user }),

  // Resumes
  resumes: [],
  currentResume: null,
  setResumes: (resumes) => set({ resumes }),
  setCurrentResume: (resume) => set({ currentResume: resume }),

  // Suggestions
  suggestions: [],
  setSuggestions: (suggestions) => set({ suggestions }),

  // Subscription
  subscription: null,
  setSubscription: (subscription) => set({ subscription }),

  // UI State
  isLoading: false,
  setIsLoading: (isLoading) => set({ isLoading }),
  error: null,
  setError: (error) => set({ error }),
}));
