import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { AddSubjectModal } from '../components/AddSubjectModal';

export const AddNoteScreen: React.FC = () => {
  const {
    colors,
    subjects,
    selectedSubjectId,
    addNote,
    navigateToHome,
    navigateToSubject,
  } = useApp();

  const [subjectId, setSubjectId] = useState<string>(
    selectedSubjectId || (subjects.length > 0 ? subjects[0].id : '')
  );
  const [topicTitle, setTopicTitle] = useState('');
  const [whereGotStuck, setWhereGotStuck] = useState('');
  const [solutionLogic, setSolutionLogic] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);

  const handleSave = async () => {
    if (!subjectId) {
      Alert.alert('বিষয় প্রয়োজন', 'অনুগ্রহ করে প্রথমে একটি বিষয় নির্বাচন বা তৈরি করুন।');
      return;
    }
    if (!topicTitle.trim()) {
      Alert.alert('শিরোনাম প্রয়োজন', 'অনুগ্রহ করে টপিক বা প্রশ্নের শিরোনাম লিখুন।');
      return;
    }
    if (!whereGotStuck.trim()) {
      Alert.alert('আটকে যাওয়ার বিবরণ প্রয়োজন', 'কোথায় বা কী বুঝতে সমস্যা হয়েছিল তা লিখুন।');
      return;
    }
    if (!solutionLogic.trim()) {
      Alert.alert('সমাধান ও যুক্তি প্রয়োজন', 'সঠিক সমাধান বা লজিক লিখুন যা পরবর্তীতে নিজেকে যাচাই করার সময় কাজে লাগবে।');
      return;
    }

    try {
      setIsSubmitting(true);
      await addNote({
        subjectId,
        topicTitle,
        whereGotStuck,
        solutionLogic,
      });

      navigateToSubject(subjectId);
    } catch {
      Alert.alert('ত্রুটি', 'নোট সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Header
        showBack
        onBack={() => {
          if (selectedSubjectId) {
            navigateToSubject(selectedSubjectId);
          } else {
            navigateToHome();
          }
        }}
        title="নতুন স্টাক নোট"
        subtitle="ভবিষ্যতে রিভিশন দেওয়ার জন্য লিখে রাখুন"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Subject Selector */}
        <View style={styles.formGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>পড়ার বিষয় (Subject)</Text>
            <TouchableOpacity
              onPress={() => setIsAddSubjectModalOpen(true)}
              style={styles.newSubjectLink}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Ionicons name="add-circle-outline" size={15} color={colors.textSecondary} />
              <Text style={[styles.newSubjectLinkText, { color: colors.textSecondary }]}>
                নতুন বিষয়
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectChipsRow}>
            {subjects.map((sub) => {
              const isSelected = sub.id === subjectId;
              return (
                <TouchableOpacity
                  key={sub.id}
                  onPress={() => setSubjectId(sub.id)}
                  style={[
                    styles.subjectChip,
                    isSelected
                      ? { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary }
                      : { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.subjectChipText,
                      { color: isSelected ? colors.background : colors.textPrimary, fontWeight: isSelected ? '700' : '500' },
                    ]}
                  >
                    {sub.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Topic Title */}
        <View style={styles.formGroup}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>টপিক / প্রশ্নের নাম</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            placeholder="যেমন: বকেয়া আয় বনাম অগ্রিম আয়, চেইন রুল..."
            placeholderTextColor={colors.textMuted}
            value={topicTitle}
            onChangeText={setTopicTitle}
            maxLength={100}
          />
        </View>

        {/* Where I got stuck */}
        <View style={styles.formGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>কোথায় আটকে গেছি</Text>
            <Text style={[styles.labelHint, { color: colors.badgeStuckText }]}>কার্ডে সর্বদা দৃশ্যমান</Text>
          </View>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            placeholder="কোথায় বা কোন নিয়মে গুলিয়ে গিয়েছিল তা বিস্তারিত লিখুন..."
            placeholderTextColor={colors.textMuted}
            value={whereGotStuck}
            onChangeText={setWhereGotStuck}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Solution / Logic */}
        <View style={styles.formGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>সঠিক সমাধান ও যুক্তি</Text>
            <Text style={[styles.labelHint, { color: colors.badgeClearedText }]}>কার্ডে স্পর্শ করার আগে লুকানো থাকবে</Text>
          </View>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            placeholder="সঠিক উত্তর, নিয়ম, সূত্র অথবা সহজ যুক্তিটি লিখুন যা রিভিশনের সময় কাজে লাগবে..."
            placeholderTextColor={colors.textMuted}
            value={solutionLogic}
            onChangeText={setSolutionLogic}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>

        {/* Save & Cancel Actions */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={handleSave}
            disabled={isSubmitting}
            style={[styles.saveBtn, { backgroundColor: colors.accent }]}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-sharp" size={18} color={colors.accentContrast} />
            <Text style={[styles.saveBtnText, { color: colors.accentContrast }]}>
              {isSubmitting ? 'সংরক্ষণ হচ্ছে...' : 'নোটটি সেভ করুন'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              if (selectedSubjectId) {
                navigateToSubject(selectedSubjectId);
              } else {
                navigateToHome();
              }
            }}
            style={[styles.cancelBtn, { borderColor: colors.border }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
              বাতিল
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <AddSubjectModal
        visible={isAddSubjectModalOpen}
        onClose={() => setIsAddSubjectModalOpen(false)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  labelHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  newSubjectLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newSubjectLinkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subjectChipsRow: {
    flexDirection: 'row',
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginTop: 2,
    marginBottom: 4,
  },
  subjectChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  subjectChipText: {
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 100,
  },
  buttonContainer: {
    marginTop: 10,
    gap: 10,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
