import { ThemeColors, ThemeMode } from '../types';

export const darkColors: ThemeColors = {
  background: '#090A0F',
  surface: '#12141C',
  surfaceSubtle: '#1A1D27',
  border: '#272A38',
  borderActive: '#3F4458',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  badgeStuckBg: '#3F1219',
  badgeStuckText: '#FF4D6D',
  badgeStuckBorder: '#7F1D1D',
  badgeClearedBg: '#092F20',
  badgeClearedText: '#34D399',
  badgeClearedBorder: '#065F46',
  accent: '#F8FAFC',
  accentContrast: '#090A0F',
  cardShadow: 'rgba(0, 0, 0, 0.5)',
  danger: '#EF4444',
};

export const lightColors: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  border: '#E2E8F0',
  borderActive: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  badgeStuckBg: '#FEE2E2',
  badgeStuckText: '#DC2626',
  badgeStuckBorder: '#FECACA',
  badgeClearedBg: '#D1FAE5',
  badgeClearedText: '#059669',
  badgeClearedBorder: '#A7F3D0',
  accent: '#0F172A',
  accentContrast: '#FFFFFF',
  cardShadow: 'rgba(0, 0, 0, 0.04)',
  danger: '#DC2626',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return mode === 'dark' ? darkColors : lightColors;
};
