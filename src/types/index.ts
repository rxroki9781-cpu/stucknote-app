export type NoteStatus = 'stuck' | 'cleared';

export type TutorQuestionStatus = 'pending' | 'answered';

export interface Subject {
  id: string;
  name: string;
  createdAt: number;
  isDefault?: boolean;
}

export interface Note {
  id: string;
  subjectId: string;
  topicTitle: string;
  whereGotStuck: string;
  solutionLogic: string;
  status: NoteStatus;
  scheduledFor: string; // ISO date string
  createdAt: number;
  lastReviewedAt?: number;
}

export interface TutorQuestion {
  id: string;
  subjectName: string;
  whatQuestion: string;
  pageNo: string;
  questionNo: string;
  status: TutorQuestionStatus;
  createdAt: number;
}

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderActive: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  badgeStuckBg: string;
  badgeStuckText: string;
  badgeStuckBorder: string;
  badgeClearedBg: string;
  badgeClearedText: string;
  badgeClearedBorder: string;
  accent: string;
  accentContrast: string;
  cardShadow: string;
  danger: string;
}
