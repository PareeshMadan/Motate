import { MoodEntry } from '../types/mood';

const MOOD_ENTRIES_KEY = 'mood-tracker-entries';

export class MoodStorageService {
  static getAllEntries(): MoodEntry[] {
    try {
      const stored = localStorage.getItem(MOOD_ENTRIES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading mood entries:', error);
      return [];
    }
  }

  static saveEntry(entry: MoodEntry): void {
    try {
      const entries = this.getAllEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);
      
      if (existingIndex >= 0) {
        entries[existingIndex] = entry;
      } else {
        entries.push(entry);
      }
      
      // Sort by date (newest first)
      entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      localStorage.setItem(MOOD_ENTRIES_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving mood entry:', error);
    }
  }

  static deleteEntry(id: string): void {
    try {
      const entries = this.getAllEntries();
      const filtered = entries.filter(e => e.id !== id);
      localStorage.setItem(MOOD_ENTRIES_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting mood entry:', error);
    }
  }

  static getEntriesForDateRange(startDate: Date, endDate: Date): MoodEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }

  static getEntryByDate(date: string): MoodEntry | null {
    const entries = this.getAllEntries();
    return entries.find(entry => entry.date === date) || null;
  }

  static clearAllData(): void {
    localStorage.removeItem(MOOD_ENTRIES_KEY);
  }
}
