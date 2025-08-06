export interface MoodEntry {
  id: string;
  date: string; // ISO date string
  mood: MoodType;
  emoji: string;
  intensity: number; // 1-5 scale
  tags: string[];
  note: string;
  createdAt: string;
}

export interface MoodType {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface MoodStats {
  totalEntries: number;
  averageIntensity: number;
  mostCommonMood: MoodType | null;
  streak: number;
  moodCounts: Record<string, number>;
}

export const MOOD_TYPES: MoodType[] = [
  { id: 'happy', name: 'Happy', emoji: '😄', color: '#fbbf24' },
  { id: 'excited', name: 'Excited', emoji: '🤩', color: '#f59e0b' },
  { id: 'calm', name: 'Calm', emoji: '😌', color: '#10b981' },
  { id: 'content', name: 'Content', emoji: '😊', color: '#06b6d4' },
  { id: 'neutral', name: 'Neutral', emoji: '😐', color: '#6b7280' },
  { id: 'tired', name: 'Tired', emoji: '😴', color: '#8b5cf6' },
  { id: 'anxious', name: 'Anxious', emoji: '😰', color: '#f97316' },
  { id: 'sad', name: 'Sad', emoji: '😢', color: '#3b82f6' },
  { id: 'angry', name: 'Angry', emoji: '😠', color: '#ef4444' },
  { id: 'overwhelmed', name: 'Overwhelmed', emoji: '🤯', color: '#dc2626' },
];

export const INTENSITY_LABELS = {
  1: 'Very Low',
  2: 'Low', 
  3: 'Moderate',
  4: 'High',
  5: 'Very High'
};

export const COMMON_TAGS = [
  'work', 'family', 'friends', 'health', 'exercise', 'sleep',
  'stress', 'relaxation', 'achievement', 'challenge', 'weather',
  'social', 'alone-time', 'creative', 'learning', 'travel'
];
