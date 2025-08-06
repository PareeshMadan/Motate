import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { MoodEntry, MoodType } from '../types/mood';
import { MOOD_TYPES, INTENSITY_LABELS, COMMON_TAGS } from '../types/mood';
import { generateId, formatDate } from '../utils/moodUtils';

interface MoodEntryFormProps {
  date: string;
  existingEntry?: MoodEntry;
  onSave: (entry: MoodEntry) => void;
  onCancel: () => void;
}

export default function MoodEntryForm({ date, existingEntry, onSave, onCancel }: MoodEntryFormProps) {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(existingEntry?.mood || null);
  const [intensity, setIntensity] = useState(existingEntry?.intensity || 3);
  const [note, setNote] = useState(existingEntry?.note || '');
  const [selectedTags, setSelectedTags] = useState<string[]>(existingEntry?.tags || []);
  const [customTag, setCustomTag] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMood) {
      alert('Please select a mood');
      return;
    }

    const entry: MoodEntry = {
      id: existingEntry?.id || generateId(),
      date,
      mood: selectedMood,
      emoji: selectedMood.emoji,
      intensity,
      tags: selectedTags,
      note: note.trim(),
      createdAt: existingEntry?.createdAt || new Date().toISOString()
    };

    onSave(entry);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
      setSelectedTags(prev => [...prev, customTag.trim()]);
      setCustomTag('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {existingEntry ? 'Edit' : 'Log'} Your Mood
            </h2>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date: {formatDate(new Date(date))}
              </label>
            </div>

            {/* Mood Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                How are you feeling? *
              </label>
              <div className="grid grid-cols-5 gap-3">
                {MOOD_TYPES.map(mood => (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setSelectedMood(mood)}
                    className={`p-3 rounded-lg text-center transition-all ${
                      selectedMood?.id === mood.id
                        ? 'ring-2 ring-blue-500 bg-blue-50'
                        : 'hover:bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className="text-2xl mb-1">{mood.emoji}</div>
                    <div className="text-xs font-medium text-gray-700">{mood.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Intensity: {INTENSITY_LABELS[intensity as keyof typeof INTENSITY_LABELS]}
              </label>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">Low</span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm text-gray-500">High</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Tags (optional)
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {COMMON_TAGS.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      selectedTags.includes(tag)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              
              {/* Custom Tag Input */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add custom tag..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addCustomTag}
                  className="btn-secondary"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Selected Tags */}
              {selectedTags.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">Selected tags:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full flex items-center space-x-1"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className="hover:bg-blue-200 rounded-full p-1"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="How was your day? What influenced your mood?"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-6">
              <button
                type="button"
                onClick={onCancel}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={!selectedMood}
              >
                {existingEntry ? 'Update' : 'Save'} Entry
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
