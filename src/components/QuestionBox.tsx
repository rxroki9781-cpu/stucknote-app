import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Note } from '../types';
import { useApp } from '../context/AppContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface QuestionBoxProps {
  note: Note;
}

export const QuestionBox: React.FC<QuestionBoxProps> = ({ note }) => {
  const { colors, updateNoteStatus, deleteNote } = useApp();
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded((prev) => !prev);
  };

  const handleMarkStuck = async () => {
    await updateNoteStatus(note.id, 'stuck');
  };

  const handleMarkCleared = async () => {
    await updateNoteStatus(note.id, 'cleared');
  };

  const handleDelete = () => {
    Alert.alert(
      'নোট মুছে ফেলুন (Delete Note)',
      `আপনি কি "${note.topicTitle}" নোটটি স্থায়ীভাবে মুছে ফেলতে চান?`,
      [
        { text: 'বাতিল', style: 'cancel' },
        { text: 'মুছে ফেলুন', style: 'destructive', onPress: () => deleteNote(note.id) },
      ]
    );
  };

  const isStuck = note.status === 'stuck';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: isStuck ? colors.badgeStuckBorder : colors.border,
        },
      ]}
    >
      {/* Top Header: Title, Status Badge, and Direct Delete Button */}
      <View style={styles.headerBar}>
        <View style={styles.titleAndBadge}>
          <Text style={[styles.topicTitle, { color: colors.textPrimary }]}>
            {note.topicTitle}
          </Text>

          {/* Status Badge */}
          <View
            style={[
              styles.badge,
              isStuck
                ? { backgroundColor: colors.badgeStuckBg, borderColor: colors.badgeStuckBorder }
                : { backgroundColor: colors.badgeClearedBg, borderColor: colors.badgeClearedBorder },
            ]}
          >
            <View
              style={[
                styles.badgeDot,
                { backgroundColor: isStuck ? colors.badgeStuckText : colors.badgeClearedText },
              ]}
            />
            <Text
              style={[
                styles.badgeText,
                { color: isStuck ? colors.badgeStuckText : colors.badgeClearedText },
              ]}
            >
              {isStuck ? 'আটকে আছি' : 'ক্লিয়ার'}
            </Text>
          </View>
        </View>

        {/* Direct Delete Button right on the card */}
        <TouchableOpacity
          onPress={handleDelete}
          style={[styles.deleteIconBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="নোট মুছুন"
        >
          <Ionicons name="trash-outline" size={16} color={colors.danger} />
        </TouchableOpacity>
      </View>

      {/* Main content area */}
      <TouchableOpacity activeOpacity={0.8} onPress={toggleExpand} style={styles.bodyArea}>
        {/* Where I got stuck text */}
        <View style={styles.stuckSection}>
          <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>কোথায় আটকে গেছি :</Text>
          <Text style={[styles.stuckText, { color: colors.textSecondary }]}>{note.whereGotStuck}</Text>
        </View>

        {/* Tap hint indicator */}
        <View style={[styles.revealBar, { borderTopColor: colors.border }]}>
          <Ionicons
            name={isExpanded ? 'eye-off-outline' : 'eye-outline'}
            size={16}
            color={isExpanded ? colors.textMuted : colors.accent}
          />
          <Text style={[styles.revealPrompt, { color: isExpanded ? colors.textMuted : colors.textPrimary }]}>
            {isExpanded ? 'লুকিয়ে ফেলুন' : 'সমাধান ও যুক্তি দেখতে স্পর্শ করুন'}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={colors.textMuted}
          />
        </View>
      </TouchableOpacity>

      {/* Expanded Solution / Logic and Action Buttons */}
      {isExpanded && (
        <View style={[styles.expandedContent, { backgroundColor: colors.surfaceSubtle, borderTopColor: colors.border }]}>
          <View style={styles.solutionSection}>
            <Text style={[styles.fieldLabel, { color: isStuck ? colors.badgeStuckText : colors.badgeClearedText }]}>
              সঠিক সমাধান ও যুক্তি :
            </Text>
            <Text style={[styles.solutionText, { color: colors.textPrimary }]}>
              {note.solutionLogic}
            </Text>
          </View>

          {/* Review Schedule Note */}
          <View style={styles.scheduleRow}>
            <Ionicons
              name={isStuck ? 'time-outline' : 'checkmark-done-circle-outline'}
              size={14}
              color={colors.textMuted}
            />
            <Text style={[styles.scheduleText, { color: colors.textMuted }]}>
              {isStuck
                ? 'আগামীকালের রিভিশন তালিকায় যুক্ত আছে'
                : 'কনসেপ্টটি আয়ত্ত করা হয়েছে'}
            </Text>
          </View>

          {/* Action Buttons: 'Still Stuck' and 'Cleared' */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleMarkStuck}
              style={[
                styles.actionButton,
                isStuck
                  ? { backgroundColor: colors.badgeStuckBg, borderColor: colors.badgeStuckBorder }
                  : { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="alert-circle"
                size={16}
                color={colors.badgeStuckText}
              />
              <Text style={[styles.actionButtonText, { color: colors.badgeStuckText }]}>
                এখনো আটকে আছি
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleMarkCleared}
              style={[
                styles.actionButton,
                !isStuck
                  ? { backgroundColor: colors.badgeClearedBg, borderColor: colors.badgeClearedBorder }
                  : { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={colors.badgeClearedText}
              />
              <Text style={[styles.actionButtonText, { color: colors.badgeClearedText }]}>
                ক্লিয়ার হয়েছে
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    gap: 8,
  },
  titleAndBadge: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  deleteIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyArea: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  stuckSection: {
    marginTop: 6,
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  stuckText: {
    fontSize: 14,
    lineHeight: 21,
  },
  revealBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  revealPrompt: {
    fontSize: 12,
    fontWeight: '600',
  },
  expandedContent: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  solutionSection: {
    marginBottom: 12,
  },
  solutionText: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '500',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  scheduleText: {
    fontSize: 11,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
