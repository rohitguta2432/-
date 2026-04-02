// src/screens/ReadingPlansScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import {
  enrollInPlan,
  getUserPlan,
  completePlanDay,
  unenrollPlan,
  UserPlanRow,
  getAllUserPlans,
} from '../db/database';
import { toggleSadhanaTask } from '../db/database';
import plansData from '../../content/reading-plans.json';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

interface PlanDef {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  icon: string;
  totalDays: number;
  category: string;
  dailyContentType: string;
  dailyContentIds: string[];
}

const plans: PlanDef[] = plansData.plans as PlanDef[];

function getIconName(icon: string): React.ComponentProps<typeof Ionicons>['name'] {
  if (icon === 'book') return 'book';
  if (icon === 'flame') return 'flame';
  return 'reader';
}

/** Get the contentId for a given day (1-indexed). Wraps around if fewer IDs than days. */
function getContentIdForDay(plan: PlanDef, day: number): string {
  const idx = (day - 1) % plan.dailyContentIds.length;
  return plan.dailyContentIds[idx];
}

export default function ReadingPlansScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();
  const [enrollments, setEnrollments] = useState<Record<string, UserPlanRow>>({});
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    getAllUserPlans()
      .then((rows) => {
        if (!active) return;
        const map: Record<string, UserPlanRow> = {};
        for (const row of rows) {
          map[row.plan_id] = row;
        }
        setEnrollments(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleEnroll = useCallback(async (planId: string) => {
    await enrollInPlan(planId);
    setRefreshKey((k) => k + 1);
  }, []);

  const handleUnenroll = useCallback(async (planId: string) => {
    await unenrollPlan(planId);
    setRefreshKey((k) => k + 1);
  }, []);

  const handleCompleteToday = useCallback(
    async (plan: PlanDef) => {
      const enrollment = enrollments[plan.id];
      if (!enrollment) return;

      const day = enrollment.current_day;
      await completePlanDay(plan.id, day);

      // Also mark in sadhana tracker for streak credit
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      await toggleSadhanaTask(dateStr, `plan:${plan.id}:day${day}`).catch(() => {});

      setRefreshKey((k) => k + 1);
    },
    [enrollments],
  );

  const handleOpenAssignment = useCallback(
    (plan: PlanDef) => {
      const enrollment = enrollments[plan.id];
      const day = enrollment ? Math.min(enrollment.current_day, plan.totalDays) : 1;
      const contentId = getContentIdForDay(plan, day);
      navigation.navigate('VerseReader', { contentId });
    },
    [enrollments, navigation],
  );

  const renderPlan = useCallback(
    ({ item }: { item: PlanDef }) => {
      const enrollment = enrollments[item.id];
      const isEnrolled = !!enrollment;

      let completedCount = 0;
      if (enrollment) {
        try {
          completedCount = (JSON.parse(enrollment.completed_days) as number[]).length;
        } catch {
          completedCount = 0;
        }
      }

      const progressPercent = isEnrolled
        ? Math.min(100, Math.round((completedCount / item.totalDays) * 100))
        : 0;
      const isComplete = completedCount >= item.totalDays;
      const currentDay = enrollment ? Math.min(enrollment.current_day, item.totalDays) : 1;

      return (
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={styles.planIconCircle}>
              <Text style={{ fontSize: 24 }}>{item.icon}</Text>
            </View>
            <View style={styles.planInfo}>
              <Text style={styles.planTitle}>{item.title}</Text>
              <Text style={styles.planTitleHi}>{item.titleHi}</Text>
              <Text style={styles.planDescription}>{item.description}</Text>
              {!isEnrolled && (
                <Text style={styles.totalDaysLabel}>{item.totalDays} days</Text>
              )}
            </View>
          </View>

          {isEnrolled && (
            <View style={styles.progressSection}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {completedCount}/{item.totalDays} days ({progressPercent}%)
              </Text>

              {!isComplete && (
                <Text style={styles.todayLabel}>
                  Today: Day {currentDay}
                </Text>
              )}

              {isComplete && (
                <View style={styles.completeBadge}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  <Text style={styles.completeText}>Plan Completed!</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.planActions}>
            {!isEnrolled ? (
              <TouchableOpacity
                style={styles.enrollButton}
                onPress={() => handleEnroll(item.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.enrollButtonText}>Start Plan</Text>
              </TouchableOpacity>
            ) : (
              <>
                {!isComplete && (
                  <>
                    <TouchableOpacity
                      style={styles.readButton}
                      onPress={() => handleOpenAssignment(item)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.readButtonText}>Open Reading</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.completeButton}
                      onPress={() => handleCompleteToday(item)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="checkmark" size={18} color={colors.textPrimary} />
                      <Text style={styles.completeButtonText}>Mark Done</Text>
                    </TouchableOpacity>
                  </>
                )}
                <TouchableOpacity
                  style={styles.unenrollButton}
                  onPress={() => handleUnenroll(item.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      );
    },
    [enrollments, handleEnroll, handleUnenroll, handleCompleteToday, handleOpenAssignment],
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.heading}>Reading Plans</Text>
      </View>

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        renderItem={renderPlan}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  planCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  planIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  planTitleHi: {
    color: colors.goldAccent,
    fontSize: 13,
    marginBottom: 6,
  },
  planDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  totalDaysLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surface,
    marginBottom: 6,
  },
  progressBarFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  progressText: {
    color: colors.textSecondary,
    fontSize: 11,
    marginBottom: 4,
  },
  todayLabel: {
    color: colors.goldAccent,
    fontSize: 12,
    fontWeight: '600',
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  completeText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  planActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  enrollButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  enrollButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  readButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  readButtonText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  completeButtonText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  unenrollButton: {
    padding: 10,
  },
});
