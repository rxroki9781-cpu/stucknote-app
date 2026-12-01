import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, Subject, ThemeMode, TutorQuestion } from '../types';

const STORAGE_KEYS = {
  SUBJECTS: '@stucknote_subjects_v2',
  NOTES: '@stucknote_notes_v2',
  THEME: '@stucknote_theme_v2',
  TUTOR_QUESTIONS: '@stucknote_tutor_questions_v1',
};

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'subj-accounting', name: 'হিসাববিজ্ঞান (Accounting)', createdAt: 1700000000000, isDefault: true },
  { id: 'subj-english', name: 'ইংরেজি (English)', createdAt: 1700000001000, isDefault: true },
  { id: 'subj-math', name: 'গণিত (Math)', createdAt: 1700000002000, isDefault: true },
];

export const INITIAL_SAMPLE_NOTES: Note[] = [
  {
    id: 'note-sample-1',
    subjectId: 'subj-accounting',
    topicTitle: 'বকেয়া আয় বনাম অগ্রিম আয়',
    whereGotStuck: 'আয় অর্জিত হয়েছে কিন্তু টাকা পাওয়া যায়নি—তখন ডেবিট কী হবে আর ক্রেডিট কী হবে গুলিয়ে ফেলি।',
    solutionLogic: 'বকেয়া আয় = সেবা আগে দেওয়া হয়েছে, টাকা পরে পাওয়া যাবে। তাই প্রাপ্য হিসাব ডেবিট, আয় হিসাব ক্রেডিট।\nঅগ্রিম আয় = সেবা দেওয়ার আগেই নগদ টাকা পেয়েছি। তাই নগদ হিসাব ডেবিট, অগ্রিম আয় (দায়) ক্রেডিট।',
    status: 'stuck',
    scheduledFor: new Date().toISOString(),
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'note-sample-2',
    subjectId: 'subj-accounting',
    topicTitle: 'সরলরৈখিক অবচয় নির্ণয় সূত্র',
    whereGotStuck: 'ভগ্নাবেশ মূল্য কি মোট ক্রয়মূল্য থেকে বিয়োগ করতে হবে, নাকি সরাসরি আয়ুষ্কাল দিয়ে ভাগ করতে হবে?',
    solutionLogic: 'বার্ষিক অবচয় = (সম্পত্তির মোট ক্রয়মূল্য - ভগ্নাবেশ মূল্য) ÷ আনুমানিক আয়ুষ্কাল (বছর)। অবশ্যই ভগ্নাবেশ মূল্য আগে বাদ দিতে হবে!',
    status: 'cleared',
    scheduledFor: new Date().toISOString(),
    createdAt: Date.now() - 172800000,
  },
  {
    id: 'note-sample-3',
    subjectId: 'subj-math',
    topicTitle: 'অন্তরীকরণে চেইন রুল (Chain Rule)',
    whereGotStuck: 'কম্পোজিট ফাংশনে কোনটিকে ভেতরের আর কোনটিকে বাইরের ফাংশন হিসেবে ধরে পরপর ডেরিভেটিভ নিতে হবে বুঝতে ভুল হয়।',
    solutionLogic: 'প্রথমে বাইরের মূল ফাংশনের অন্তরীকরণ করতে হবে (ভেতরের অংশ অপরিবর্তিত রেখে), তারপর গুণ আকারে ভেতরের ফাংশনটির ডেরিভেটিভ লিখতে হবে।\nযেমন: d/dx [f(g(x))] = f\'(g(x)) · g\'(x)',
    status: 'stuck',
    scheduledFor: new Date().toISOString(),
    createdAt: Date.now() - 43200000,
  },
  {
    id: 'note-sample-4',
    subjectId: 'subj-english',
    topicTitle: 'Neither / Nor এর Subject-Verb Agreement',
    whereGotStuck: 'একটি সাবজেক্ট একবচন এবং আরেকটি বহুবচন হলে Verb কী অনুযায়ী বসবে?',
    solutionLogic: 'Proximity Rule (নৈকট্য নীতি): Verb-এর সবচেয়ে কাছের সাবজেক্ট অনুযায়ী Verb নির্ধারিত হবে।\nযেমন:\n- Neither the teacher nor the students WERE present.\n- Neither the students nor the teacher WAS present.',
    status: 'stuck',
    scheduledFor: new Date().toISOString(),
    createdAt: Date.now() - 25000000,
  },
];

export const storageService = {
  async getTheme(): Promise<ThemeMode> {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
      return 'dark'; // Dark mode default
    } catch {
      return 'dark';
    }
  },

  async setTheme(theme: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (e) {
      console.error('Error saving theme', e);
    }
  },

  async getSubjects(): Promise<Subject[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(DEFAULT_SUBJECTS));
      return DEFAULT_SUBJECTS;
    } catch {
      return DEFAULT_SUBJECTS;
    }
  },

  async saveSubjects(subjects: Subject[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    } catch (e) {
      console.error('Error saving subjects', e);
    }
  },

  async getNotes(): Promise<Note[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(INITIAL_SAMPLE_NOTES));
      return INITIAL_SAMPLE_NOTES;
    } catch {
      return INITIAL_SAMPLE_NOTES;
    }
  },

  async saveNotes(notes: Note[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving notes', e);
    }
  },

  async getTutorQuestions(): Promise<TutorQuestion[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TUTOR_QUESTIONS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      return [];
    } catch {
      return [];
    }
  },

  async saveTutorQuestions(questions: TutorQuestion[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TUTOR_QUESTIONS, JSON.stringify(questions));
    } catch (e) {
      console.error('Error saving tutor questions', e);
    }
  },
};
