import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { TutorQuestion } from '../types';

type FilterTab = 'all' | 'pending' | 'answered';

export const TutorQuestionsScreen: React.FC = () => {
  const {
    colors,
    subjects,
    tutorQuestions,
    addTutorQuestion,
    updateTutorQuestionStatus,
    deleteTutorQuestion,
    navigateToHome,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState<boolean>(tutorQuestions.length === 0);
  const [subjectName, setSubjectName] = useState<string>(
    subjects.length > 0 ? subjects[0].name : ''
  );
  const [whatQuestion, setWhatQuestion] = useState<string>('');
  const [pageNo, setPageNo] = useState<string>('');
  const [questionNo, setQuestionNo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const pendingCount = useMemo(
    () => tutorQuestions.filter((q) => q.status === 'pending').length,
    [tutorQuestions]
  );
  const answeredCount = tutorQuestions.length - pendingCount;

  const filteredQuestions = useMemo(() => {
    if (activeFilter === 'pending') {
      return tutorQuestions.filter((q) => q.status === 'pending');
    }
    if (activeFilter === 'answered') {
      return tutorQuestions.filter((q) => q.status === 'answered');
    }
    return tutorQuestions;
  }, [tutorQuestions, activeFilter]);

  const handleSave = async () => {
    if (!subjectName.trim()) {
      Alert.alert('বিষয় প্রয়োজন', 'অনুগ্রহ করে বিষয়ের নাম লিখুন বা নির্বাচন করুন।');
      return;
    }
    if (!whatQuestion.trim()) {
      Alert.alert('প্রশ্ন প্রয়োজন', 'টিউটরকে কী প্রশ্ন করতে চান তা লিখুন।');
      return;
    }
    if (!pageNo.trim() && !questionNo.trim()) {
      Alert.alert('পৃষ্ঠা বা প্রশ্ন নং প্রয়োজন', 'অন্তত পৃষ্ঠা নং অথবা প্রশ্ন নং লিখুন।');
      return;
    }

    try {
      setIsSubmitting(true);
      await addTutorQuestion({
        subjectName,
        whatQuestion,
        pageNo: pageNo.trim() || '-',
        questionNo: questionNo.trim() || '-',
      });

      setWhatQuestion('');
      setPageNo('');
      setQuestionNo('');
      setIsFormOpen(false);
    } catch {
      Alert.alert('ত্রুটি', 'প্রশ্নটি সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item: TutorQuestion) => {
    Alert.alert(
      'প্রশ্ন মুছে ফেলুন',
      `"${item.subjectName}" বিষয়ের প্রশ্নটি কি মুছে ফেলতে চান?`,
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'মুছে ফেলুন',
          style: 'destructive',
          onPress: () => deleteTutorQuestion(item.id),
        },
      ]
    );
  };

  const renderQuestionCard = ({ item }: { item: TutorQuestion }) => {
    const isPending = item.status === 'pending';

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: isPending ? colors.badgeStuckBorder : colors.border,
          },
        ]}
      >
        {/* Top Row: Subject Badge + Status Badge + Delete */}
        <View style={styles.cardHeader}>
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.subjectTag,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.subjectTagText, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.subjectName}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                isPending
                  ? { backgroundColor: colors.badgeStuckBg, borderColor: colors.badgeStuckBorder }
                  : { backgroundColor: colors.badgeClearedBg, borderColor: colors.badgeClearedBorder },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isPending ? colors.badgeStuckText : colors.badgeClearedText },
                ]}
              />
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: isPending ? colors.badgeStuckText : colors.badgeClearedText },
                ]}
              >
                {isPending ? 'জিজ্ঞাসা বাকি' : 'উত্তর পাওয়া গেছে'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={[styles.deleteBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="প্রশ্ন মুছুন"
          >
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Page No & Question No Meta Pills */}
        <View style={styles.metaRow}>
          <View style={[styles.metaPill, { backgroundColor: colors.surfaceSubtle }]}>
            <Ionicons name="book-outline" size={13} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              পৃষ্ঠা নং: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{item.pageNo}</Text>
            </Text>
          </View>

          <View style={[styles.metaPill, { backgroundColor: colors.surfaceSubtle }]}>
            <Ionicons name="help-circle-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              প্রশ্ন নং: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{item.questionNo}</Text>
            </Text>
          </View>
        </View>

        {/* What Question */}
        <View style={styles.questionBody}>
          <Text style={[styles.questionLabel, { color: colors.textMuted }]}>কী প্রশ্ন :</Text>
          <Text style={[styles.questionText, { color: colors.textPrimary }]}>
            {item.whatQuestion}
          </Text>
        </View>

        {/* Toggle Status Button */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() =>
            updateTutorQuestionStatus(item.id, isPending ? 'answered' : 'pending')
          }
          style={[
            styles.toggleStatusBtn,
            isPending
              ? { backgroundColor: colors.badgeClearedBg, borderColor: colors.badgeClearedBorder }
              : { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name={isPending ? 'checkmark-circle-outline' : 'refresh-outline'}
            size={16}
            color={isPending ? colors.badgeClearedText : colors.textSecondary}
          />
          <Text
            style={[
              styles.toggleStatusText,
              { color: isPending ? colors.badgeClearedText : colors.textSecondary },
            ]}
          >
            {isPending ? 'উত্তর পেয়েছি (ক্লিয়ার করুন)' : 'আবার জিজ্ঞাসা বাকি রাখুন'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Header
        showBack
        onBack={navigateToHome}
        title="টিউটরকে প্রশ্ন"
        subtitle={`বাকি ${pendingCount}টি / মোট ${tutorQuestions.length}টি`}
        rightAction={
          <TouchableOpacity
            onPress={() => setIsFormOpen((prev) => !prev)}
            style={[
              styles.headerToggleBtn,
              {
                backgroundColor: isFormOpen ? colors.surfaceSubtle : colors.accent,
                borderColor: colors.border,
              },
            ]}
            activeOpacity={0.75}
            accessibilityLabel={isFormOpen ? 'ফর্ম বন্ধ করুন' : 'নতুন প্রশ্ন যোগ করুন'}
          >
            <Ionicons
              name={isFormOpen ? 'close' : 'add'}
              size={20}
              color={isFormOpen ? colors.textPrimary : colors.accentContrast}
            />
          </TouchableOpacity>
        }
      />

      {/* Filter Bar */}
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
            সকল ({tutorQuestions.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveFilter('pending')}
          style={[
            styles.filterTab,
            activeFilter === 'pending'
              ? { backgroundColor: colors.badgeStuckText }
              : { backgroundColor: colors.surfaceSubtle },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'pending'
                ? { color: '#FFFFFF', fontWeight: '700' }
                : { color: colors.badgeStuckText, fontWeight: '600' },
            ]}
          >
            জিজ্ঞাসা বাকি ({pendingCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveFilter('answered')}
          style={[
            styles.filterTab,
            activeFilter === 'answered'
              ? { backgroundColor: colors.badgeClearedText }
              : { backgroundColor: colors.surfaceSubtle },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'answered'
                ? { color: '#FFFFFF', fontWeight: '700' }
                : { color: colors.badgeClearedText, fontWeight: '600' },
            ]}
          >
            উত্তর পাওয়া গেছে ({answeredCount})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredQuestions}
        keyExtractor={(item) => item.id}
        renderItem={renderQuestionCard}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          isFormOpen ? (
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.surface, borderColor: colors.borderActive },
              ]}
            >
              <Text style={[styles.formTitle, { color: colors.textPrimary }]}>
                টিউটরকে জিজ্ঞাসার প্রশ্ন লিখুন
              </Text>

              {/* Subject Input + Quick Chips */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  বিষয় (Subject)
                </Text>
                {subjects.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.chipsRow}
                  >
                    {subjects.map((sub) => {
                      const active = subjectName.trim() === sub.name;
                      return (
                        <TouchableOpacity
                          key={sub.id}
                          onPress={() => setSubjectName(sub.name)}
                          style={[
                            styles.chip,
                            active
                              ? { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary }
                              : { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
                          ]}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              {
                                color: active ? colors.background : colors.textSecondary,
                                fontWeight: active ? '700' : '500',
                              },
                            ]}
                          >
                            {sub.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceSubtle,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  placeholder="বিষয়ের নাম লিখুন বা উপর থেকে বেছে নিন"
                  placeholderTextColor={colors.textMuted}
                  value={subjectName}
                  onChangeText={setSubjectName}
                  maxLength={50}
                />
              </View>

              {/* Page No & Question No Row */}
              <View style={styles.rowInputs}>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                    পৃষ্ঠা নং (Page No)
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surfaceSubtle,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    placeholder="যেমন: ৪৫"
                    placeholderTextColor={colors.textMuted}
                    value={pageNo}
                    onChangeText={setPageNo}
                    maxLength={20}
                  />
                </View>

                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>
                    প্রশ্ন নং (Question No)
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surfaceSubtle,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    placeholder="যেমন: ১২ (খ)"
                    placeholderTextColor={colors.textMuted}
                    value={questionNo}
                    onChangeText={setQuestionNo}
                    maxLength={20}
                  />
                </View>
              </View>

              {/* What Question */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  কী প্রশ্ন (What Question)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    {
                      backgroundColor: colors.surfaceSubtle,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  placeholder="টিউটরকে ঠিক কী জিজ্ঞাসা করতে চান বা কোন লাইনটি বুঝতে পারছেন না তা লিখুন..."
                  placeholderTextColor={colors.textMuted}
                  value={whatQuestion}
                  onChangeText={setWhatQuestion}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Form Action Buttons */}
              <View style={styles.formActions}>
                <TouchableOpacity
                  onPress={() => setIsFormOpen(false)}
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                    বাতিল
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSave}
                  disabled={isSubmitting}
                  style={[styles.saveBtn, { backgroundColor: colors.accent }]}
                  activeOpacity={0.85}
                >
                  <Ionicons name="checkmark-sharp" size={17} color={colors.accentContrast} />
                  <Text style={[styles.saveBtnText, { color: colors.accentContrast }]}>
                    {isSubmitting ? 'সেভ হচ্ছে...' : 'প্রশ্ন সেভ করুন'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setIsFormOpen(true)}
              style={[
                styles.addBannerBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              activeOpacity={0.75}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.textPrimary} />
              <Text style={[styles.addBannerText, { color: colors.textPrimary }]}>
                টিউটরের জন্য নতুন প্রশ্ন যোগ করুন
              </Text>
            </TouchableOpacity>
          )
        }
        ListEmptyComponent={
          <View style={[styles.emptyBox, { borderColor: colors.border }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {activeFilter === 'all'
                ? 'টিউটরকে জিজ্ঞাসার কোনো প্রশ্ন নেই'
                : activeFilter === 'pending'
                ? 'কোনো প্রশ্ন জিজ্ঞাসা বাকি নেই'
                : 'উত্তর পাওয়া কোনো প্রশ্ন নেই'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              পড়ার সময় যেসব প্রশ্নে আটকে যাবেন, পৃষ্ঠা ও প্রশ্ন নং সহ এখানে লিখে রাখুন।
            </Text>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerToggleBtn: {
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
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 40,
  },
  addBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 8,
    marginBottom: 14,
  },
  addBannerText: {
    fontSize: 14,
    fontWeight: '700',
  },
  formCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  halfCol: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    minHeight: 84,
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  badgesRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  subjectTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    maxWidth: '60%',
  },
  subjectTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  questionBody: {
    marginBottom: 12,
  },
  questionLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },
  questionText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  toggleStatusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  toggleStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18,
  },
});
