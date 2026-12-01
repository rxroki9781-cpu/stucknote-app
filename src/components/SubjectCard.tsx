import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Subject } from '../types';
import { useApp } from '../context/AppContext';

interface SubjectCardProps {
  subject: Subject;
  onPress: () => void;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject, onPress }) => {
  const { colors, getStuckCountForSubject, getTotalCountForSubject, deleteSubject } = useApp();

  const stuckCount = getStuckCountForSubject(subject.id);
  const totalCount = getTotalCountForSubject(subject.id);

  const handleDelete = () => {
    Alert.alert(
      'বিষয়টি মুছে ফেলুন (Delete)',
      `আপনি কি "${subject.name}" বিষয়টি এবং এর মধ্যকার সকল (${totalCount}টি) নোট মুছে ফেলতে চান?`,
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'মুছে ফেলুন',
          style: 'destructive',
          onPress: () => deleteSubject(subject.id),
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: stuckCount > 0 ? colors.borderActive : colors.border,
        },
      ]}
    >
      <View style={styles.contentRow}>
        <View style={styles.infoCol}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{subject.name}</Text>
          </View>

          <View style={styles.metricsRow}>
            {/* Stuck Count Badge */}
            <View
              style={[
                styles.stuckBadge,
                stuckCount > 0
                  ? {
                      backgroundColor: colors.badgeStuckBg,
                      borderColor: colors.badgeStuckBorder,
                    }
                  : {
                      backgroundColor: colors.badgeClearedBg,
                      borderColor: colors.badgeClearedBorder,
                    },
              ]}
            >
              <View
                style={[
                  styles.stuckDot,
                  { backgroundColor: stuckCount > 0 ? colors.badgeStuckText : colors.badgeClearedText },
                ]}
              />
              <Text
                style={[
                  styles.stuckText,
                  { color: stuckCount > 0 ? colors.badgeStuckText : colors.badgeClearedText },
                ]}
              >
                {stuckCount}টি এখনো আটকে আছি
              </Text>
            </View>

            <Text style={[styles.totalText, { color: colors.textSecondary }]}>
              {totalCount}টি নোট
            </Text>
          </View>
        </View>

        <View style={styles.actionCol}>
          {/* Delete Button for ANY subject */}
          <TouchableOpacity
            onPress={handleDelete}
            style={[styles.deleteButton, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={`মুছে ফেলুন ${subject.name}`}
          >
            <Ionicons name="trash-outline" size={17} color={colors.danger} />
          </TouchableOpacity>

          <View style={styles.chevronWrap}>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoCol: {
    flex: 1,
    paddingRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  stuckBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    gap: 5,
  },
  stuckDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stuckText: {
    fontSize: 11,
    fontWeight: '700',
  },
  totalText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronWrap: {
    paddingLeft: 2,
  },
});
