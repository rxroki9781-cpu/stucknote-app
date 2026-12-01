import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { SubjectDetailScreen } from './src/screens/SubjectDetailScreen';
import { AddNoteScreen } from './src/screens/AddNoteScreen';
import { TutorQuestionsScreen } from './src/screens/TutorQuestionsScreen';

const MainNavigator: React.FC = () => {
  const { activeScreen, themeMode, colors, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      {activeScreen === 'home' && <HomeScreen />}
      {activeScreen === 'subjectDetail' && <SubjectDetailScreen />}
      {activeScreen === 'addNote' && <AddNoteScreen />}
      {activeScreen === 'tutorQuestions' && <TutorQuestionsScreen />}
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
