import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { QuestionBox } from '../components/QuestionBox';

type FilterTab = 'all' | 'stuck' | 'cleared';

export const SubjectDetailScreen: React.FC = () => {
  const {
    colors,
    selectedSubjectId,
    subjects,
    notes,
    navigateToHome,
    navigateToAddNote,
    getStuckCountForSubject,
    getTotalCountForSubject,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const subject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId),
    [subjects, selectedSubjectId]
  );

  const subjectNotes = useMemo(
    () => notes.filter((n) => n.subjectId === selectedSubjectId),
    [notes, selectedSubjectId]
  );

  const filteredNotes = useMemo(() => {
    if (activeFilter === 'stuck') {
      return subjectNotes.filter((n) => n.status === 'stuck');
    }
    if (activeFilter === 'cleared') {
      return subjectNotes.filter((n) => n.status === 'cleared');
    }
    return subjectNotes;
  }, [subjectNotes, activeFilter]);

  if (!subject) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header showBack onBack={navigateToHome} title="বিষয়" />
        <View style={styles.notFoundWrap}>
          <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>
            বিষয়টি পাওয়া যায়নি
          </Text>
          <TouchableOpacity
            onPress={navigateToHome}
            style={[styles.backHomeBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={{ color: colors.accentContrast, fontWeight: '700' }}>হোম স্ক্রিনে ফিরুন</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const stuckCount = getStuckCountForSubject(subject.id);
  const totalCount = getTotalCountForSubject(subject.id);
  const clearedCount = totalCount - stuckCount;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        showBack
        onBack={navigateToHome}
        title={subject.name}
        subtitle={`${stuckCount}টি আটকে আছি / মোট ${totalCount}টি`}
        rightAction={
          <TouchableOpacity
            onPress={() => navigateToAddNote(subject.id)}
            style={[styles.addNoteHeaderBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="নতুন নোট লিখুন"
          >
            <Ionicons name="add" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        }
      />

      {/* Filter Tabs */}
      <View style={[styles.filterBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setActiveFilter('all')}
          style={[
            styles.filterTab,
            activeFilter === 'all'
              ? { backgroundColor: colors.textPrimary }
              : { backgroundColor: colors.surfaceSubtle },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'all'
                ? { color: colors.background, fontWeight: '700' }
                : { color: colors.textSecondary },
            ]}
          >
            সকল ({totalCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveFilter('stuck')}
          style={[
            styles.filterTab,
            activeFilter === 'stuck'
              ? { backgroundColor: colors.badgeStuckText }
              : { backgroundColor: colors.surfaceSubtle },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'stuck'
                ? { color: '#FFFFFF', fontWeight: '700' }
                : { color: colors.badgeStuckText, fontWeight: '600' },
            ]}
          >
            আটকে আছি ({stuckCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveFilter('cleared')}
          style={[
            styles.filterTab,
            activeFilter === 'cleared'
              ? { backgroundColor: colors.badgeClearedText }
              : { backgroundColor: colors.surfaceSubtle },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'cleared'
                ? { color: '#FFFFFF', fontWeight: '700' }
                : { color: colors.badgeClearedText, fontWeight: '600' },
            ]}
          >
            ক্লিয়ার হয়েছে ({clearedCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Instruction Tip */}
      <View style={[styles.instructionTip, { backgroundColor: colors.surfaceSubtle }]}>
        <Ionicons name="bulb-outline" size={15} color={colors.textMuted} />
        <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
          আগে নিজে মনে করার চেষ্টা করুন, তারপর কার্ডে ট্যাপ করে সঠিক যুক্তি যাচাই করুন।
        </Text>
      </View>

      {/* Question Boxes List */}
      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <QuestionBox note={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.emptyContainer, { borderColor: colors.border }]}>
            <Ionicons name="document-text-outline" size={42} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {activeFilter === 'all'
                ? `"${subject.name}" বিষয়ে এখনও কোনো নোট নেই`
                : activeFilter === 'stuck'
                ? 'দারুণ! কোনো সমস্যা আটকে নেই'
                : 'এখনও কোনো নোট ক্লিয়ার হয়নি'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {activeFilter === 'all'
                ? 'পড়তে গিয়ে যেখানে আটকে গেছেন, তা নোট আকারে যুক্ত করুন।'
                : 'প্রতিদিন রিভিশন দিয়ে নিজের সমস্যাগুলো ক্লিয়ার করুন।'}
            </Text>
            {activeFilter === 'all' && (
              <TouchableOpacity
                onPress={() => navigateToAddNote(subject.id)}
                style={[styles.emptyAddBtn, { backgroundColor: colors.textPrimary }]}
              >
                <Ionicons name="add" size={16} color={colors.background} />
                <Text style={[styles.emptyAddBtnText, { color: colors.background }]}>
                  নোট যোগ করুন
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  notFoundWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 16,
    marginBottom: 16,
  },
  backHomeBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addNoteHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  filterTabText: {
    fontSize: 12,
  },
  instructionTip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  instructionText: {
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 18,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  emptyAddBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
