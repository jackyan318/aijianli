// User types
export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'free' | 'premium' | 'admin';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
}

// Resume types
export interface Resume {
  id: string;
  userId: string;
  originalFilename: string;
  fileUrl: string;
  fileSize: number;
  status: ResumeStatus;
  extractedData: ResumeData | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ResumeStatus = 'pending' | 'processing' | 'optimized' | 'failed';

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary?: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  certifications?: Certification[];
  languages?: Language[];
}

export interface PersonalInfo {
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
  github?: string;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description?: string;
  achievements: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  gpa?: string;
  achievements?: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface Language {
  name: string;
  proficiency: 'native' | 'fluent' | 'advanced' | 'intermediate' | 'basic';
}

// AI Suggestion types
export interface AISuggestion {
  id: string;
  resumeId: string;
  category: SuggestionCategory;
  section: string;
  originalText: string | null;
  suggestedText: string;
  reason: string;
  priority: number;
  isApplied: boolean;
  createdAt: Date;
}

export type SuggestionCategory = 'content' | 'format' | 'keyword' | 'grammar' | 'achievement';

// Subscription types
export interface Subscription {
  id: string;
  userId: string;
  stripeSubscriptionId: string | null;
  stripeCustomerId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  canceledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type SubscriptionPlan = 'single' | 'unlimited';
export type SubscriptionStatus = 'active' | 'canceled' | 'expired' | 'past_due';

// Resume Version types
export interface ResumeVersion {
  id: string;
  resumeId: string;
  versionNumber: number;
  content: ResumeData;
  templateId: string;
  isCurrent: boolean;
  createdAt: Date;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
