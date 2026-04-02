import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { getSadhana, toggleSadhanaTask, getStreak } from '../db/database';

interface Task {
  id: string;
  label: string;
  sublabel: string;
}

const TASKS: Task[] = [
  { id: 'morning-meditation', label: 'Morning Meditation', sublabel: 'Start the day in stillness' },
  { id: 'gita-reading', label: 'Gita Reading', sublabel: 'One chapter or verse' },
  { id: 'evening-aarti', label: 'Evening Aarti', sublabel: 'Evening prayer and gratitude' },
];

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function SadhanaTracker() {
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  const today = getTodayString();

  useEffect(() => {
    let active = true;
    Promise.all([getSadhana(today), getStreak()]).then(([tasks, s]) => {
      if (active) {
        setCompletedTasks(tasks);
        setStreak(s);
      }
    }).catch(() => {
      // DB may not be initialised yet — ignore
    });
    return () => {
      active = false;
    };
  }, [today]);

  const handleToggle = useCallback(
    async (taskId: string) => {
      try {
        const updated = await toggleSadhanaTask(today, taskId);
        setCompletedTasks(updated);
        const s = await getStreak();
        setStreak(s);
      } catch {
        // Best-effort — ignore DB errors
      }
    },
    [today],
  );

  return (
    <View style={styles.container}>
      {TASKS.map((task) => {
        const done = completedTasks.includes(task.id);
        return (
          <TouchableOpacity
            key={task.id}
            style={styles.taskRow}
            onPress={() => handleToggle(task.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.dot, done ? styles.dotDone : styles.dotPending]} />
            <View style={styles.taskText}>
              <Text style={styles.taskLabel}>{task.label}</Text>
              <Text style={styles.taskSublabel}>{task.sublabel}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      <View style={styles.streakContainer}>
        <Text style={styles.streakNumber}>{streak}</Text>
        <Text style={styles.streakLabel}>DAY STREAK</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  dotDone: {
    backgroundColor: colors.primary,
  },
  dotPending: {
    backgroundColor: colors.textSecondary,
  },
  taskText: {
    flex: 1,
  },
  taskLabel: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  taskSublabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  streakContainer: {
    alignItems: 'center',
    paddingTop: 16,
  },
  streakNumber: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: 'bold',
    lineHeight: 42,
  },
  streakLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 1.5,
    marginTop: 4,
  },
});
