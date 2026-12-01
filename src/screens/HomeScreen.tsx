import React, { useState } from 'react';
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
import { SubjectCard } from '../components/SubjectCard';
import { AddSubjectModal } from '../components/AddSubjectModal';

export const HomeScreen: React.FC = () => {
  const {
    colors,
    subjects,
    notes,
    tutorQuestions,
    navigateToSubject,
    navigateToAddNote,
    navigateToTutorQuestions,
  } = useApp();
  const [isAddSubjectVisible, setIsAddSubjectVisible] = useState(false);

  // Total stuck across all subjects
  const totalStuckCount = notes.filter((n) => n.status === 'stuck').length;
  const totalClearedCount = notes.filter((n) => n.status === 'cleared').length;
  const pendingTutorCount = tutorQuestions.filter((q) => q.status === 'pending').length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="StuckNote"
        subtitle="অফলাইন সেলফ-টেস্টিং স্টাডি অ্যাপ"
      />

      {/* Summary Banner */}
      <View style={[styles.summaryBanner, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>আটকে আছি</Text>
          <View style={styles.summaryNumRow}>
            <View style={[styles.statusDot, { backgroundColor: colors.badgeStuckText }]} />
            <Text style={[styles.summaryNum, { color: colors.badgeStuckText }]}>{totalStuckCount}</Text>
          </View>
        </View>

        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />

        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>ক্লিয়ার হয়েছে</Text>
          <View style={styles.summaryNumRow}>
            <View style={[styles.statusDot, { backgroundColor: colors.badgeClearedText }]} />
            <Text style={[styles.summaryNum, { color: colors.badgeClearedText }]}>{totalClearedCount}</Text>
          </View>
        </View>

        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />

        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>মোট নোট</Text>
          <View style={styles.summaryNumRow}>
            <Text style={[styles.summaryNum, { color: colors.textPrimary }]}>{notes.length}</Text>
          </View>
        </View>
      </View>

      {/* Subject Cards List with Tutor Section Header */}
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SubjectCard
            subject={item}
            onPress={() => navigateToSubject(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Question Ask to Tutor Section */}
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={navigateToTutorQuestions}
              style={[
                styles.tutorSectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: pendingTutorCount > 0 ? colors.borderActive : colors.border,
                },
              ]}
            >
              <View style={[styles.tutorIconBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}>
                <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.textPrimary} />
              </View>

              <View style={styles.tutorInfoCol}>
                <Text style={[styles.tutorTitle, { color: colors.textPrimary }]}>
                  টিউটরকে প্রশ্ন জিজ্ঞাসা
                </Text>
                <Text style={[styles.tutorSubtitle, { color: colors.textSecondary }]}>
                  বিষয়, প্রশ্ন, পৃষ্ঠা ও প্রশ্ন নং লিখে রাখুন
                </Text>
              </View>

              <View style={styles.tutorRightCol}>
                {pendingTutorCount > 0 ? (
                  <View
                    style={[
                      styles.tutorBadge,
                      { backgroundColor: colors.badgeStuckBg, borderColor: colors.badgeStuckBorder },
                    ]}
                  >
                    <Text style={[styles.tutorBadgeText, { color: colors.badgeStuckText }]}>
                      {pendingTutorCount}টি বাকি
                    </Text>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.tutorBadge,
                      { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.tutorBadgeText, { color: colors.textSecondary }]}>
                      {tutorQuestions.length}টি
                    </Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </View>
            </TouchableOpacity>

            {/* Subjects Header Row */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>পড়ার বিষয়সমূহ</Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  রিভিশন দিতে যে কোনো বিষয়ে চাপুন
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setIsAddSubjectVisible(true)}
                style={[styles.addSubjectBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={16} color={colors.textPrimary} />
                <Text style={[styles.addSubjectBtnText, { color: colors.textPrimary }]}>নতুন বিষয়</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={[styles.emptyContainer, { borderColor: colors.border }]}>
            <Ionicons name="file-tray-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>কোনো বিষয় যুক্ত নেই</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              উপরে &ldquo;নতুন বিষয়&rdquo; বাটনে চাপ দিয়ে একটি পড়ার বিষয় যোগ করুন।
            </Text>
          </View>
        }
      />

      {/* Floating Action Button: Add Note */}
      <TouchableOpacity
        onPress={() => navigateToAddNote()}
        style={[styles.fab, { backgroundColor: colors.textPrimary }]}
        activeOpacity={0.85}
        accessibilityLabel="নতুন নোট লিখুন"
      >
        <Ionicons name="pencil-outline" size={19} color={colors.background} />
        <Text style={[styles.fabText, { color: colors.background }]}>নতুন নোট</Text>
      </TouchableOpacity>

      <AddSubjectModal
        visible={isAddSubjectVisible}
        onClose={() => setIsAddSubjectVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summaryBanner: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 28,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryNumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  summaryNum: {
    fontSize: 18,
    fontWeight: '800',
  },
  tutorSectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginTop: 10,
    marginBottom: 4,
    gap: 12,
  },
  tutorIconBox: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorInfoCol: {
    flex: 1,
  },
  tutorTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  tutorSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  tutorRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tutorBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  tutorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  addSubjectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  addSubjectBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 90,
    paddingTop: 4,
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
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 25,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
