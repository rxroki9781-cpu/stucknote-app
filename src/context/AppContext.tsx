import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { Note, NoteStatus, Subject, ThemeColors, ThemeMode, TutorQuestion, TutorQuestionStatus } from '../types';
import { getThemeColors } from '../constants/theme';
import { storageService, DEFAULT_SUBJECTS } from '../storage/storage';

export type ScreenType = 'home' | 'subjectDetail' | 'addNote' | 'tutorQuestions';

interface AppContextValue {
  themeMode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  subjects: Subject[];
  notes: Note[];
  tutorQuestions: TutorQuestion[];
  isLoading: boolean;
  activeScreen: ScreenType;
  selectedSubjectId: string | null;
  addSubject: (name: string) => Promise<Subject | null>;
  deleteSubject: (subjectId: string) => Promise<boolean>;
  addNote: (input: { subjectId: string; topicTitle: string; whereGotStuck: string; solutionLogic: string }) => Promise<Note>;
  updateNoteStatus: (noteId: string, status: NoteStatus) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  addTutorQuestion: (input: { subjectName: string; whatQuestion: string; pageNo: string; questionNo: string }) => Promise<TutorQuestion>;
  updateTutorQuestionStatus: (questionId: string, status: TutorQuestionStatus) => Promise<void>;
  deleteTutorQuestion: (questionId: string) => Promise<void>;
  getStuckCountForSubject: (subjectId: string) => number;
  getTotalCountForSubject: (subjectId: string) => number;
  navigateToHome: () => void;
  navigateToSubject: (subjectId: string) => void;
  navigateToAddNote: (preselectedSubjectId?: string) => void;
  navigateToTutorQuestions: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tutorQuestions, setTutorQuestions] = useState<TutorQuestion[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeScreen, setActiveScreen] = useState<ScreenType>('home');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // Load initial data from AsyncStorage
  useEffect(() => {
    async function loadData() {
      try {
        const [savedTheme, savedSubjects, savedNotes, savedTutorQuestions] = await Promise.all([
          storageService.getTheme(),
          storageService.getSubjects(),
          storageService.getNotes(),
          storageService.getTutorQuestions(),
        ]);
        setThemeMode(savedTheme);
        setSubjects(savedSubjects);
        setNotes(savedNotes);
        setTutorQuestions(savedTutorQuestions);
      } catch (err) {
        console.error('Failed to load initial data', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const colors = useMemo(() => getThemeColors(themeMode), [themeMode]);

  const toggleTheme = useCallback(async () => {
    const nextMode: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextMode);
    await storageService.setTheme(nextMode);
  }, [themeMode]);

  const addSubject = useCallback(async (name: string): Promise<Subject | null> => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    // Check duplicate (case insensitive)
    const exists = subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) return null;

    const newSubject: Subject = {
      id: `subj-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: trimmed,
      createdAt: Date.now(),
      isDefault: false,
    };

    const updated = [...subjects, newSubject];
    setSubjects(updated);
    await storageService.saveSubjects(updated);
    return newSubject;
  }, [subjects]);

  const deleteSubject = useCallback(async (subjectId: string): Promise<boolean> => {
    const updatedSubjects = subjects.filter((s) => s.id !== subjectId);
    // Also remove associated notes
    const updatedNotes = notes.filter((n) => n.subjectId !== subjectId);

    setSubjects(updatedSubjects);
    setNotes(updatedNotes);

    if (selectedSubjectId === subjectId) {
      setSelectedSubjectId(null);
      setActiveScreen('home');
    }

    await Promise.all([
      storageService.saveSubjects(updatedSubjects),
      storageService.saveNotes(updatedNotes),
    ]);

    return true;
  }, [subjects, notes, selectedSubjectId]);

  const addNote = useCallback(async (input: {
    subjectId: string;
    topicTitle: string;
    whereGotStuck: string;
    solutionLogic: string;
  }): Promise<Note> => {
    const newNote: Note = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      subjectId: input.subjectId,
      topicTitle: input.topicTitle.trim(),
      whereGotStuck: input.whereGotStuck.trim(),
      solutionLogic: input.solutionLogic.trim(),
      status: 'stuck', // New notes start as 'stuck' by default
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      createdAt: Date.now(),
    };

    const updated = [newNote, ...notes];
    setNotes(updated);
    await storageService.saveNotes(updated);
    return newNote;
  }, [notes]);

  const updateNoteStatus = useCallback(async (noteId: string, status: NoteStatus): Promise<void> => {
    const updated = notes.map((note) => {
      if (note.id === noteId) {
        // If still stuck, re-schedule for tomorrow
        const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        return {
          ...note,
          status,
          scheduledFor: status === 'stuck' ? tomorrow : note.scheduledFor,
          lastReviewedAt: Date.now(),
        };
      }
      return note;
    });

    setNotes(updated);
    await storageService.saveNotes(updated);
  }, [notes]);

  const deleteNote = useCallback(async (noteId: string): Promise<void> => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    await storageService.saveNotes(updated);
  }, [notes]);

  const addTutorQuestion = useCallback(async (input: {
    subjectName: string;
    whatQuestion: string;
    pageNo: string;
    questionNo: string;
  }): Promise<TutorQuestion> => {
    const newQuestion: TutorQuestion = {
      id: `tq-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      subjectName: input.subjectName.trim(),
      whatQuestion: input.whatQuestion.trim(),
      pageNo: input.pageNo.trim(),
      questionNo: input.questionNo.trim(),
      status: 'pending',
      createdAt: Date.now(),
    };

    const updated = [newQuestion, ...tutorQuestions];
    setTutorQuestions(updated);
    await storageService.saveTutorQuestions(updated);
    return newQuestion;
  }, [tutorQuestions]);

  const updateTutorQuestionStatus = useCallback(async (
    questionId: string,
    status: TutorQuestionStatus
  ): Promise<void> => {
    const updated = tutorQuestions.map((q) => (q.id === questionId ? { ...q, status } : q));
    setTutorQuestions(updated);
    await storageService.saveTutorQuestions(updated);
  }, [tutorQuestions]);

  const deleteTutorQuestion = useCallback(async (questionId: string): Promise<void> => {
    const updated = tutorQuestions.filter((q) => q.id !== questionId);
    setTutorQuestions(updated);
    await storageService.saveTutorQuestions(updated);
  }, [tutorQuestions]);

  const getStuckCountForSubject = useCallback((subjectId: string): number => {
    return notes.filter((n) => n.subjectId === subjectId && n.status === 'stuck').length;
  }, [notes]);

  const getTotalCountForSubject = useCallback((subjectId: string): number => {
    return notes.filter((n) => n.subjectId === subjectId).length;
  }, [notes]);

  const navigateToHome = useCallback(() => {
    setActiveScreen('home');
  }, []);

  const navigateToSubject = useCallback((subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setActiveScreen('subjectDetail');
  }, []);

  const navigateToAddNote = useCallback((preselectedSubjectId?: string) => {
    if (preselectedSubjectId) {
      setSelectedSubjectId(preselectedSubjectId);
    }
    setActiveScreen('addNote');
  }, []);

  const navigateToTutorQuestions = useCallback(() => {
    setActiveScreen('tutorQuestions');
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      colors,
      toggleTheme,
      subjects,
      notes,
      tutorQuestions,
      isLoading,
      activeScreen,
      selectedSubjectId,
      addSubject,
      deleteSubject,
      addNote,
      updateNoteStatus,
      deleteNote,
      addTutorQuestion,
      updateTutorQuestionStatus,
      deleteTutorQuestion,
      getStuckCountForSubject,
      getTotalCountForSubject,
      navigateToHome,
      navigateToSubject,
      navigateToAddNote,
      navigateToTutorQuestions,
    }),
    [
      themeMode,
      colors,
      toggleTheme,
      subjects,
      notes,
      tutorQuestions,
      isLoading,
      activeScreen,
      selectedSubjectId,
      addSubject,
      deleteSubject,
      addNote,
      updateNoteStatus,
      deleteNote,
      addTutorQuestion,
      updateTutorQuestionStatus,
      deleteTutorQuestion,
      getStuckCountForSubject,
      getTotalCountForSubject,
      navigateToHome,
      navigateToSubject,
      navigateToAddNote,
      navigateToTutorQuestions,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
