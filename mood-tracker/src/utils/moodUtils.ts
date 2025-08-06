import { format, startOfDay, endOfDay, subDays } from 'date-fns';
import type { MoodEntry, MoodStats, MoodType } from '../types/mood';
import { MOOD_TYPES } from '../types/mood';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatDisplayDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM d, yyyy');
}

export function getMoodById(id: string): MoodType | undefined {
  return MOOD_TYPES.find(mood => mood.id === id);
}

export function calculateMoodStats(entries: MoodEntry[]): MoodStats {
  if (entries.length === 0) {
    return {
      totalEntries: 0,
      averageIntensity: 0,
      mostCommonMood: null,
      streak: 0,
      moodCounts: {}
    };
  }

  // Calculate average intensity
  const totalIntensity = entries.reduce((sum, entry) => sum + entry.intensity, 0);
  const averageIntensity = Math.round((totalIntensity / entries.length) * 10) / 10;

  // Count mood occurrences
  const moodCounts: Record<string, number> = {};
  entries.forEach(entry => {
    moodCounts[entry.mood.id] = (moodCounts[entry.mood.id] || 0) + 1;
  });

  // Find most common mood
  const mostCommonMoodId = Object.entries(moodCounts)
    .sort(([,a], [,b]) => b - a)[0]?.[0];
  const mostCommonMood = mostCommonMoodId ? getMoodById(mostCommonMoodId) || null : null;

  // Calculate current streak (consecutive days with entries)
  const streak = calculateCurrentStreak(entries);

  return {
    totalEntries: entries.length,
    averageIntensity,
    mostCommonMood,
    streak,
    moodCounts
  };
}

export function calculateCurrentStreak(entries: MoodEntry[]): number {
  if (entries.length === 0) return 0;

  // Sort entries by date (newest first)
  const sortedEntries = [...entries].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  let currentDate = new Date();
  
  // Check if there's an entry for today, if not, start from yesterday
  const todayStr = formatDate(currentDate);
  const hasToday = sortedEntries.some(entry => entry.date === todayStr);
  
  if (!hasToday) {
    currentDate = subDays(currentDate, 1);
  }

  for (let i = 0; i < 365; i++) { // Max 365 days streak
    const dateStr = formatDate(currentDate);
    const hasEntry = sortedEntries.some(entry => entry.date === dateStr);
    
    if (hasEntry) {
      streak++;
      currentDate = subDays(currentDate, 1);
    } else {
      break;
    }
  }

  return streak;
}

export function getEntriesForPeriod(entries: MoodEntry[], days: number): MoodEntry[] {
  const endDate = new Date();
  const startDate = subDays(endDate, days - 1);
  
  return entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= startOfDay(startDate) && entryDate <= endOfDay(endDate);
  });
}

export function getChartData(entries: MoodEntry[], period: 'week' | 'month' | 'year') {
  const days = period === 'week' ? 7 : period === 'month' ? 30 : 365;
  const periodEntries = getEntriesForPeriod(entries, days);
  
  const labels: string[] = [];
  const data: number[] = [];
  const colors: string[] = [];
  
  const endDate = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(endDate, i);
    const dateStr = formatDate(date);
    const entry = periodEntries.find(e => e.date === dateStr);
    
    labels.push(format(date, period === 'week' ? 'EEE' : 'MMM d'));
    
    if (entry) {
      data.push(entry.intensity);
      colors.push(entry.mood.color);
    } else {
      data.push(0);
      colors.push('#e5e7eb');
    }
  }
  
  return { labels, data, colors };
}

export function getMoodDistributionData(entries: MoodEntry[]) {
  const moodCounts: Record<string, number> = {};
  
  entries.forEach(entry => {
    moodCounts[entry.mood.id] = (moodCounts[entry.mood.id] || 0) + 1;
  });
  
  const labels = Object.keys(moodCounts).map(id => {
    const mood = getMoodById(id);
    return mood ? `${mood.emoji} ${mood.name}` : id;
  });
  
  const data = Object.values(moodCounts);
  const colors = Object.keys(moodCounts).map(id => {
    const mood = getMoodById(id);
    return mood?.color || '#e5e7eb';
  });
  
  return { labels, data, colors };
}
