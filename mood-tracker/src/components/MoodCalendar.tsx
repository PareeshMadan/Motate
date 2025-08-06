import { useState } from 'react';
import { ChevronLeft, ChevronRight, Edit3 } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import type { MoodEntry } from '../types/mood';
import { formatDate, formatDisplayDate } from '../utils/moodUtils';

interface MoodCalendarProps {
  entries: MoodEntry[];
  selectedDate: string;
  onDateSelect: (date: string) => void;
  onEntryEdit: () => void;
}

export default function MoodCalendar({ entries, selectedDate, onDateSelect, onEntryEdit }: MoodCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getEntryForDate = (date: Date): MoodEntry | undefined => {
    const dateStr = formatDate(date);
    return entries.find(entry => entry.date === dateStr);
  };

  const renderCalendarDays = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = [];
    let date = startDate;

    while (date <= endDate) {
      const currentDate = date;
      const entry = getEntryForDate(currentDate);
      const isCurrentMonth = isSameMonth(currentDate, monthStart);
      const isSelected = selectedDate === formatDate(currentDate);
      const isToday = isSameDay(currentDate, new Date());

      days.push(
        <button
          key={date.toString()}
          onClick={() => onDateSelect(formatDate(currentDate))}
          className={`
            aspect-square p-2 text-sm relative flex flex-col items-center justify-center rounded-lg transition-all
            ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}
            ${isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'}
            ${isToday ? 'font-bold' : ''}
          `}
        >
          <span className="mb-1">{format(currentDate, 'd')}</span>
          {entry && (
            <div 
              className="text-lg leading-none"
              style={{ color: entry.mood.color }}
            >
              {entry.emoji}
            </div>
          )}
          {isToday && (
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full"></div>
          )}
        </button>
      );
      date = addDays(date, 1);
    }

    return days;
  };

  const selectedEntry = entries.find(entry => entry.date === selectedDate);

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Mood Calendar</h2>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <h3 className="text-lg font-semibold text-gray-900 min-w-[150px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2">
          <div className="mood-card">
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
              {renderCalendarDays()}
            </div>
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="space-y-4">
          <div className="mood-card">
            <h3 className="font-semibold text-gray-900 mb-3">
              {formatDisplayDate(selectedDate)}
            </h3>

            {selectedEntry ? (
              <div className="space-y-3">
                <div className="text-center">
                  <div className="text-4xl mb-2">{selectedEntry.emoji}</div>
                  <div className="font-medium text-gray-900">{selectedEntry.mood.name}</div>
                  <div className="text-sm text-gray-600">Intensity: {selectedEntry.intensity}/5</div>
                </div>

                {selectedEntry.note && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Note:</p>
                    <p className="text-sm text-gray-600 italic">"{selectedEntry.note}"</p>
                  </div>
                )}

                {selectedEntry.tags.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Tags:</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedEntry.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={onEntryEdit}
                  className="btn-secondary w-full flex items-center justify-center space-x-2"
                >
                  <Edit3 size={16} />
                  <span>Edit Entry</span>
                </button>
              </div>
            ) : (
              <div className="text-center text-gray-500">
                <p className="mb-3">No mood entry for this date</p>
                <button
                  onClick={onEntryEdit}
                  className="btn-primary"
                >
                  Add Entry
                </button>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="mood-card">
            <h4 className="font-medium text-gray-900 mb-3">Legend</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Today</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 border-2 border-blue-500 rounded-full"></div>
                <span>Selected date</span>
              </div>
              <div>
                <span>Emoji indicates mood for that day</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
